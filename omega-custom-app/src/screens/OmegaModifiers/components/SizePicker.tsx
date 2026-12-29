import { clamp, compact, filter, has, keyBy, map, startsWith } from 'lodash';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { useOmega } from '../context';
import { FRACTIONS, parse_size_16 } from '../omegaRules';

type Props = { field: 'width' | 'height' | 'rail_length'; label: string; modifier_end: string };

const RANGE_TEXT = '4" to 120"';
const range_problem = (text: string) => {
  const size = parse_size_16(text);
  if (size === null) return '';
  return size < 64 ? '4" min' : size > 1920 ? '120" max' : '';
};

/** The buyer types a whole number, then picks it or one of its sixteenths. Only those 16 are ever listed. */
const SizePicker = ({ field, label, modifier_end }: Props) => {
  const { form, change, size_modifier, has_error } = useOmega();
  const value = form[field];
  const [text, set_text] = useState(value);
  const [is_open, set_is_open] = useState(false);
  const [is_left, set_is_left] = useState(false);
  const [active, set_active] = useState(0);
  const list_ref = useRef<HTMLUListElement>(null);
  const modifier = size_modifier(modifier_end);
  const options = useMemo(() => keyBy(modifier?.options, 'name'), [modifier]);

  const typed = text.trim().replace(/\s+/g, ' ');
  const whole = /^\d+/.exec(typed)?.[0] ?? '';
  const matches = is_open && whole
    ? filter(map(FRACTIONS, (f) => compact([whole, f]).join(' ')), (size) => has(options, [size]) && startsWith(size, typed))
    : [];
  const is_listed = matches.length > 0;

  // "1" may be the start of "16", so a small number is only an error once the buyer leaves the field.
  const out_of_range = value ? '' : range_problem(typed);
  const message = out_of_range && (is_left || typed.length > 1) ? out_of_range : is_left && typed && !value ? 'Choose a size from the list' : '';
  const is_wrong = !!message || (has_error(field) && !value);

  useEffect(() => {
    if (is_listed) list_ref.current?.children[active]?.scrollIntoView({ block: 'nearest' });
  }, [active, is_listed]);

  const pick = (size: string) => {
    set_text(size);
    set_is_open(false);
    change({ [field]: size });
  };
  const on_change = (next: string) => {
    set_text(next.replace(/[^\d /]/g, ''));
    set_is_open(true);
    set_is_left(false);
    set_active(0);
    change({ [field]: '' });
  };
  const on_blur = () => {
    set_is_open(false);
    set_is_left(true);
    if (!value && has(options, [typed])) pick(typed);
  };
  const on_key = (event: KeyboardEvent) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      if (is_listed) pick(matches[active]);
    } else if (event.key === 'Escape' && is_listed) {
      event.preventDefault();
      set_is_open(false);
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!is_listed) set_is_open(true);
      else set_active(clamp(active + (event.key === 'ArrowDown' ? 1 : -1), 0, matches.length - 1));
    }
  };

  const id = `omega-${field}`;
  return (
    <div className="omega-field">
      <label htmlFor={id}>{label}</label>
      <div className="omega-combo">
        <input id={id} className="omega-input" data-field={field} role="combobox" aria-autocomplete="list" aria-expanded={is_listed} aria-controls={`${id}-list`}
          aria-activedescendant={is_listed ? `${id}-${active}` : undefined} aria-describedby={`${id}-hint`} aria-invalid={is_wrong}
          autoComplete="off" inputMode="text" placeholder="Inches" value={text} onChange={(e) => on_change(e.target.value)} onBlur={on_blur} onKeyDown={on_key} />
        <ul id={`${id}-list`} role="listbox" aria-label={`${label} sizes`} ref={list_ref} hidden={!is_listed}>
          {map(matches, (size, i) => (
            <li key={size} id={`${id}-${i}`} role="option" aria-selected={i === active} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(size)}>
              {size}&quot;
            </li>
          ))}
        </ul>
      </div>
      <p className={`omega-hint ${is_wrong ? 'is-error' : ''}`} id={`${id}-hint`} aria-live="polite">{message || RANGE_TEXT}</p>
    </div>
  );
};

export default SizePicker;
