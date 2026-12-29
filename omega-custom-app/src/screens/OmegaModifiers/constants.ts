import type { Mode } from './omegaRules';

export const PRICE_ID = 'OMEGA-PRICE';
export const SHIP_ID = 'OMEGA-SHIP';
export const CUT_MODES: Mode[] = ['Chop', 'Join', 'Rail'];
export const ALL_MODES: Mode[] = ['Length', ...CUT_MODES];
export const MODE_KEY: Record<Mode, string> = { Length: 'LEN', Chop: 'CHOP', Join: 'JOIN', Rail: 'RAIL', Unit: '' };
export const OTHER = 'Other';
export const BOX = 'Box';
export const FULL_LENGTHS = 'Full lengths';

/** Modifiers an order type cannot work without. The instruction one is checked apart, as its id varies. */
export const REQUIRED_PARTS: Record<Mode, string[]> = {
  Length: ['LEN-BY', 'LEN-FT', 'LEN-BOX', 'LEN-INSTR-OTHER'],
  Chop: ['CHOP-W', 'CHOP-H'],
  Join: ['JOIN-W', 'JOIN-H'],
  Rail: ['RAIL-L'],
  Unit: [],
};
export const INSTRUCTION_ENDINGS = ['', '-EX', '-VN'];

/**
 * Attribute name to the UUID the host uses as its key.
 * TODO Phase 9: fill from the captured WizShop message. Never guess an id: an empty one blocks ordering.
 */
export const ATTRIBUTE_IDS: Record<string, string> = {
  'Omega Order Kind': '',
  'Omega Status Message': '',
  'Omega Rate Tiers': '',
  'Omega Frame Width': '',
  'Omega Min Feet': '',
  'Omega Box Feet': '',
  'Omega Chop Rate': '',
  'Omega US List Chop Rate': '',
  'Omega Units Per Box': '',
  'Omega Min Quantity': '',
  'Omega Order Multiple': '',
  'Omega Single Unit': '',
  'Stock - Georgia (US)': '',
  'Stock - New York (US)': '',
  'Stock - Los Angeles (US)': '',
  'Stock - Illinois (US)': '',
  'Stock - San Francisco (US)': '',
};

/**
 * Off in every build. The website does not send the customer's base warehouse, and stock is not live.
 * For local testing only: VITE_OMEGA_NOTICE=georgia npm run dev
 */
const is_notice_test = import.meta.env.DEV && import.meta.env.VITE_OMEGA_NOTICE === 'georgia';
export const STOCK_NOTICE_ENABLED: boolean = is_notice_test;
export const BASE_WAREHOUSE: number | null = is_notice_test ? 0 : null;

export const RESEND_DELAY_MS = 3000;
export const LOAD_ERROR_MESSAGE = 'Could not load. Please close and try again.';
export const CLOSE_MESSAGE = 'Close this window to pick another product';
export const LENGTH_EDIT_MESSAGE = 'Set the total feet here; quantity will be 1';
