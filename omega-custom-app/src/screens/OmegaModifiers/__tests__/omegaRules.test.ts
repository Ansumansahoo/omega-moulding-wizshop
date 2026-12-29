import { describe, expect, it } from 'vitest';
import { part_from_attributes, price_adjustment, quote } from '../omegaRules';
import type { Mode, OmegaPart, Order } from '../omegaRules';
import data from './omega_cases.json';

type TestPart = { modes: Mode[]; attributes: Record<string, unknown> };
type TestCase = { sku: string; order: Order; expect: { omega_total?: number; blocked?: unknown }; source: string };

const parts = data.parts as unknown as Record<string, TestPart>;
const cases = data.cases as unknown as TestCase[];

const load = (sku: string): { part: OmegaPart; modes: Mode[] } => {
  const { attributes, modes } = parts[sku];
  const part = part_from_attributes((name) => attributes[name]);
  if (!part) throw new Error(`${sku} has no Omega Order Kind`);
  return { part, modes };
};

describe('omegaRules: 96 recorded orders', () => {
  it('has all 96 cases', () => expect(cases).toHaveLength(96));

  it.each(cases.map((c) => [`${c.sku} ${JSON.stringify(c.order)}`, c] as const))('%s', (_title, c) => {
    const { part, modes } = load(c.sku);
    const result = quote(part, c.order, modes);
    if (c.expect.omega_total === undefined) {
      expect(result).toMatchObject({ ok: false, is_waiting: false });
      return;
    }
    expect(result).toMatchObject({ ok: true, omega_total_cents: Math.round(c.expect.omega_total * 100) });
  });
});

describe('section 9: price that holds in the cart, 84469 at parent price $3.98', () => {
  const rows: [string, Order, number, number, number][] = [
    ['Chop 16 x 20', { mode: 'Chop', width: '16', height: '20', quantity: '1' }, 5051, 46.53, 1],
    ['Join 16 x 20, three frames', { mode: 'Join', width: '16', height: '20', quantity: '3' }, 6051, 56.53, 3],
    ['Length 308 ft', { mode: 'Length', feet: '308' }, 73612, 732.14, 1],
    ['Length 1 box', { mode: 'Length', boxes: '1' }, 81738, 813.4, 1],
    ['Rail 4 1/8', { mode: 'Rail', rail_length: '4 1/8', quantity: '1' }, 389, -0.09, 1],
  ];

  it.each(rows)('%s', (_title, order, unit_price_cents, adjustment, cart_quantity) => {
    const { part, modes } = load('84469');
    const result = quote(part, order, modes);
    expect(result).toMatchObject({ ok: true, unit_price_cents, cart_quantity });
    expect(price_adjustment(result, 3.98)).toBe(adjustment);
  });
});
