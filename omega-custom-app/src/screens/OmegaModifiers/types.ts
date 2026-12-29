import type { Mode } from './omegaRules';

export type ModifierOption = { id: string; name: string; display_name?: string; suffix?: string; is_default?: boolean };

export type PricingLogic = { type: string; percentage: number | null };

export type Modifier = {
  id: string;
  unique_id: string;
  name: string;
  type?: string;
  display_type?: string;
  pricing_logic?: PricingLogic;
  parent_modifier_id?: string | null;
  parent_modifier_values?: string[];
  options?: ModifierOption[];
};

export type SelectedModifier = {
  modifier_id: string;
  name: string;
  quantity: number;
  price: number;
  suffix: string;
  custom_attributes: Record<string, unknown>;
  meta: {
    value: string;
    unique_id: string;
    type: string;
    display_type: string;
    pricing_logic: PricingLogic;
    parent_modifier_id: string | null;
    parent_modifier_values: string[];
  };
  modifier_values: { id: string; value: string; quantity: number; price: number; suffix: string }[];
};

type AppliedValue = { id?: string; value?: unknown };
export type AppliedModifier = { modifier_id?: string; id?: string; modifier_values?: AppliedValue[]; values?: AppliedValue[] };

export type OmegaData = {
  products: {
    name: string;
    sku_id: string;
    media: ({ url?: string } | string)[];
    custom_attributes: Record<string, unknown>;
    pricing: { price?: unknown };
  };
  modifiers: Modifier[];
  applied_modifiers: AppliedModifier[];
  cart_item_id?: string;
  quantity: number;
  is_web: boolean;
};

/** What the buyer has filled in. Numbers stay as typed text. `unit` is the chosen option of a unit root. */
export type Form = {
  mode: Mode | '';
  feet: string;
  boxes: string;
  width: string;
  height: string;
  rail_length: string;
  instructions: string;
  note: string;
  has_thumbnail: boolean;
  unit: string;
  quantity: string;
};

export type Field = 'mode' | 'feet' | 'boxes' | 'width' | 'height' | 'rail_length' | 'instructions' | 'note' | 'quantity';
export type Problem = { field: Field; message: string };
