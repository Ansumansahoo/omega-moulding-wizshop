import { compact, filter, find, first, get, includes, isArray, isPlainObject, last, map, some } from 'lodash';
import type { HostData } from '../../utils/host_data';
import { ALL_MODES, ATTRIBUTE_IDS, BOX, CUT_MODES, INSTRUCTION_ENDINGS, MODE_KEY, OTHER, PRICE_ID, REQUIRED_PARTS, SHIP_ID } from './constants';
import { FRACTIONS, NO_PRICE_MESSAGE, parse_size_16, part_from_attributes, price_adjustment, quote } from './omegaRules';
import type { Mode, OmegaPart, Order, Quote } from './omegaRules';
import type { AppliedModifier, Form, Modifier, ModifierOption, OmegaData, OuterPart, Problem, SelectedModifier } from './types';

export const money = (cents: number) => `$${(cents / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const plural = (word: string, n: number) => {
  if (word === 'ft' || n === 1) return word;
  if (word === 'each') return 'units';
  return word === 'box' ? 'boxes' : `${word}s`;
};
const list = <T>(value: unknown): T[] => (isArray(value) ? value : []);
const record = (value: unknown) => (isPlainObject(value) ? (value as Record<string, unknown>) : {});

/** Gives every field the screen reads a safe value. */
export const normalize = (raw: HostData): OmegaData => ({
  products: {
    name: String(raw.products.name ?? ''),
    sku_id: String(raw.products.sku_id ?? ''),
    media: list(raw.products.media),
    custom_attributes: record(raw.products.custom_attributes),
    pricing: record(raw.products.pricing),
  },
  modifiers: filter(list<Modifier>(raw.modifiers), (m) => !!m?.id && !!m.unique_id),
  applied_modifiers: compact(list<AppliedModifier>(raw.applied_modifiers)),
  cart_item_id: raw.cart_item_id ? String(raw.cart_item_id) : undefined,
  quantity: Math.max(1, Math.floor(Number(raw.quantity)) || 1),
  is_web: !!raw.is_web,
  outer_frames: list(record(raw.extras).outer_frames),
  has_extras: isPlainObject(raw.extras),
  saved_extras: record(record(raw.extras).saved),
});

/** Reads an attribute by its known UUID, else by a name the host itself sent. */
export const attribute_reader = (attributes: Record<string, unknown>) => (name: string) => {
  const entry = attributes[ATTRIBUTE_IDS[name]] ?? attributes[name] ?? find(attributes, (value) => get(value, 'name') === name);
  return isPlainObject(entry) ? get(entry, 'value') : entry;
};

export type Catalog = {
  part: OmegaPart | null;
  root?: Modifier;
  by_id: (unique_id: string) => Modifier | undefined;
  modes: Mode[];
  disabled_modes: Mode[];
  units: string[];
  block_message: string; // set when nothing about this product can be ordered
};

export const instruction_modifier = (catalog: Pick<Catalog, 'root' | 'by_id'>, mode: Mode | '') =>
  mode && mode !== 'Unit' && catalog.root
    ? first(compact(map(INSTRUCTION_ENDINGS, (end) => catalog.by_id(`${catalog.root!.unique_id}-${MODE_KEY[mode]}-INSTR${end}`))))
    : undefined;

export const read_catalog = ({ products, modifiers }: OmegaData): Catalog => {
  const by_id = (unique_id: string) => find(modifiers, { unique_id });
  const root = find(modifiers, (m) => !m.parent_modifier_id && !includes([PRICE_ID, SHIP_ID], m.unique_id));
  const part = part_from_attributes(attribute_reader(products.custom_attributes));
  const names = map(root?.options, 'name');
  const is_moulding = part?.kind === 'moulding';
  const modes: Mode[] = is_moulding ? filter(ALL_MODES, (mode) => includes(names, mode)) : ['Unit'];
  const disabled_modes = filter(modes, (mode) => {
    if (!is_moulding) return false;
    const missing = filter(map(REQUIRED_PARTS[mode], (end) => `${root!.unique_id}-${end}`), (id) => !by_id(id));
    if (!instruction_modifier({ root, by_id }, mode)) missing.push(`${root!.unique_id}-${MODE_KEY[mode]}-INSTR`);
    if (missing.length) console.error(`Omega ${products.sku_id}: ${mode} is off, modifiers not sent: ${missing.join(', ')}`);
    return missing.length > 0;
  });

  let block_message = part?.status_message ?? '';
  if (!block_message) {
    const has_rate = !!part && (part.tiers.length > 0 || part.chop_rate_cents > 0);
    if (!has_rate || !by_id(PRICE_ID) || !Number.isFinite(products.pricing.price) || !modes.length) block_message = NO_PRICE_MESSAGE;
    if (block_message) console.error(`Omega ${products.sku_id}: blocked. Needs Omega attributes, a rate, ${PRICE_ID}, an order type and pricing.price.`);
  }
  return { part, root, by_id, modes, disabled_modes, units: is_moulding ? [] : names, block_message };
};

export const default_instruction = (modifier?: Modifier) => (find(modifier?.options, 'is_default') ?? first(modifier?.options))?.name ?? '';

export const fresh_form = (catalog: Catalog, mode: Mode | '', unit = catalog.units[0] ?? ''): Form => ({
  mode, unit, feet: '', boxes: '', width: '', height: '', rail_length: '', note: '', has_thumbnail: false,
  has_outer: false, outer_sku: '', is_stacked: false, extra_note: '',
  instructions: default_instruction(instruction_modifier(catalog, mode)),
  quantity: String(mode === 'Unit' && !(unit === BOX && catalog.root) ? (catalog.part?.min_quantity ?? 1) : 1),
});

export const starting_form = (catalog: Catalog) => fresh_form(catalog, catalog.modes.length === 1 && !catalog.disabled_modes.length ? catalog.modes[0] : '');

export const is_sold_by_box = (catalog: Catalog, form: Form) => form.mode === 'Unit' && !!catalog.root && form.unit === BOX;

/** An order type that is off, or a missing width or minimum, is blocked here so it can never be priced as zero. */
export const quote_form = (catalog: Catalog, form: Form): Quote => {
  const { part, modes, disabled_modes, block_message } = catalog;
  if (!part || block_message) return { ok: false, reason: block_message || NO_PRICE_MESSAGE, is_waiting: false };
  if (!form.mode) return { ok: false, reason: '', is_waiting: true };
  const lacks_value = form.mode === 'Length' ? !part.min_feet : includes(CUT_MODES, form.mode) && !part.width_16;
  if (lacks_value || includes(disabled_modes, form.mode)) return { ok: false, reason: NO_PRICE_MESSAGE, is_waiting: false };
  return quote(part, order_of(catalog, form), modes);
};

export const order_of = (catalog: Catalog, form: Form): Order => ({
  mode: form.mode as Mode,
  feet: form.feet, boxes: form.boxes, width: form.width, height: form.height, rail_length: form.rail_length,
  sold_by_box: is_sold_by_box(catalog, form), quantity: form.quantity,
});

const size_text = (size_16: number) => compact([Math.floor(size_16 / 16) || '', FRACTIONS[size_16 % 16]]).join(' ');

/**
 * Omega's outer frame goes round the inner one: each side grows by twice the inner moulding width.
 * It is then priced as a joined frame of its own, with its own join fee. Checked on omegamoulding.com for
 * 84187 with 84137 and 84389 with 84389, both with 1/16 allowance.
 */
export const quote_outer = (catalog: Catalog, form: Form, outer?: OuterPart) => {
  const width = parse_size_16(form.width);
  const height = parse_size_16(form.height);
  if (!catalog.part || !outer || width === null || height === null) return null;
  const grow = 2 * catalog.part.width_16;
  const size = { width: size_text(width + grow), height: size_text(height + grow) };
  const values: Record<string, unknown> = {
    'Omega Order Kind': 'moulding', 'Omega Frame Width': outer.frame_width,
    'Omega Chop Rate': outer.chop_rate, 'Omega US List Chop Rate': outer.chop_rate,
  };
  const part = part_from_attributes((name) => values[name]);
  if (!part?.width_16) return null;
  return { ...size, result: quote(part, { mode: 'Join', ...size, quantity: form.quantity }, ['Join']) };
};
export type OuterQuote = ReturnType<typeof quote_outer>;

export const find_problem = (form: Form, result: Quote, outer: OuterQuote): Problem | null => {
  const { mode } = form;
  if (!mode) return { field: 'mode', message: 'Choose how you would like to order' };
  if (mode === 'Length' && !form.feet && !form.boxes) return { field: 'feet', message: 'Enter feet or boxes' };
  if ((mode === 'Chop' || mode === 'Join') && !form.width) return { field: 'width', message: 'Choose a width' };
  if ((mode === 'Chop' || mode === 'Join') && !form.height) return { field: 'height', message: 'Choose a height' };
  if (mode === 'Rail' && !form.rail_length) return { field: 'rail_length', message: 'Choose a length' };
  if (mode !== 'Unit' && !form.instructions) return { field: 'instructions', message: 'Choose the cutting instructions' };
  if (form.instructions === OTHER && !form.note.trim()) return { field: 'note', message: 'Type your instructions' };
  if (result.ok) {
    if (!form.has_outer) return null;
    if (!form.outer_sku || !outer) return { field: 'outer', message: 'Choose the outer frame' };
    return outer.result.ok ? null : { field: 'outer', message: `Outer frame: ${outer.result.reason}` };
  }
  const field = mode === 'Length' ? (form.boxes ? 'boxes' : 'feet') : 'quantity';
  return { field, message: result.reason || 'Enter a quantity' };
};

/** One cart unit in words, saved on the line: "6.5 ft x $7.77 + $10.00 join fee". */
export const price_text = (form: Form, result: Quote, part: OmegaPart) => {
  if (!result.ok) return '';
  const rate = money(result.rate_cents);
  if (form.mode === 'Unit') return `${result.units / result.cart_quantity} x ${rate}`;
  const boxes = form.mode === 'Length' && form.boxes ? `${Number(form.boxes)} x ${part.box_feet} ft = ` : '';
  return `${boxes}${result.billed_feet} ft x ${rate}${result.join_fee_cents ? ` + ${money(result.join_fee_cents)} join fee` : ''}`;
};

const entry = (modifier: Modifier, value: string, option?: ModifierOption, sum_price?: number): SelectedModifier => ({
  modifier_id: modifier.id,
  name: modifier.name,
  quantity: 1,
  price: sum_price ?? 0,
  suffix: option?.suffix ?? '',
  custom_attributes: {},
  meta: {
    value: '',
    unique_id: modifier.unique_id,
    type: modifier.type ?? '',
    display_type: modifier.display_type ?? '',
    pricing_logic: sum_price === undefined ? (modifier.pricing_logic ?? { type: 'NA', percentage: null }) : { type: 'SUM', percentage: null },
    parent_modifier_id: modifier.parent_modifier_id ?? null,
    parent_modifier_values: modifier.parent_modifier_values ?? [],
  },
  modifier_values: [{ id: option?.id ?? '', value, quantity: 1, price: sum_price ?? 0, suffix: option?.suffix ?? '' }],
});

/** Values for the modifiers under the root, in the order they are sent. Keys are the ends of the unique_ids. */
const child_values = (form: Form): [string, string][] => {
  const { mode } = form;
  if (mode === 'Length') {
    const amount: [string, string] = form.boxes ? ['LEN-BOX', String(Number(form.boxes))] : ['LEN-FT', String(Number(form.feet))];
    return [['LEN-BY', form.boxes ? BOX : 'Feet'], amount];
  }
  if (mode === 'Rail') return [['RAIL-L', form.rail_length]];
  if (mode === 'Chop' || mode === 'Join') return [[`${MODE_KEY[mode]}-W`, form.width], [`${MODE_KEY[mode]}-H`, form.height]];
  return [];
};

/** Null when any part of the message would be incomplete: nothing is sent then. */
export const build_modifiers = (catalog: Catalog, form: Form, result: Quote, parent_price: unknown, ship_label = ''): SelectedModifier[] | null => {
  const { root, by_id, part } = catalog;
  const adjustment = price_adjustment(result, parent_price);
  const price_modifier = by_id(PRICE_ID);
  if (adjustment === null || !price_modifier || !part) return null;
  const out: SelectedModifier[] = [];
  let is_complete = true;
  const add = (modifier: Modifier | undefined, value: string) => {
    const option = find(modifier?.options, { name: value });
    if (!modifier || (modifier.options?.length && !option)) is_complete = false;
    else out.push(entry(modifier, value, option));
  };
  if (root) {
    add(root, form.mode === 'Unit' ? form.unit : form.mode);
    for (const [end, value] of child_values(form)) add(by_id(`${root.unique_id}-${end}`), value);
    if (form.mode !== 'Unit') add(instruction_modifier(catalog, form.mode), form.instructions);
    if (form.instructions === OTHER) add(by_id(`${root.unique_id}-LEN-INSTR-OTHER`), form.note.trim());
    if (form.has_thumbnail) {
      const thumbnail = by_id(`${root.unique_id}-CHOP-THUMB`);
      add(thumbnail, first(thumbnail?.options)?.name ?? '');
    }
  }
  if (ship_label) {
    const ship_modifier = by_id(SHIP_ID);
    if (ship_modifier) out.push(entry(ship_modifier, ship_label, undefined, 0));
    else is_complete = false;
  }
  out.push(entry(price_modifier, price_text(form, result, part), undefined, adjustment));
  return is_complete ? out : null;
};

/** Rebuilds the form from a saved cart line. The old price is ignored and quoted again. */
export const restore_form = (catalog: Catalog, applied: AppliedModifier[], quantity: number): { form: Form; notices: string[] } => {
  const { root, by_id } = catalog;
  const notices: string[] = [];
  const saved = (modifier?: Modifier) => {
    const hit = modifier && find(applied, (a) => (a.modifier_id ?? a.id) === modifier.id);
    return hit && first(hit.modifier_values ?? hit.values);
  };
  const saved_text = (modifier?: Modifier) => String(saved(modifier)?.value ?? '');
  const saved_option = (modifier?: Modifier) => {
    const value = saved(modifier);
    if (!modifier || !value) return '';
    const option = find(modifier.options, (o) => !!value.id && o.id === value.id) ?? find(modifier.options, { name: String(value.value) });
    if (!option) notices.push(`${modifier.name}: the saved choice "${value.value}" is no longer available. Please choose again.`);
    return option?.name ?? '';
  };

  const choice = saved_option(root);
  if (catalog.part?.kind !== 'moulding') {
    return { form: { ...fresh_form(catalog, 'Unit', choice || undefined), quantity: String(quantity) }, notices };
  }
  const mode = (some(catalog.modes, (m) => m === choice) ? choice : '') as Mode | '';
  const form = fresh_form(catalog, mode);
  if (!mode) return { form, notices };
  const child = (end: string) => by_id(`${root!.unique_id}-${end}`);
  form.instructions = saved_option(instruction_modifier(catalog, mode));
  if (mode === 'Length') {
    form.boxes = saved_option(child('LEN-BY')) === BOX ? saved_text(child('LEN-BOX')) : '';
    form.feet = form.boxes ? '' : saved_text(child('LEN-FT'));
    form.note = saved_text(child('LEN-INSTR-OTHER'));
    return { form, notices };
  }
  form.quantity = String(quantity);
  if (mode === 'Rail') form.rail_length = saved_option(child('RAIL-L'));
  else {
    form.width = saved_option(child(`${MODE_KEY[mode]}-W`));
    form.height = saved_option(child(`${MODE_KEY[mode]}-H`));
  }
  form.has_thumbnail = mode === 'Chop' && !!saved(child('CHOP-THUMB'));
  return { form, notices };
};

/** Next stepper value: always a multiple the part can be ordered in, never under the minimum. */
export const step_quantity = (current: string, direction: 1 | -1, step: number, minimum: number) => {
  const steps = (Number(current) || 0) / step;
  const next = direction > 0 ? Math.floor(steps) + 1 : Math.ceil(steps) - 1;
  return String(Math.max(minimum, next * step));
};

export type RateRow = { label: string; rate_cents: number; is_active: boolean };

export const rate_rows = ({ part, modes }: Catalog, result: Quote): RateRow[] => {
  if (!part) return [];
  const n = (value: number) => value.toLocaleString('en-US');
  const box_from = Math.ceil(part.box_feet * 0.9);
  const rows = map(part.tiers, (tier, i): RateRow | null => {
    const from = Math.max(tier.from, i ? 0 : part.kind === 'moulding' ? part.min_feet : part.min_quantity);
    const next = part.tiers[i + 1];
    if (next && next.from <= from) return null;
    let label = `From ${n(from)}`;
    if (part.kind === 'moulding') {
      const boxes = i && part.box_feet && tier.from >= box_from - 1 ? tier.from / 0.9 / part.box_feet : 0;
      label = boxes ? `From ${n(from)} ft, ${boxes < 1.2 ? 'box' : `${Math.round(tier.from / part.box_feet + 0.1)} box`} rate` : `By the foot, from ${n(from)} ft`;
    } else if (part.units_per_box > 1 && tier.from >= part.units_per_box && tier.from % part.units_per_box === 0) {
      const boxes = tier.from / part.units_per_box;
      label += ` (${boxes} ${plural('box', boxes)})`;
    }
    return { label, rate_cents: tier.rate_cents, is_active: result.ok && result.tier_from === tier.from };
  });
  const cuts = filter(modes, (mode) => includes(CUT_MODES, mode));
  if (cuts.length && part.chop_rate_cents > 0) {
    rows.push({
      label: cuts.length > 1 ? `${map(cuts, (c, i) => (i ? c.toLowerCase() : c)).join(', ')}` : String(last(cuts)),
      rate_cents: part.chop_rate_cents,
      is_active: result.ok && result.tier_from === null,
    });
  }
  return compact(rows);
};
