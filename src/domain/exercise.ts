import { cleanSpaces, foldText } from '@/lib/text';

export const BODY_PARTS = {
  chest: 'Chest',
  back: 'Back',
  shoulders: 'Shoulders',
  biceps: 'Biceps',
  triceps: 'Triceps',
  legs: 'Legs',
  glutes: 'Glutes',
  core: 'Core',
  full_body: 'Full body',
  other: 'Other',
} as const;

export const EQUIPMENT = {
  barbell: 'Barbell',
  dumbbell: 'Dumbbell',
  machine: 'Machine',
  cable: 'Cable',
  bodyweight: 'Bodyweight',
  kettlebell: 'Kettlebell',
  other: 'Other',
} as const;

export const TRACKING_TYPES = {
  weight_reps: 'Weight × reps',
  bodyweight: 'Bodyweight reps (+ optional added weight)',
} as const;

export type BodyPart = keyof typeof BODY_PARTS;
export type Equipment = keyof typeof EQUIPMENT;
export type TrackingType = keyof typeof TRACKING_TYPES;

export type Exercise = {
  id: string;
  name: string;
  bodyPart: BodyPart;
  equipment: Equipment;
  trackingType: TrackingType;
  isCustom: boolean;
  archived: boolean;
  createdAt: number;
};

export type ExerciseInput = Pick<Exercise, 'name' | 'bodyPart' | 'equipment' | 'trackingType'>;

export const EXERCISE_NAME_MAX_LENGTH = 60;

export type ExerciseInputError = 'name_required' | 'name_too_long';

/** Returns the cleaned input, or the first validation error. */
export function validateExerciseInput(
  input: ExerciseInput,
): { ok: true; value: ExerciseInput } | { ok: false; error: ExerciseInputError } {
  const name = cleanSpaces(input.name);
  if (name === '') return { ok: false, error: 'name_required' };
  if (name.length > EXERCISE_NAME_MAX_LENGTH) return { ok: false, error: 'name_too_long' };
  return { ok: true, value: { ...input, name } };
}

/** Case- and accent-insensitive key used to detect duplicate names. */
export function exerciseNameKey(name: string): string {
  return foldText(cleanSpaces(name));
}

/** Bodyweight equipment almost always means bodyweight tracking. */
export function defaultTrackingType(equipment: Equipment): TrackingType {
  return equipment === 'bodyweight' ? 'bodyweight' : 'weight_reps';
}

export type ExerciseFilter = {
  query?: string;
  bodyPart?: BodyPart | null;
  includeArchived?: boolean;
};

/**
 * Filters and sorts exercises alphabetically. Every word of the query must
 * appear in the name or equipment, in any order ("press bench" finds
 * "Barbell Bench Press").
 */
export function filterExercises(exercises: readonly Exercise[], filter: ExerciseFilter = {}) {
  const words = foldText(filter.query ?? '')
    .split(/\s+/)
    .filter(Boolean);
  return exercises
    .filter((e) => filter.includeArchived || !e.archived)
    .filter((e) => !filter.bodyPart || e.bodyPart === filter.bodyPart)
    .filter((e) => {
      const haystack = foldText(`${e.name} ${EQUIPMENT[e.equipment]}`);
      return words.every((w) => haystack.includes(w));
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}
