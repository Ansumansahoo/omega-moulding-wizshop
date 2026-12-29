import InstructionPicker from './InstructionPicker';
import SizePicker from './SizePicker';

const RailFields = () => (
  <>
    <SizePicker field="rail_length" label="Rail length" modifier_end="RAIL-L" />
    <InstructionPicker />
  </>
);

export default RailFields;
