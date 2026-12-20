import { createContext, useContext } from 'react';
import { DEFAULT_SETTINGS, type Settings } from '@/domain/settings';

export const SettingsContext = createContext<Settings>(DEFAULT_SETTINGS);

export function useSettings(): Settings {
  return useContext(SettingsContext);
}

export function useWeightUnit() {
  return useSettings().unit;
}
