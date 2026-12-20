import { useLiveQuery } from 'dexie-react-hooks';
import { getExercise, isExerciseInUse, listExercises } from '@/db/exerciseRepository';

/** All exercises (archived included); `undefined` while loading. */
export function useExercises() {
  return useLiveQuery(listExercises);
}

/** `undefined` while loading, `null` if it doesn't exist. */
export function useExercise(id: string | undefined) {
  return useLiveQuery(async () => (id ? ((await getExercise(id)) ?? null) : null), [id]);
}

export function useExerciseInUse(id: string | undefined) {
  return useLiveQuery(async () => (id ? isExerciseInUse(id) : false), [id]);
}
