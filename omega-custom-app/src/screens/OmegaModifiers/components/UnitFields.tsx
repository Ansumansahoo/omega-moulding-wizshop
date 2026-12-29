import { map } from 'lodash';
import { useOmega } from '../context';

const UnitFields = () => {
  const { catalog, form, unit_word, unit_label, choose_unit } = useOmega();
  if (!catalog.root) return <p className="omega-field">Sold by the {unit_word}. There is no option to choose for this part.</p>;
  return (
    <div className="omega-field" role="group" aria-labelledby="omega-unit">
      <div className="omega-label" id="omega-unit">Order by</div>
      <div className="omega-chips">
        {map(catalog.units, (unit) => (
          <button key={unit} type="button" aria-pressed={form.unit === unit} onClick={() => choose_unit(unit)}>{unit_label(unit)}</button>
        ))}
      </div>
    </div>
  );
};

export default UnitFields;
