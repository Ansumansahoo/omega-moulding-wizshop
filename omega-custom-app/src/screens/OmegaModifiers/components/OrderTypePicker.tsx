import { includes, map } from 'lodash';
import { useOmega } from '../context';

const OrderTypePicker = () => {
  const { catalog, form, choose_mode, has_error } = useOmega();
  return (
    <div className="omega-field" role="group" aria-labelledby="omega-mode" data-field="mode" tabIndex={-1}>
      <div className={`omega-label ${has_error('mode') ? 'is-error' : ''}`} id="omega-mode">How would you like to order?</div>
      <div className="omega-chips">
        {map(catalog.modes, (mode) => (
          <button key={mode} type="button" aria-pressed={form.mode === mode} disabled={includes(catalog.disabled_modes, mode)} onClick={() => choose_mode(mode)}>
            {mode}
          </button>
        ))}
      </div>
    </div>
  );
};

export default OrderTypePicker;
