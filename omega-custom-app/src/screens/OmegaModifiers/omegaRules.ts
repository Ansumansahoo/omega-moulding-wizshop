// Omega Moulding order rules. Pure functions: no UI, no host calls, no network.
// Sizes are whole sixteenths of an inch and money is whole cents, so there are no float errors.
// Source: measured on omegamoulding.com on 22 Dec 2026 with test account 78226 (Georgia).

export type Mode = 'Length' | 'Chop' | 'Join' | 'Rail' | 'Unit';
export type Tier = { from: number; rate_cents: number }; // from = feet for mouldings, single units otherwise

export type OmegaPart = {
  kind: 'moulding' | 'unit';
  status_message: string; // when set, the part cannot be ordered
  tiers: Tier[];
  width_16: number;
  min_feet: number;
  box_feet: number;
  chop_rate_cents: number;
  us_list_chop_rate_cents: number;
  units_per_box: number;
  min_quantity: number;
  order_multiple: number;
  unit_name: string;
  stock: number[]; // same order as WAREHOUSES
};

export type Order = {
  mode: Mode;
  feet?: string;
  boxes?: string;
  width?: string;
  height?: string;
  rail_length?: string;
  sold_by_box?: boolean;
  quantity?: string;
};

export type Quote =
  | {
      ok: true;
      billed_feet: number; // per frame or piece; the whole order for Length; 0 for units
      units: number; // single units for unit parts, else 0
      rate_cents: number;
      tier_from: number | null;
      join_fee_cents: number; // per frame
      cart_quantity: number; // always 1 for Length
      unit_price_cents: number; // one cart unit
      cart_total_cents: number; // unit price x quantity: what the cart shows
      omega_total_cents: number; // what Omega charges: multiplied first, rounded once
      stock_needed: number;
      is_oversize: boolean;
    }
  | { ok: false; reason: string; is_waiting: boolean }; // is_waiting = a field is still empty, so show no error

export const REP_MESSAGE = 'For this Order Qty, Please Contact your Omega Rep.';
export const NO_PRICE_MESSAGE = 'Price not available. Please contact Omega.';
export const FRACTIONS = ['', '1/16', '1/8', '3/16', '1/4', '5/16', '3/8', '7/16', '1/2', '9/16', '5/8', '11/16', '3/4', '13/16', '7/8', '15/16'];
export const WAREHOUSES = ['Georgia', 'New York', 'Los Angeles', 'Illinois', 'San Francisco'] as const;

const stop = (reason: string): Quote => ({ ok: false, reason, is_waiting: false });
const waiting: Quote = { ok: false, reason: '', is_waiting: true };
const is_whole = (n: number) => Number.isInteger(n) && n > 0;
const is_real_rate = (c: number) => c > 0 && c < 99999; // Omega returns 999.99 or more for "not sold this way"
const half_feet_up = (len_16: number) => Math.ceil(len_16 / 96);
const extend = (rate: number, half_feet: number, qty: number) => Math.floor((rate * half_feet * qty + 1) / 2);

/** "16 1/2" -> 264, "3/4" -> 12. Null when it is not a whole number and/or a listed sixteenth. */
export const parse_size_16 = (text: string | undefined): number | null => {
  const m = /^(?:(\d+)(?:\s+|$))?(?:(\d+\/\d+))?$/.exec((text ?? '').trim());
  if (!m || (!m[1] && !m[2])) return null;
  const top = m[2] ? FRACTIONS.indexOf(m[2]) : 0;
  return top < 0 ? null : Number(m[1] ?? 0) * 16 + top;
};

/** "8:3.98|308:2.39" -> tiers. Any malformed part gives an empty list, which blocks ordering. */
export const parse_tiers = (text: string): Tier[] => {
  const out: Tier[] = [];
  for (const chunk of text.split('|')) {
    const m = /^\s*(\d+)\s*:\s*(\d+(?:\.\d{1,2})?)\s*$/.exec(chunk);
    if (!m) return [];
    out.push({ from: Number(m[1]), rate_cents: Math.round(Number(m[2]) * 100) });
  }
  return out.sort((a, b) => a.from - b.from);
};

/** `read` returns the value of a product attribute by its name, or undefined. */
export const part_from_attributes = (read: (name: string) => unknown): OmegaPart | null => {
  const text = (name: string) => String(read(name) ?? '').trim();
  const num = (name: string) => Number(text(name)) || 0;
  const cents = (name: string) => Math.round(num(name) * 100);
  const kind = text('Omega Order Kind');
  if (kind !== 'moulding' && kind !== 'unit') return null;
  return {
    kind,
    status_message: text('Omega Status Message'),
    tiers: parse_tiers(text('Omega Rate Tiers')),
    width_16: parse_size_16(text('Omega Frame Width')) ?? 0,
    min_feet: num('Omega Min Feet'),
    box_feet: num('Omega Box Feet'),
    chop_rate_cents: cents('Omega Chop Rate'),
    us_list_chop_rate_cents: cents('Omega US List Chop Rate'),
    units_per_box: num('Omega Units Per Box'),
    min_quantity: num('Omega Min Quantity') || 1,
    order_multiple: num('Omega Order Multiple') || 1,
    unit_name: text('Omega Single Unit'),
    stock: [num('Stock - Georgia (US)'), num('Stock - New York (US)'), num('Stock - Los Angeles (US)'), num('Stock - Illinois (US)'), num('Stock - San Francisco (US)')],
  };
};

const tier_at = (part: OmegaPart, amount: number): Tier | null => {
  let hit: Tier | null = null;
  for (const t of part.tiers) if (amount >= t.from) hit = t;
  return hit && is_real_rate(hit.rate_cents) ? hit : null;
};

const size_problem = (v: number): string => (v < 64 ? '4" min' : v > 1920 ? '120" max' : '');

const quote_length = (part: OmegaPart, order: Order): Quote => {
  const by_box = !!order.boxes;
  if (!by_box && !order.feet) return waiting;
  const n = Number(by_box ? order.boxes : order.feet);
  if (!is_whole(n)) return stop('Enter a whole number');
  if (by_box ? n > 200 : n > 5000) return stop(REP_MESSAGE);
  if (!by_box && n < part.min_feet) return stop(`${part.min_feet}' min`);
  if (by_box && !is_whole(part.box_feet)) return stop('Not sold by the box');
  const feet = by_box ? n * part.box_feet : n;
  const tier = tier_at(part, feet);
  if (!tier) return stop(NO_PRICE_MESSAGE);
  const total = tier.rate_cents * feet;
  return {
    ok: true, billed_feet: feet, units: 0, rate_cents: tier.rate_cents, tier_from: tier.from, join_fee_cents: 0,
    cart_quantity: 1, unit_price_cents: total, cart_total_cents: total, omega_total_cents: total, stock_needed: feet, is_oversize: false,
  };
};

const quote_cut = (part: OmegaPart, order: Order): Quote => {
  const is_rail = order.mode === 'Rail';
  const a = parse_size_16(is_rail ? order.rail_length : order.width);
  const b = is_rail ? a : parse_size_16(order.height);
  if (a == null || b == null) return waiting;
  const problem = size_problem(a) || size_problem(b);
  if (problem) return stop(problem);
  const qty = Number(order.quantity);
  if (!is_whole(qty)) return stop('Enter a whole quantity');
  if (qty > 200) return stop(REP_MESSAGE);
  const rate = part.chop_rate_cents;
  if (!is_real_rate(rate)) return stop(NO_PRICE_MESSAGE);
  const half = is_rail ? half_feet_up(a + 2 * part.width_16) : Math.max(8, half_feet_up(2 * (a + b) + 8 * part.width_16));
  // The $55 test uses the US LIST chop value of ONE frame, not the customer's own price.
  const fee = order.mode === 'Join' ? ((part.us_list_chop_rate_cents || rate) * half < 5500 * 2 ? 1000 : 1500) : 0;
  const unit = extend(rate, half, 1) + fee;
  const stock_half = Math.ceil((half * 130) / 100); // 30% cutting waste, up to the next half foot
  return {
    ok: true, billed_feet: half / 2, units: 0, rate_cents: rate, tier_from: null, join_fee_cents: fee,
    cart_quantity: qty, unit_price_cents: unit, cart_total_cents: unit * qty, omega_total_cents: extend(rate, half, qty) + fee * qty,
    stock_needed: Math.max(9, (stock_half * qty) / 2), is_oversize: !is_rail && a + b > 130 * 16,
  };
};

const quote_unit = (part: OmegaPart, order: Order): Quote => {
  if (!order.quantity) return waiting;
  const qty = Number(order.quantity);
  if (!is_whole(qty)) return stop('Enter a whole quantity');
  if (order.sold_by_box && !is_whole(part.units_per_box)) return stop('Not sold by the box');
  const per = order.sold_by_box ? part.units_per_box : 1;
  const units = qty * per;
  if (order.sold_by_box ? qty > 200 : qty > 5000) return stop(REP_MESSAGE);
  if (!order.sold_by_box && qty < part.min_quantity) return stop(`Minimum ${part.min_quantity}`);
  if (!order.sold_by_box && qty % part.order_multiple) return stop(`Sold in multiples of ${part.order_multiple}`);
  const tier = tier_at(part, units);
  if (!tier) {
    const first = part.tiers[0]?.from ?? 0;
    return stop(!order.sold_by_box && first > units ? `Priced from ${first} (one box)` : NO_PRICE_MESSAGE);
  }
  const unit = tier.rate_cents * per;
  return {
    ok: true, billed_feet: 0, units, rate_cents: tier.rate_cents, tier_from: tier.from, join_fee_cents: 0,
    cart_quantity: qty, unit_price_cents: unit, cart_total_cents: unit * qty, omega_total_cents: unit * qty, stock_needed: units, is_oversize: false,
  };
};

/** `modes` are the options of the product's root modifier. Never quote a mode the product was not sent. */
export const quote = (part: OmegaPart, order: Order, modes: Mode[]): Quote => {
  if (part.status_message) return stop(part.status_message);
  if (!modes.includes(order.mode)) return stop('Not sold this way');
  if (order.mode === 'Unit') return quote_unit(part, order);
  return order.mode === 'Length' ? quote_length(part, order) : quote_cut(part, order);
};

/** The number to send on OMEGA-PRICE: server unit price = parent price + this. Can be negative. */
export const price_adjustment = (q: Quote, parent_price: unknown): number | null => {
  if (!q.ok || typeof parent_price !== 'number' || !Number.isFinite(parent_price)) return null;
  return (q.unit_price_cents - Math.round(parent_price * 100)) / 100;
};

export type ShipChoice = { key: string; label: string };

/** Null when the base warehouse covers the order. `base` is an index in WAREHOUSES. */
export const ship_choices = (part: OmegaPart, order: Order, q: Quote, base: number, unit_label: (n: number) => string): ShipChoice[] | null => {
  if (!q.ok) return null;
  const stock = part.stock.map((n) => Math.max(0, n));
  const home = stock[base];
  const needed = q.stock_needed;
  if (home >= needed) return null;
  const rest = needed - home;
  const is_cut = order.mode === 'Chop' || order.mode === 'Join' || order.mode === 'Rail';
  const base_name = WAREHOUSES[base];
  const show = (n: number) => `${Number(n.toFixed(1)).toLocaleString('en-US')} ${unit_label(n)}`;
  const others = [1, 2].filter((i) => i !== base); // Omega offers New York and Los Angeles only
  const out: ShipChoice[] = [{ key: 'back_order', label: `Back-order all ${show(needed)} for ${base_name}` }];
  if (home > 0 && !is_cut) {
    out.push({ key: 'split_back_order', label: `Ship ${show(home)} from ${base_name} now and back-order ${show(rest)}` });
    for (const i of others) if (stock[i] >= rest) out.push({ key: `split_${i}`, label: `Ship ${show(home)} from ${base_name} and ${show(rest)} from ${WAREHOUSES[i]}` });
  }
  for (const i of others) if (stock[i] >= needed) out.push({ key: `all_${i}`, label: `Ship everything from ${WAREHOUSES[i]}` });
  if (base !== 1 && stock[1] >= (is_cut ? needed : rest)) out.push({ key: 'transfer', label: `Transfer from New York to ${base_name}, up to 2 to 3 weeks` });
  return out;
};
