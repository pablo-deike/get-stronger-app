import { useLiveQuery } from 'dexie-react-hooks';
import { getValue } from '@/db/keyValue';

/** The running rest timer, `null` if none, `undefined` while loading. */
export function useRestTimer() {
  return useLiveQuery(async () => (await getValue('restTimer')) ?? null);
}
