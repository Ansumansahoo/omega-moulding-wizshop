import { useOmega } from '../context';

const NoteField = () => {
  const { form, has_extras, change } = useOmega();
  if (!has_extras) return null;
  return (
    <div className="omega-field">
      <label htmlFor="omega-extra-note">Additional instructions</label>
      <textarea id="omega-extra-note" className="omega-input" rows={2} maxLength={200} value={form.extra_note} onChange={(e) => change({ extra_note: e.target.value })} />
    </div>
  );
};

export default NoteField;
