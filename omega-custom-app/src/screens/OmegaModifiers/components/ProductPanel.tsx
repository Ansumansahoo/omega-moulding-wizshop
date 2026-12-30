import { filter, first, isString, map } from 'lodash';
import { useState } from 'react';
import { OTHER } from '../constants';
import { useOmega } from '../context';
import RateTable from './RateTable';

const ProductPanel = () => {
  const { products, form, catalog, is_mobile_view, unit_label, outer, outer_part } = useOmega();
  const [is_broken, set_is_broken] = useState(false);
  const media = first(products.media);
  const url = isString(media) ? media : media?.url;
  const inches = (size: string) => size && `${size}"`;
  const rows: [string, string][] =
    form.mode === 'Unit'
      ? [['Order by', catalog.root ? unit_label(form.unit) : ''], ['Quantity', form.quantity]]
      : [
          ['Order as', form.mode], ['Feet', form.feet], ['Boxes', form.boxes],
          ['Width', inches(form.width)], ['Height', inches(form.height)], ['Length', inches(form.rail_length)],
          ['Instructions', form.instructions === OTHER ? form.note || OTHER : form.instructions],
          ['Thumbnail', form.has_thumbnail ? 'Yes' : ''],
          ['Outer frame', outer_part ? `${outer_part.sku}${outer ? `, ${outer.width}" × ${outer.height}"` : ''}` : ''],
          ['Joined together', outer_part && form.is_stacked ? 'Yes' : ''],
          ['Notes', form.extra_note],
          ['Quantity', form.mode && form.mode !== 'Length' ? form.quantity : ''],
        ];
  const shown = filter(rows, (row) => !!row[1]);
  return (
    <div className="omega-side">
      <div className="omega-photo">
        {url && !is_broken ? <img src={url} alt="" onError={() => set_is_broken(true)} /> : <span>No photo supplied</span>}
      </div>
      <div>
        <p className="omega-name">{products.name}</p>
        <p className="omega-hint">Part {products.sku_id}</p>
        <RateTable />
      </div>
      {!is_mobile_view && (
        <div>
          <h3>Customizations applied</h3>
          <table>
            <tbody>
              {map(shown, ([label, value]) => <tr key={label}><td className="omega-dim">{label}</td><td>{value}</td></tr>)}
              {!shown.length && <tr><td className="omega-dim">Nothing chosen yet</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ProductPanel;
