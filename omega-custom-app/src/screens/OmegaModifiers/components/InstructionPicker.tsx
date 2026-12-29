import { map } from 'lodash';
import { useOmega } from '../context';

const InstructionPicker = () => {
  const { instructions, form, change, has_error } = useOmega();
  if (!instructions) return null;
  if (instructions.unique_id.endsWith('-INSTR-EX')) {
    return (
      <div className="omega-field">
        <div className="omega-label">Cutting instructions</div>
        <p className="omega-fixed">Cut exact, no allowance</p>
      </div>
    );
  }
  return (
    <div className="omega-field">
      <label htmlFor="omega-instructions">Cutting instructions</label>
      <select id="omega-instructions" className="omega-input" data-field="instructions" value={form.instructions} aria-invalid={has_error('instructions')}
        onChange={(e) => change({ instructions: e.target.value, note: '' })}>
        {!form.instructions && <option value="">Choose</option>}
        {map(instructions.options, (option) => <option key={option.id} value={option.name}>{option.display_name || option.name}</option>)}
      </select>
    </div>
  );
};

export default InstructionPicker;
