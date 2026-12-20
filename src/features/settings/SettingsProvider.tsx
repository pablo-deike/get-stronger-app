import { useLiveQuery } from 'dexie-react-hooks';
import type { ReactNode } from 'react';
import { getSettings } from '@/db/settingsRepository';
import { SettingsContext } from './settingsContext';

/** Renders nothing until settings are loaded, so weights never show in the wrong unit. */
export function SettingsProvider({ children }: { children: ReactNode }) {
  const settings = useLiveQuery(getSettings);
  if (!settings) return null;
  return <SettingsContext value={settings}>{children}</SettingsContext>;
}
