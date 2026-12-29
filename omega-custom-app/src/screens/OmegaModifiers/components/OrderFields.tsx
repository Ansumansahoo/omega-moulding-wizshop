import { map } from 'lodash';
import { CLOSE_MESSAGE } from '../constants';
import { useOmega } from '../context';
import AvailabilityNotice from './AvailabilityNotice';
import FrameFields from './FrameFields';
import LengthFields from './LengthFields';
import OrderTypePicker from './OrderTypePicker';
import RailFields from './RailFields';
import UnitFields from './UnitFields';

const OrderFields = () => {
  const { catalog, form, notice, is_closing, restore_notices, length_edit_notice } = useOmega();
  if (catalog.block_message) return <p className="omega-note is-stop" role="alert">{catalog.block_message}</p>;
  if (notice) return <AvailabilityNotice />;
  return (
    <div>
      {is_closing && <p className="omega-note" role="status">{CLOSE_MESSAGE}</p>}
      {map(restore_notices, (text) => <p key={text} className="omega-note is-stop" role="status">{text}</p>)}
      {length_edit_notice && <p className="omega-note" role="status">{length_edit_notice}</p>}
      {form.mode === 'Unit' ? <UnitFields /> : <OrderTypePicker />}
      {form.mode === 'Length' && <LengthFields />}
      {(form.mode === 'Chop' || form.mode === 'Join') && <FrameFields key={form.mode} />}
      {form.mode === 'Rail' && <RailFields />}
    </div>
  );
};

export default OrderFields;
