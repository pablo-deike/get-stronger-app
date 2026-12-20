import { useLiveQuery } from 'dexie-react-hooks';
import { getWorkout } from '@/db/workoutRepository';

/** `undefined` while loading, `null` if it doesn't exist. */
export function useWorkout(id: string | undefined) {
  return useLiveQuery(async () => (id ? ((await getWorkout(id)) ?? null) : null), [id]);
}
