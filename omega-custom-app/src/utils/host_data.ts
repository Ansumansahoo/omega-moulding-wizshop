import { isArray, isEmpty, isPlainObject } from 'lodash';
import { useEffect, useState, useSyncExternalStore } from 'react';

export type HostData = { products: Record<string, unknown>; modifiers: unknown[] } & Record<string, unknown>;

const LOAD_TIMEOUT_MS = 10000;

/** Returns the host's data from an object or a JSON string, or null for any other message. */
export const parse_host_data = (raw: unknown): HostData | null => {
  let value = raw;
  if (typeof raw === 'string') {
    try {
      value = JSON.parse(raw);
    } catch {
      return null;
    }
  }
  if (!isPlainObject(value)) return null;
  const { products, modifiers } = value as Record<string, unknown>;
  // WizShop sends an empty product when its details have not loaded yet. That is not usable data.
  return isPlainObject(products) && !isEmpty(products) && isArray(modifiers) ? (value as HostData) : null;
};

let current: HostData | null = null;
const subscribers = new Set<() => void>();

const on_message = (event: MessageEvent) => {
  if (current || event.source !== window.parent) return; // the first valid message wins
  current = parse_host_data(event.data);
  if (current) subscribers.forEach((notify) => notify());
};

// Starts when this file loads, not inside a React effect: WizShop sends its message only once,
// at the iframe load event, and an effect could start listening too late.
if (typeof window !== 'undefined') {
  current = parse_host_data((window as Window & { INITIAL_DATA?: unknown }).INITIAL_DATA);
  window.addEventListener('message', on_message);
}

const subscribe = (notify: () => void) => {
  subscribers.add(notify);
  return () => void subscribers.delete(notify);
};

export const useHostData = () => {
  const data = useSyncExternalStore(subscribe, () => current);
  const [has_timed_out, set_has_timed_out] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => set_has_timed_out(true), LOAD_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, []);
  return { data, has_timed_out };
};
