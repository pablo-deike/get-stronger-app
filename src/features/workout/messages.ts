import { WorkoutError } from '@/db/workoutRepository';

const messages: Record<WorkoutError['code'], string> = {
  already_active: 'A workout is already in progress.',
  no_active: 'There is no workout in progress.',
  no_completed_sets: 'Complete at least one set, or cancel the workout.',
  template_not_found: 'This template no longer exists.',
  not_found: 'This workout no longer exists.',
  missing_reps: 'Enter the reps first.',
  missing_weight: 'Enter the weight first.',
};

export function workoutErrorMessage(e: unknown): string {
  if (e instanceof WorkoutError) return messages[e.code];
  console.error(e);
  return 'Something went wrong. Please try again.';
}
