import type { ExerciseError } from '@/db/exerciseRepository';

export const exerciseErrorMessages: Record<ExerciseError['code'], string> = {
  name_required: 'Give the exercise a name.',
  name_too_long: 'Keep the name under 60 characters.',
  duplicate_name: 'An exercise with this name already exists.',
  not_found: 'This exercise no longer exists.',
};
