import { useOmega } from '../context';

const QuantityStepper = () => {
  const { form, minimum, change, step_by, has_error } = useOmega();
  const label = form.mode === 'Unit' ? 'Quantity' : form.mode === 'Rail' ? 'Pieces' : 'Frames';
  return (
    <div className="omega-quantity">
      <label htmlFor="omega-quantity">{label}</label>
      <div>
        <button type="button" aria-label="Fewer" disabled={Number(form.quantity) <= minimum} onClick={() => step_by(-1)}>−</button>
        <input id="omega-quantity" data-field="quantity" inputMode="numeric" autoComplete="off" value={form.quantity} aria-invalid={has_error('quantity')}
          onChange={(e) => change({ quantity: e.target.value.replace(/[^\d.]/g, '').slice(0, 6) })} />
        <button type="button" aria-label="More" onClick={() => step_by(1)}>+</button>
      </div>
    </div>
  );
};

export default QuantityStepper;
