import { map } from 'lodash';
import { useOmega } from '../context';
import { money } from '../helpers';

const RateTable = () => {
  const { rates, unit_word } = useOmega();
  if (!rates.length) return null;
  return (
    <table>
      <thead><tr><th colSpan={2}>Rate per {unit_word}</th></tr></thead>
      <tbody>
        {map(rates, (row) => (
          <tr key={row.label} className={row.is_active ? 'is-active' : ''} aria-current={row.is_active || undefined}>
            <td>{row.label}</td>
            <td className="omega-right">{money(row.rate_cents)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default RateTable;
