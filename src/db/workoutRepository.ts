import { keepExercises } from '@/domain/exerciseList';
import {
  finishWorkout,
  previousSetsOf,
  startWorkout as buildWorkout,
  withExerciseIds,
  type PreviousSets,
  type Workout,
} from '@/domain/workout';
import { newId } from '@/lib/id';
import { db } from './database';

export type WorkoutErrorCode =
  | 'already_active'
  | 'no_active'
  | 'no_completed_sets'
  | 'template_not_found'
  | 'not_found'
  | 'missing_reps'
  | 'missing_weight';

export class WorkoutError extends Error {
  readonly code: WorkoutErrorCode;
  constructor(code: WorkoutErrorCode) {
    super(code);
    this.name = 'WorkoutError';
    this.code = code;
  }
}

export function getActiveWorkout(): Promise<Workout | undefined> {
  return db.workouts.where('status').equals('active').first();
}

export function getWorkout(id: string): Promise<Workout | undefined> {
  return db.workouts.get(id);
}

/** Starts a workout, empty or from a template. Only one may be active (WO-2). */
export async function startWorkout(templateId?: string): Promise<Workout> {
  return db.transaction('rw', db.workouts, db.templates, async () => {
    if (await getActiveWorkout()) throw new WorkoutError('already_active');
    const template = templateId ? await db.templates.get(templateId) : undefined;
    if (templateId && !template) throw new WorkoutError('template_not_found');
    const workout = buildWorkout({ id: newId(), now: Date.now(), template });
    await db.workouts.add(workout);
    return workout;
  });
}

/**
 * Applies a change to the active workout and persists it immediately, so
 * nothing logged is ever only in memory (WO-3). `change` may throw to abort.
 */
export async function updateActiveWorkout(change: (w: Workout) => Workout): Promise<Workout> {
  return db.transaction('rw', db.workouts, async () => {
    const active = await getActiveWorkout();
    if (!active) throw new WorkoutError('no_active');
    const next = withExerciseIds(change(active));
    await db.workouts.put(next);
    return next;
  });
}

/** Discards the active workout; nothing is saved (WO-12). */
export async function cancelActiveWorkout(): Promise<void> {
  await db.transaction('rw', db.workouts, async () => {
    const active = await getActiveWorkout();
    if (active) await db.workouts.delete(active.id);
  });
}

export async function finishActiveWorkout(): Promise<Workout> {
  return db.transaction('rw', db.workouts, async () => {
    const active = await getActiveWorkout();
    if (!active) throw new WorkoutError('no_active');
    const result = finishWorkout(active, Date.now());
    if (!result.ok) throw new WorkoutError(result.error);
    await db.workouts.put(result.workout);
    return result.workout;
  });
}

/** For each exercise, what was done the last time it appeared in a finished workout. */
export async function previousSetsByExercise(
  exerciseIds: readonly string[],
): Promise<Map<string, PreviousSets>> {
  const result = new Map<string, PreviousSets>();
  await Promise.all(
    [...new Set(exerciseIds)].map(async (exerciseId) => {
      const workouts = await db.workouts.where('exerciseIds').equals(exerciseId).toArray();
      const last = workouts
        .filter((w) => w.status === 'finished')
        .sort((a, b) => b.startedAt - a.startedAt)[0];
      if (!last) return;
      result.set(
        exerciseId,
        previousSetsOf(last.exercises.find((e) => e.exerciseId === exerciseId)),
      );
    }),
  );
  return result;
}

/** Finished workouts, newest first (HI-1). */
export async function listFinishedWorkouts(): Promise<Workout[]> {
  const all = await db.workouts.orderBy('startedAt').reverse().toArray();
  return all.filter((w) => w.status === 'finished');
}

/** Finished workouts that include the exercise, newest first (HI-5). */
export async function finishedWorkoutsWith(exerciseId: string): Promise<Workout[]> {
  const all = await db.workouts.where('exerciseIds').equals(exerciseId).toArray();
  return all.filter((w) => w.status === 'finished').sort((a, b) => b.startedAt - a.startedAt);
}

export async function deleteFinishedWorkout(id: string): Promise<void> {
  await db.transaction('rw', db.workouts, async () => {
    const workout = await db.workouts.get(id);
    if (workout?.status === 'finished') await db.workouts.delete(id);
  });
}

/**
 * Saves corrections to a past workout (HI-4). Every set of a finished workout
 * counts as done; exercises left without sets are dropped.
 */
export async function saveFinishedWorkout(workout: Workout): Promise<Workout> {
  const exercises = keepExercises(
    workout.exercises.map((e) => ({
      ...e,
      sets: e.sets.map((s) => ({
        ...s,
        completed: true,
        completedAt: s.completedAt ?? workout.finishedAt,
      })),
    })),
    (e) => e.sets.length > 0,
  );
  if (exercises.length === 0) throw new WorkoutError('no_completed_sets');
  return db.transaction('rw', db.workouts, async () => {
    const stored = await db.workouts.get(workout.id);
    if (stored?.status !== 'finished') throw new WorkoutError('not_found');
    const next = withExerciseIds({ ...stored, note: workout.note, exercises });
    await db.workouts.put(next);
    return next;
  });
}
