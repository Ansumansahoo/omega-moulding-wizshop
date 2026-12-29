import { createContext, useContext } from 'react';
import type { useOmegaModifiers } from './useOmegaModifiers';

export type OmegaContextValue = ReturnType<typeof useOmegaModifiers>;
export const OmegaContext = createContext<OmegaContextValue | null>(null);

export const useOmega = () => {
  const value = useContext(OmegaContext);
  if (!value) throw new Error('useOmega needs OmegaContext');
  return value;
};
