import InstructionPicker from './InstructionPicker';
import NoteField from './NoteField';
import SizePicker from './SizePicker';

const RailFields = () => (
  <>
    <SizePicker field="rail_length" label="Rail length" modifier_end="RAIL-L" />
    <InstructionPicker />
    <NoteField />
  </>
);

export default RailFields;
