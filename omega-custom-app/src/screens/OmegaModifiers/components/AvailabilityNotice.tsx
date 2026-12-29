import { includes, map } from 'lodash';
import { BASE_WAREHOUSE, CUT_MODES } from '../constants';
import { useOmega } from '../context';
import { WAREHOUSES } from '../omegaRules';

const AvailabilityNotice = () => {
  const { notice, form, ship_key, choose_ship } = useOmega();
  if (!notice || BASE_WAREHOUSE === null) return null;
  return (
    <div>
      <h2>Availability notice</h2>
      <p>
        {WAREHOUSES[BASE_WAREHOUSE]} has <b>{notice.home}</b>. This order needs <b>{notice.needed}</b>
        {includes(CUT_MODES, form.mode) ? ', including cutting waste' : ''}. For an arrival date, contact Omega.
      </p>
      {notice.elsewhere.length > 0 && <p className="omega-dim">Elsewhere: {notice.elsewhere.join(', ')}</p>}
      <fieldset className="omega-field omega-radios">
        <legend>How should we ship it?</legend>
        {map(notice.choices, (choice, i) => (
          <label key={choice.key}>
            <input type="radio" name="omega-ship" data-field={i ? undefined : 'ship'} checked={ship_key === choice.key} onChange={() => choose_ship(choice.key)} />
            {choice.label}
          </label>
        ))}
      </fieldset>
      <p className="omega-hint">Shipping from another warehouse can cost extra, and stock from two warehouses can come from different runs.</p>
    </div>
  );
};

export default AvailabilityNotice;
