import { cleanSpaces } from '@/lib/text';
import { DEFAULT_REST_SECONDS } from './exerciseList';
import type { Workout } from './workout';

export type TemplateSet = {
  isWarmup: boolean;
  targetWeightKg?: number;
  targetReps?: number;
};

export type TemplateExercise = {
  exerciseId: string;
  restSeconds: number;
  sets: TemplateSet[];
};

export type Template = {
  id: string;
  name: string;
  exercises: TemplateExercise[];
  /** Derived from `exercises`, kept in sync on save; indexed for lookups. */
  exerciseIds: string[];
  createdAt: number;
  updatedAt: number;
};

/** What the editor works on; `id` is missing for a template not saved yet. */
export type TemplateDraft = {
  id?: string;
  name: string;
  exercises: TemplateExercise[];
};

export const TEMPLATE_NAME_MAX_LENGTH = 60;
export const DEFAULT_TEMPLATE_SETS = 3;

export function newTemplateExercise(
  exerciseId: string,
  restSeconds = DEFAULT_REST_SECONDS,
): TemplateExercise {
  return {
    exerciseId,
    restSeconds,
    sets: Array.from({ length: DEFAULT_TEMPLATE_SETS }, () => ({ isWarmup: false })),
  };
}

/** A new set copies the targets of the previous one, as working sets usually repeat. */
export function newTemplateSet(last: TemplateSet | undefined): TemplateSet {
  return {
    isWarmup: false,
    targetWeightKg: last?.isWarmup ? undefined : last?.targetWeightKg,
    targetReps: last?.isWarmup ? undefined : last?.targetReps,
  };
}

export type TemplateError = 'name_required' | 'name_too_long' | 'no_exercises' | 'empty_exercise';

export function validateTemplate(
  draft: TemplateDraft,
): { ok: true; value: TemplateDraft } | { ok: false; error: TemplateError } {
  const name = cleanSpaces(draft.name);
  if (name === '') return { ok: false, error: 'name_required' };
  if (name.length > TEMPLATE_NAME_MAX_LENGTH) return { ok: false, error: 'name_too_long' };
  if (draft.exercises.length === 0) return { ok: false, error: 'no_exercises' };
  if (draft.exercises.some((e) => e.sets.length === 0))
    return { ok: false, error: 'empty_exercise' };
  return { ok: true, value: { ...draft, name } };
}

/** Short form for lists: "3 × Squat, 4 × Bench Press". Counts working sets only. */
export function templateSummary(
  template: Pick<Template, 'exercises'>,
  nameOf: (exerciseId: string) => string,
): string {
  return template.exercises
    .map((e) => `${e.sets.filter((s) => !s.isWarmup).length} × ${nameOf(e.exerciseId)}`)
    .join(', ');
}

/**
 * The template a finished workout implies: its exercises, rest times, sets,
 * warm-up flags, and the weights/reps actually done as the new targets.
 */
export function templateExercisesFromWorkout(
  workout: Pick<Workout, 'exercises'>,
): TemplateExercise[] {
  return workout.exercises.map((e) => ({
    exerciseId: e.exerciseId,
    restSeconds: e.restSeconds,
    sets: e.sets.map((s) =>
      compact({ isWarmup: s.isWarmup, targetWeightKg: s.weightKg, targetReps: s.reps }),
    ),
  }));
}

/** True when finishing this workout should offer to update the template (WO-11). */
export function workoutDiffersFromTemplate(
  template: Pick<Template, 'exercises'>,
  workout: Pick<Workout, 'exercises'>,
): boolean {
  const normalized = (exercises: TemplateExercise[]) =>
    JSON.stringify(exercises.map((e) => ({ ...e, sets: e.sets.map(compact) })));
  return normalized(template.exercises) !== normalized(templateExercisesFromWorkout(workout));
}

/** Drops undefined targets so "no target" compares equal however it was stored. */
function compact(set: TemplateSet): TemplateSet {
  const out: TemplateSet = { isWarmup: set.isWarmup };
  if (set.targetWeightKg !== undefined) out.targetWeightKg = set.targetWeightKg;
  if (set.targetReps !== undefined) out.targetReps = set.targetReps;
  return out;
}
