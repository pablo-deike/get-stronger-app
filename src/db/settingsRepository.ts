import { withDefaults, type Settings } from '@/domain/settings';
import { db } from './database';
import { getValue } from './keyValue';

export async function getSettings(): Promise<Settings> {
  return withDefaults(await getValue('settings'));
}

/** Merges the change into the stored settings, atomically. */
export async function updateSettings(change: Partial<Settings>): Promise<Settings> {
  return db.transaction('rw', db.kv, async () => {
    const next = { ...(await getSettings()), ...change };
    await db.kv.put({ key: 'settings', value: next });
    return next;
  });
}
