import { Navigate, Route, Routes } from 'react-router-dom';
import OmegaModifiers from './screens/OmegaModifiers/OmegaModifiers';
import { LOAD_ERROR_MESSAGE } from './screens/OmegaModifiers/constants';
import { useHostData } from './utils/host_data';

const App = () => {
  const { data, has_timed_out } = useHostData();
  if (!data) return <p role="status">{has_timed_out ? LOAD_ERROR_MESSAGE : 'Loading...'}</p>;
  return (
    <Routes>
      <Route path="/omega-modifiers" element={<OmegaModifiers initial_data={data} />} />
      <Route path="*" element={<Navigate to="/omega-modifiers" replace />} />
    </Routes>
  );
};

export default App;
