import { useMemo } from 'react';
import type { Exercise } from '@/domain/exercise';
import { useExercises } from './useExercises';

/** Exercises by id (archived included, so old templates and history still resolve). */
export function useExerciseLookup(): Map<string, Exercise> | undefined {
  const exercises = useExercises();
  return useMemo(
    () => (exercises ? new Map(exercises.map((e) => [e.id, e])) : undefined),
    [exercises],
  );
}
