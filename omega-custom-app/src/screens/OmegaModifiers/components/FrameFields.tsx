import { MODE_KEY } from '../constants';
import { useOmega } from '../context';
import type { Mode } from '../omegaRules';
import InstructionPicker from './InstructionPicker';
import NoteField from './NoteField';
import OuterFrame from './OuterFrame';
import SizePicker from './SizePicker';

/** Chop and Join. Only Chop has the thumbnail, and only on some parts. */
const FrameFields = () => {
  const { form, result, thumbnail, outer_frames, change } = useOmega();
  const key = MODE_KEY[form.mode as Mode];
  return (
    <>
      <div className="omega-pair">
        <SizePicker field="width" label="Width" modifier_end={`${key}-W`} />
        <SizePicker field="height" label="Height" modifier_end={`${key}-H`} />
      </div>
      <InstructionPicker />
      {thumbnail && (
        <div className="omega-field">
          <label className="omega-tick">
            <input type="checkbox" checked={form.has_thumbnail} aria-describedby="omega-thumb-hint" onChange={(e) => change({ has_thumbnail: e.target.checked })} />
            Thumbnail (extra charge)
          </label>
          <p className="omega-hint" id="omega-thumb-hint">Omega confirms the charge. It is not in the price shown.</p>
        </div>
      )}
      {result.ok && result.is_oversize && <p className="omega-note" role="status">This frame is over 130 united inches. An oversize shipping fee applies.</p>}
      {form.mode === 'Join' && outer_frames.length > 0 && <OuterFrame />}
      <NoteField />
    </>
  );
};

export default FrameFields;
