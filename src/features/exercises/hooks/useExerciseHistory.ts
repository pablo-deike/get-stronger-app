import { useLiveQuery } from 'dexie-react-hooks';
import { useMemo } from 'react';
import { finishedWorkoutsWith } from '@/db/workoutRepository';
import { exerciseRecords, exerciseSessions } from '@/domain/records';

/** Sessions (newest first) and records for one exercise; `undefined` while loading. */
export function useExerciseHistory(exerciseId: string | undefined) {
  const workouts = useLiveQuery(
    async () => (exerciseId ? finishedWorkoutsWith(exerciseId) : []),
    [exerciseId],
  );
  return useMemo(() => {
    if (!workouts || !exerciseId) return undefined;
    return {
      sessions: exerciseSessions(workouts, exerciseId),
      records: exerciseRecords(workouts, exerciseId),
    };
  }, [workouts, exerciseId]);
}
