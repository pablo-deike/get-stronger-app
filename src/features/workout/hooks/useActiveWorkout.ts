import { useLiveQuery } from 'dexie-react-hooks';
import { getActiveWorkout, previousSetsByExercise } from '@/db/workoutRepository';

/** `undefined` while loading, `null` when no workout is in progress. */
export function useActiveWorkout() {
  return useLiveQuery(async () => (await getActiveWorkout()) ?? null);
}

export function usePreviousSets(exerciseIds: readonly string[]) {
  const key = [...new Set(exerciseIds)].sort().join('|');
  return useLiveQuery(() => previousSetsByExercise(key ? key.split('|') : []), [key]);
}
