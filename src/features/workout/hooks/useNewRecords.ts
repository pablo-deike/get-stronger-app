import { useLiveQuery } from 'dexie-react-hooks';
import { listFinishedWorkouts } from '@/db/workoutRepository';
import { newRecords } from '@/domain/records';
import type { Workout } from '@/domain/workout';

/** Records this workout set compared with earlier ones, by exercise id. */
export function useNewRecords(workout: Workout | null | undefined) {
  return useLiveQuery(
    async () => (workout ? newRecords(workout, await listFinishedWorkouts()) : undefined),
    [workout],
  );
}
