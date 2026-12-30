import { filter, find, map } from 'lodash';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Communication } from '../../utils/communication';
import type { HostData } from '../../utils/host_data';
import { BASE_WAREHOUSE, BOX, CUT_MODES, LENGTH_EDIT_MESSAGE, RESEND_DELAY_MS, STOCK_NOTICE_ENABLED } from './constants';
import {
  build_modifiers, find_problem, fresh_form, instruction_modifier, is_sold_by_box, normalize, order_of, plural, quote_form, quote_outer, rate_rows,
  read_catalog, restore_form, starting_form, step_quantity,
} from './helpers';
import { NO_PRICE_MESSAGE, WAREHOUSES, ship_choices } from './omegaRules';
import type { Mode, ShipChoice } from './omegaRules';
import type { Field, Form, Problem } from './types';

export type Notice = { home: string; needed: string; elsewhere: string[]; choices: ShipChoice[] };
export const ANOTHER_PRODUCT = 'another_product';

const focus_field = (field: string) =>
  requestAnimationFrame(() => {
    const element = document.querySelector<HTMLElement>(`[data-field="${field}"]`);
    element?.focus({ preventScroll: true });
    element?.scrollIntoView({ block: 'center' });
  });

export const useOmegaModifiers = (initial_data: HostData, is_mobile_view: boolean) => {
  const data = useMemo(() => normalize(initial_data), [initial_data]);
  const catalog = useMemo(() => read_catalog(data), [data]);
  const is_edit = !!data.cart_item_id;
  const [restored] = useState(() => {
    if (!is_edit) return { form: starting_form(catalog), notices: [] };
    const { form: saved, notices } = restore_form(catalog, data.applied_modifiers, data.quantity);
    return { form: { ...saved, ...data.saved_extras, has_outer: !!data.saved_extras.outer_sku }, notices };
  });
  const [form, set_form] = useState<Form>(restored.form);
  const [problem, set_problem] = useState<Problem | null>(null);
  const [notice, set_notice] = useState<Notice | null>(null);
  const [ship_key, set_ship_key] = useState('');
  const [is_sent, set_is_sent] = useState(false);
  const [is_closing, set_is_closing] = useState(false);
  const sent_ref = useRef(false);
  const timer_ref = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer_ref.current), []);

  const result = useMemo(() => quote_form(catalog, form), [catalog, form]);
  const outer_part = form.has_outer ? find(data.outer_frames, { sku: form.outer_sku }) : undefined;
  const outer = useMemo(() => quote_outer(catalog, form, outer_part), [catalog, form, outer_part]);
  const rates = useMemo(() => rate_rows(catalog, result), [catalog, result]);
  const { part, root, by_id } = catalog;
  const is_box = is_sold_by_box(catalog, form);
  const step = form.mode === 'Unit' && !is_box ? (part?.order_multiple ?? 1) : 1;
  const minimum = form.mode === 'Unit' && !is_box ? Math.max(part?.min_quantity ?? 1, step) : 1;
  const unit_word = part?.kind === 'unit' ? (part.unit_name || 'unit').toLowerCase() : 'ft';

  const change = (patch: Partial<Form>) => {
    set_problem(null);
    set_is_closing(false);
    set_form((old) => ({ ...old, ...patch }));
  };
  const choose_mode = (mode: Mode) => mode !== form.mode && change(fresh_form(catalog, mode));
  const choose_unit = (unit: string) => unit !== form.unit && change(fresh_form(catalog, 'Unit', unit));

  const report = (found: Problem) => {
    set_problem(found);
    focus_field(found.field);
  };

  const send = (ship_label = '') => {
    if (sent_ref.current || !result.ok) return;
    const selected_modifiers = build_modifiers(catalog, form, result, data.products.pricing.price, ship_label);
    if (!selected_modifiers) {
      console.error(`Omega ${data.products.sku_id}: not sent, a modifier or option is missing`);
      set_notice(null);
      set_problem({ field: 'mode', message: NO_PRICE_MESSAGE });
      return;
    }
    sent_ref.current = true;
    set_is_sent(true);
    timer_ref.current = setTimeout(() => {
      sent_ref.current = false;
      set_is_sent(false);
    }, RESEND_DELAY_MS);
    Communication.post_message_to_parent('ADD_TO_CART', {
      cart_item_id: data.cart_item_id,
      selected_modifiers,
      quantity: result.cart_quantity,
      configured_price: result.unit_price_cents / 100,
      sku_id: data.products.sku_id,
      extras: data.has_extras && form.mode !== 'Unit' ? {
        note: form.extra_note.trim(),
        join_fee: result.join_fee_cents / 100,
        outer_frame: outer_part && outer?.result.ok ? {
          sku: outer_part.sku, width: outer.width, height: outer.height, is_stacked: form.is_stacked,
          unit_price: outer.result.unit_price_cents / 100, join_fee: outer.result.join_fee_cents / 100,
        } : null,
      } : undefined,
    });
  };

  const add_to_cart = () => {
    const found = find_problem(form, result, outer);
    if (found) return report(found);
    if (!part || !result.ok) return;
    const choices = STOCK_NOTICE_ENABLED && BASE_WAREHOUSE !== null
      ? ship_choices(part, order_of(catalog, form), result, BASE_WAREHOUSE, (n) => plural(unit_word, n))
      : null;
    if (!choices || BASE_WAREHOUSE === null) return send();
    const show = (n: number) => `${Number(n.toFixed(1)).toLocaleString('en-US')} ${plural(unit_word, n)}`;
    const needed = result.stock_needed;
    const is_cut = CUT_MODES.includes(form.mode as Mode);
    const enough = is_cut ? needed : part.kind === 'moulding' ? 8 : 1;
    const others = filter(map(WAREHOUSES, (name, i) => ({ name, i, stock: part.stock[i] })), (w) => w.i !== BASE_WAREHOUSE && w.stock >= enough);
    set_ship_key('');
    set_notice({
      home: show(Math.max(0, part.stock[BASE_WAREHOUSE])),
      needed: `${show(needed)}`,
      elsewhere: map(others, (w) => `${w.name} ${show(Math.min(w.stock, needed))}`),
      choices: [...choices, { key: ANOTHER_PRODUCT, label: 'Choose another product' }],
    });
    focus_field('ship');
  };

  const continue_notice = () => {
    const choice = notice?.choices.find((c) => c.key === ship_key);
    if (!choice) return;
    if (choice.key !== ANOTHER_PRODUCT) return send(choice.label);
    set_notice(null);
    set_form(starting_form(catalog));
    set_is_closing(true);
  };

  return {
    ...data, catalog, form, result, outer, outer_part, rates, problem, notice, ship_key, is_edit, is_sent, is_closing, is_mobile_view, is_box, minimum, unit_word,
    restore_notices: restored.notices,
    length_edit_notice: is_edit && form.mode === 'Length' && data.quantity > 1 ? LENGTH_EDIT_MESSAGE : '',
    instructions: instruction_modifier(catalog, form.mode),
    thumbnail: form.mode === 'Chop' && root ? by_id(`${root.unique_id}-CHOP-THUMB`) : undefined,
    size_modifier: (end: string) => (root ? by_id(`${root.unique_id}-${end}`) : undefined),
    has_error: (field: Field) => problem?.field === field,
    unit_label: (unit: string) => (unit === BOX && part ? `Box of ${part.units_per_box}` : unit),
    change, choose_mode, choose_unit, add_to_cart, continue_notice, choose_ship: set_ship_key,
    close_notice: () => set_notice(null),
    step_by: (direction: 1 | -1) => change({ quantity: step_quantity(form.quantity, direction, step, minimum) }),
  };
};
