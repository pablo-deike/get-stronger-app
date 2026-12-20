import { useLiveQuery } from 'dexie-react-hooks';
import { listFinishedWorkouts } from '@/db/workoutRepository';

export function useFinishedWorkouts() {
  return useLiveQuery(listFinishedWorkouts);
}
