import { describe, expect, it } from 'vitest';
import { parse_host_data } from '../../../utils/host_data';
import { build_modifiers, fresh_form, normalize, quote_form, quote_outer, read_catalog, restore_form, step_quantity } from '../helpers';

const modifier = (unique_id: string, options: string[] = []) => ({
  id: `uuid-${unique_id}`, unique_id, name: unique_id, parent_modifier_id: unique_id.startsWith('MLD-LCR-') ? 'uuid-MLD-LCR' : null,
  options: options.map((name, i) => ({ id: `${unique_id}/${name}`, name, is_default: i === 0 })),
});
const host = (changes: Record<string, unknown> = {}, without: string[] = []) => ({
  products: {
    sku_id: 'TEST',
    pricing: { price: 3.98 },
    custom_attributes: {
      'Omega Order Kind': { value: 'moulding' }, 'Omega Rate Tiers': { value: '8:3.98|308:2.39' }, 'Omega Frame Width': { value: '3/4' },
      'Omega Min Feet': { value: 8 }, 'Omega Box Feet': { value: 342 }, 'Omega Chop Rate': { value: 7.77 }, ...changes,
    },
  },
  modifiers: [
    modifier('MLD-LCR', ['Length', 'Chop', 'Rail']), modifier('MLD-LCR-CHOP-W', ['16']), modifier('MLD-LCR-CHOP-H', ['20']),
    modifier('MLD-LCR-CHOP-INSTR', ['Exact']), modifier('MLD-ALL-OLD'), modifier('OMEGA-PRICE'),
  ].filter((m) => !without.includes(m.unique_id)),
});
const chop = { width: '16', height: '20', quantity: '2' };

describe('host data', () => {
  it('ignores anything that is not product data', () => {
    for (const junk of [null, 'x{', '1', [1], { hello: 1 }, { products: {}, modifiers: [] }, { products: { id: 1 } }]) expect(parse_host_data(junk)).toBeNull();
    expect(parse_host_data(JSON.stringify(host()))).not.toBeNull();
  });
});

describe('cart message', () => {
  it('uses host ids, ignores unknown modifiers and restores to the same message', () => {
    const catalog = read_catalog(normalize(host()));
    const form = { ...fresh_form(catalog, 'Chop'), ...chop };
    const sent = build_modifiers(catalog, form, quote_form(catalog, form), 3.98)!;
    expect(sent.map((m) => m.modifier_id)).toEqual(['uuid-MLD-LCR', 'uuid-MLD-LCR-CHOP-W', 'uuid-MLD-LCR-CHOP-H', 'uuid-MLD-LCR-CHOP-INSTR', 'uuid-OMEGA-PRICE']);
    expect(sent.at(-1)).toMatchObject({ price: 46.53, meta: { pricing_logic: { type: 'SUM' } }, modifier_values: [{ value: '6.5 ft x $7.77', price: 46.53 }] });
    expect(restore_form(catalog, sent, 2)).toEqual({ form, notices: [] });
  });
  it('clears only a saved option that no longer exists', () => {
    const catalog = read_catalog(normalize(host()));
    const applied = [
      { modifier_id: 'uuid-MLD-LCR', modifier_values: [{ value: 'Chop' }] },
      { modifier_id: 'uuid-MLD-LCR-CHOP-W', modifier_values: [{ id: 'gone', value: '99' }] },
      { modifier_id: 'uuid-MLD-LCR-CHOP-H', modifier_values: [{ value: '20' }] },
    ];
    const { form, notices } = restore_form(catalog, applied, 1);
    expect([form.width, form.height, notices.length]).toEqual(['', '20', 1]);
  });
});

describe('blocks', () => {
  it('turns off order types whose modifiers were not sent', () => expect(read_catalog(normalize(host())).disabled_modes).toEqual(['Length', 'Rail']));
  it('needs OMEGA-PRICE and the order kind', () => {
    expect(read_catalog(normalize(host({}, ['OMEGA-PRICE']))).block_message).not.toBe('');
    expect(read_catalog(normalize(host({ 'Omega Order Kind': undefined }))).block_message).not.toBe('');
  });
  it('never prices a cut without a frame width', () => {
    const catalog = read_catalog(normalize(host({ 'Omega Frame Width': undefined })));
    expect(quote_form(catalog, { ...fresh_form(catalog, 'Chop'), ...chop }).ok).toBe(false);
  });
});

it('steps to the next multiple and never under the minimum', () => {
  expect([step_quantity('6', 1, 5, 5), step_quantity('6', -1, 5, 5), step_quantity('5', -1, 5, 5), step_quantity('', 1, 1, 1)]).toEqual(['10', '5', '5', '1']);
});

describe('outer frame, against omegamoulding.com', () => {
  const inner = (frame_width: string, width: string, height: string) => {
    const catalog = read_catalog(normalize(host({ 'Omega Frame Width': { value: frame_width } })));
    return [catalog, { ...fresh_form(catalog, 'Join'), width, height, quantity: '1' }] as const;
  };
  it('84137 round 84187 at 4 1/16 x 6 1/16 is $101.36', () => {
    const outer = quote_outer(...inner('1 1/16', '4 1/16', '6 1/16'), { sku: '84137', name: '', image: '', frame_width: '2 1/2', chop_rate: 19.19 });
    expect(outer).toMatchObject({ width: '6 3/16', height: '8 3/16', result: { cart_total_cents: 10136, join_fee_cents: 1500 } });
  });
  it('84389 round 84389 at 4 1/16 x 4 1/16 is 6 1/16 x 6 1/16 and $39.36', () => {
    const outer = quote_outer(...inner('1', '4 1/16', '4 1/16'), { sku: '84389', name: '', image: '', frame_width: '1', chop_rate: 7.34 });
    expect(outer).toMatchObject({ width: '6 1/16', height: '6 1/16', result: { cart_total_cents: 3936 } });
  });
});
