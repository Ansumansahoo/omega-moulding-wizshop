import { FULL_LENGTHS, OTHER } from '../constants';
import { useOmega } from '../context';
import InstructionPicker from './InstructionPicker';

const digits = (text: string) => text.replace(/[^\d.]/g, '').slice(0, 6);

const LengthFields = () => {
  const { catalog, form, change, has_error } = useOmega();
  const { min_feet = 0, box_feet = 0 } = catalog.part ?? {};
  return (
    <>
      <div className="omega-pair">
        <div className="omega-field">
          <label htmlFor="omega-feet">Feet</label>
          <input id="omega-feet" className="omega-input" data-field="feet" inputMode="numeric" autoComplete="off" aria-describedby="omega-feet-hint"
            value={form.feet} disabled={!!form.boxes} aria-invalid={has_error('feet')} onChange={(e) => change({ feet: digits(e.target.value) })} />
          <p className="omega-hint" id="omega-feet-hint">Total feet, minimum {min_feet}</p>
        </div>
        <div className="omega-field">
          <label htmlFor="omega-boxes">Boxes</label>
          <input id="omega-boxes" className="omega-input" data-field="boxes" inputMode="numeric" autoComplete="off" aria-describedby="omega-boxes-hint"
            value={form.boxes} disabled={!!form.feet || !box_feet} aria-invalid={has_error('boxes')} onChange={(e) => change({ boxes: digits(e.target.value) })} />
          <p className="omega-hint" id="omega-boxes-hint">{box_feet ? `About ${box_feet} ft in a box` : 'Not sold by the box'}</p>
        </div>
      </div>
      <InstructionPicker />
      {form.instructions === OTHER && (
        <div className="omega-field">
          <label htmlFor="omega-note">Your instructions</label>
          <input id="omega-note" className="omega-input" data-field="note" maxLength={100} value={form.note} aria-invalid={has_error('note')}
            onChange={(e) => change({ note: e.target.value })} />
        </div>
      )}
      {form.instructions === FULL_LENGTHS && <p className="omega-note">Uncut lengths do not ship by FedEx or UPS.</p>}
    </>
  );
};

export default LengthFields;
