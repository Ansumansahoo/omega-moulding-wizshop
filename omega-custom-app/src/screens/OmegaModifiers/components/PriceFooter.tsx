import { useOmega } from '../context';
import { money } from '../helpers';
import QuantityStepper from './QuantityStepper';

const useWorking = () => {
  const { form, result, catalog, is_box } = useOmega();
  const { part } = catalog;
  if (!part) return '';
  if (!result.ok) {
    if (!form.mode) return 'Choose how you would like to order';
    if (!result.is_waiting) return '';
    if (form.mode === 'Length') return 'Enter feet or boxes';
    if (form.mode === 'Unit') return 'Enter a quantity';
    return `${money(part.chop_rate_cents)} per ft. Choose ${form.mode === 'Rail' ? 'a length' : 'both sizes'} for the total`;
  }
  const rate = money(result.rate_cents);
  if (form.mode === 'Unit') return `${is_box ? `${result.cart_quantity} × ${part.units_per_box} = ` : ''}${result.units} × ${rate}`;
  const feet = result.billed_feet.toLocaleString('en-US');
  if (form.mode === 'Length') return `${form.boxes ? `${Number(form.boxes)} × ${part.box_feet} ft = ` : ''}${feet} ft × ${rate}`;
  const fee = result.join_fee_cents ? `. Total includes a ${money(result.join_fee_cents)} per frame join fee` : '';
  return `${feet} ft × ${rate}${result.cart_quantity > 1 ? ` × ${result.cart_quantity}` : ''}${fee}`;
};

const PriceFooter = () => {
  const { form, result, outer, problem, notice, ship_key, is_sent, is_edit, catalog, add_to_cart, continue_notice, close_notice } = useOmega();
  const working = useWorking();
  if (catalog.block_message) {
    return <footer className="omega-footer"><div className="omega-total">No price</div><button type="button" className="omega-button is-solid" disabled>Add to cart</button></footer>;
  }
  const outer_result = outer?.result.ok ? outer.result : null;
  const error = problem?.message || (!result.ok && !result.is_waiting ? result.reason : '');
  return (
    <footer className="omega-footer">
      <div className="omega-sum" aria-live="polite">
        <div className="omega-total">{result.ok ? money(result.cart_total_cents + (outer_result?.cart_total_cents ?? 0)) : result.is_waiting ? 'Total' : 'No price'}</div>
        {error ? <div className="omega-working is-error" role="alert">{error}</div> : <div className="omega-working">{working}</div>}
        {!error && result.ok && outer_result && (
          <div className="omega-working">
            Outer frame: {outer_result.billed_feet} ft × {money(outer_result.rate_cents)}{outer_result.cart_quantity > 1 ? ` × ${outer_result.cart_quantity}` : ''} + {money(outer_result.join_fee_cents)} join fee
          </div>
        )}
      </div>
      {!notice && form.mode && form.mode !== 'Length' && <QuantityStepper />}
      {notice && <button type="button" className="omega-button" onClick={close_notice}>Back</button>}
      {notice
        ? <button type="button" className="omega-button is-solid" disabled={!ship_key || is_sent} onClick={continue_notice}>Continue</button>
        : <button type="button" className="omega-button is-solid" disabled={is_sent} onClick={add_to_cart}>{is_edit ? 'Update cart' : 'Add to cart'}</button>}
    </footer>
  );
};

export default PriceFooter;
