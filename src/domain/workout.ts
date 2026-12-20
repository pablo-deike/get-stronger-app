import {
  DEFAULT_REST_SECONDS,
  exerciseIdsOf,
  indexWithinKind,
  keepExercises,
  updateSet,
  type SetKind,
} from './exerciseList';
import type { Template } from './template';

export type WorkoutSet = {
  kind: SetKind;
  /** For bodyweight exercises: added weight (may be empty). */
  weightKg?: number;
  reps?: number;
  completed: boolean;
  completedAt?: number;
};

export type WorkoutExercise = {
  exerciseId: string;
  restSeconds: number;
  sets: WorkoutSet[];
  supersetWithNext?: true;
};

export type WorkoutStatus = 'active' | 'finished';

export type Workout = {
  id: string;
  templateId?: string;
  name: string;
  status: WorkoutStatus;
  startedAt: number;
  finishedAt?: number;
  note?: string;
  exercises: WorkoutExercise[];
  /** Derived from `exercises`, kept in sync on save; indexed for lookups. */
  exerciseIds: string[];
};

export type SetValues = { weightKg?: number; reps?: number };

/** What was done last time for one exercise, split by kind so warm-ups match warm-ups. */
export type PreviousSets = Record<SetKind, SetValues[]>;

export const EMPTY_WORKOUT_NAME = 'Workout';

export function startWorkout(args: { id: string; now: number; template?: Template }): Workout {
  const { id, now, template } = args;
  const exercises: WorkoutExercise[] = (template?.exercises ?? []).map((e) => ({
    exerciseId: e.exerciseId,
    restSeconds: e.restSeconds,
    ...(e.supersetWithNext && { supersetWithNext: true }),
    sets: e.sets.map((s) => ({
      kind: s.kind,
      weightKg: s.targetWeightKg,
      reps: s.targetReps,
      completed: false,
    })),
  }));
  return {
    id,
    templateId: template?.id,
    name: template?.name ?? EMPTY_WORKOUT_NAME,
    status: 'active',
    startedAt: now,
    exercises,
    exerciseIds: exerciseIdsOf(exercises),
  };
}

export function newWorkoutExercise(
  exerciseId: string,
  restSeconds = DEFAULT_REST_SECONDS,
): WorkoutExercise {
  return { exerciseId, restSeconds, sets: [{ kind: 'working', completed: false }] };
}

/** A new set is a working set that repeats the last working set's values, not yet done. */
export function newWorkoutSet(lastWorking: WorkoutSet | undefined): WorkoutSet {
  if (!lastWorking) return { kind: 'working', completed: false };
  return {
    kind: 'working',
    weightKg: lastWorking.weightKg,
    reps: lastWorking.reps,
    completed: false,
  };
}

export function withExerciseIds(workout: Workout): Workout {
  return { ...workout, exerciseIds: exerciseIdsOf(workout.exercises) };
}

/** Completed sets of an exercise's last performance. */
export function previousSetsOf(entry: WorkoutExercise | undefined): PreviousSets {
  const done = (entry?.sets ?? []).filter((s) => s.completed);
  const values = (s: WorkoutSet): SetValues => ({ weightKg: s.weightKg, reps: s.reps });
  const of = (kind: SetKind) => done.filter((s) => s.kind === kind).map(values);
  return { warmup: of('warmup'), working: of('working'), drop: of('drop') };
}

/** The "previous" value for a set: same kind, same position within that kind (WO-5). */
export function previousFor(
  previous: PreviousSets | undefined,
  sets: readonly WorkoutSet[],
  setIndex: number,
): SetValues | undefined {
  const set = sets[setIndex];
  if (!previous || !set) return undefined;
  return previous[set.kind][indexWithinKind(sets, setIndex)];
}

export type CompleteSetError = 'missing_reps' | 'missing_weight';

/**
 * Toggles a set's completion. Completing fills empty fields from the previous
 * values (WO-6) and requires reps, plus a weight for weight × reps exercises.
 */
export function toggleSetCompleted(
  workout: Workout,
  exerciseIndex: number,
  setIndex: number,
  opts: { previous?: SetValues; requiresWeight: boolean; now: number },
): { ok: true; workout: Workout } | { ok: false; error: CompleteSetError } {
  const set = workout.exercises[exerciseIndex]?.sets[setIndex];
  if (!set) return { ok: true, workout };

  if (set.completed) {
    const exercises = updateSet(workout.exercises, exerciseIndex, setIndex, (s) => ({
      ...s,
      completed: false,
      completedAt: undefined,
    }));
    return { ok: true, workout: { ...workout, exercises } };
  }

  const weightKg = set.weightKg ?? opts.previous?.weightKg;
  const reps = set.reps ?? opts.previous?.reps;
  if (!reps) return { ok: false, error: 'missing_reps' };
  if (opts.requiresWeight && weightKg === undefined) return { ok: false, error: 'missing_weight' };

  const exercises = updateSet(workout.exercises, exerciseIndex, setIndex, (s) => ({
    ...s,
    weightKg,
    reps,
    completed: true,
    completedAt: opts.now,
  }));
  return { ok: true, workout: { ...workout, exercises } };
}

export function incompleteSetCount(workout: Pick<Workout, 'exercises'>): number {
  return workout.exercises.reduce((n, e) => n + e.sets.filter((s) => !s.completed).length, 0);
}

/** Drops unfinished sets (and exercises left empty) and closes the workout (WO-10). */
export function finishWorkout(
  workout: Workout,
  now: number,
): { ok: true; workout: Workout } | { ok: false; error: 'no_completed_sets' } {
  const exercises = keepExercises(
    workout.exercises.map((e) => ({ ...e, sets: e.sets.filter((s) => s.completed) })),
    (e) => e.sets.length > 0,
  );
  if (exercises.length === 0) return { ok: false, error: 'no_completed_sets' };
  return {
    ok: true,
    workout: withExerciseIds({ ...workout, exercises, status: 'finished', finishedAt: now }),
  };
}

export type WorkoutStats = {
  durationMs: number;
  /** Σ weight × reps over completed working and drop sets (added weight for bodyweight). */
  volumeKg: number;
  /** Completed working sets (drop sets continue a working set, so they don't add one). */
  workingSets: number;
  exercises: number;
};

export function workoutStats(workout: Workout, now = Date.now()): WorkoutStats {
  const done = workout.exercises.flatMap((e) =>
    e.sets.filter((s) => s.completed && s.kind !== 'warmup'),
  );
  return {
    durationMs: (workout.finishedAt ?? now) - workout.startedAt,
    volumeKg: done.reduce((sum, s) => sum + (s.weightKg ?? 0) * (s.reps ?? 0), 0),
    workingSets: done.filter((s) => s.kind === 'working').length,
    exercises: workout.exercises.filter((e) => e.sets.some((s) => s.completed)).length,
  };
}
