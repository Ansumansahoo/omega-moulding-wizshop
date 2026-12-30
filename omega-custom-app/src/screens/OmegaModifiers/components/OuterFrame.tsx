import { filter, includes, map, take, toLower } from 'lodash';
import { useState } from 'react';
import { useOmega } from '../context';
import { money } from '../helpers';

const SHOWN = 8;

/** A second frame round the first. It becomes its own cart line. */
const OuterFrame = () => {
  const { form, outer, outer_part, outer_frames, change, has_error } = useOmega();
  const [text, set_text] = useState('');
  const query = toLower(text.trim());
  const matches = query ? take(filter(outer_frames, (part) => includes(toLower(`${part.sku} ${part.name}`), query)), SHOWN) : [];
  const result = outer?.result.ok ? outer.result : null;

  return (
    <div className="omega-field omega-outer">
      <label className="omega-tick">
        <input type="checkbox" checked={form.has_outer} onChange={(e) => change({ has_outer: e.target.checked, outer_sku: '', is_stacked: false })} />
        Add outer frame
      </label>
      {form.has_outer && !outer_part && (
        <>
          <label htmlFor="omega-outer">Outer frame part</label>
          <input id="omega-outer" className="omega-input" data-field="outer" autoComplete="off" placeholder="Part number or name" value={text}
            aria-invalid={has_error('outer')} onChange={(e) => set_text(e.target.value)} />
          <div className="omega-results" role="group" aria-label="Matching parts">
            {map(matches, (part) => (
              <button key={part.sku} type="button" onClick={() => { set_text(''); change({ outer_sku: part.sku }); }}>
                {part.image && <img src={part.image} alt="" />}
                <span>{part.sku} - {part.name}</span>
              </button>
            ))}
          </div>
          {query && !matches.length && <p className="omega-hint">No joinable moulding matches "{text}"</p>}
        </>
      )}
      {outer_part && (
        <>
          <div className="omega-picked">
            {outer_part.image && <img src={outer_part.image} alt="" />}
            <div>
              <div>{outer_part.sku} - {outer_part.name}</div>
              <div className="omega-hint">
                {outer ? `${outer.width}" × ${outer.height}", ${money(Math.round(outer_part.chop_rate * 100))} per ft` : 'Choose both sizes for the price'}
              </div>
            </div>
            <b>{result ? money(result.cart_total_cents) : ''}</b>
            <button type="button" aria-label="Remove outer frame" onClick={() => change({ outer_sku: '', is_stacked: false })}>×</button>
          </div>
          <label className="omega-tick">
            <input type="checkbox" checked={form.is_stacked} onChange={(e) => change({ is_stacked: e.target.checked })} />
            Join both frames together (Extra $10.00 charge)
          </label>
          {form.is_stacked && <p className="omega-hint">This $10.00 is not in the total shown, the same as in Omega&apos;s cart.</p>}
        </>
      )}
    </div>
  );
};

export default OuterFrame;
