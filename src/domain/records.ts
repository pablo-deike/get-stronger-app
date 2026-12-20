import type { Workout, WorkoutSet } from './workout';

/** A completed working set, with where it came from. */
export type LoggedSet = { weightKg?: number; reps: number; workoutId: string; date: number };

export type ExerciseRecords = {
  heaviest?: LoggedSet;
  bestE1rm?: LoggedSet & { e1rmKg: number };
  mostReps?: LoggedSet;
  /** Best reps achieved at each weight, heaviest first (HI-6). */
  repsByWeight: { weightKg: number; reps: number; date: number }[];
};

export type RecordKind = 'heaviest' | 'e1rm' | 'reps';

export type ExerciseSession = {
  workoutId: string;
  workoutName: string;
  date: number;
  sets: WorkoutSet[];
};

/** Epley estimate; a single rep is the 1RM itself. */
export function estimatedOneRepMax(weightKg: number, reps: number): number {
  if (reps <= 0) return 0;
  if (reps === 1) return weightKg;
  return weightKg * (1 + reps / 30);
}

/** Completed working sets of an exercise; warm-ups never count (PRD warm-up rule). */
export function loggedSets(workouts: readonly Workout[], exerciseId: string): LoggedSet[] {
  return workouts.flatMap((w) =>
    w.exercises
      .filter((e) => e.exerciseId === exerciseId)
      .flatMap((e) => e.sets)
      .filter((s) => s.completed && s.kind === 'working' && s.reps !== undefined && s.reps > 0)
      .map((s) => ({
        weightKg: s.weightKg,
        reps: s.reps ?? 0,
        workoutId: w.id,
        date: w.startedAt,
      })),
  );
}

export function recordsFromSets(sets: readonly LoggedSet[]): ExerciseRecords {
  const records: ExerciseRecords = { repsByWeight: [] };
  const byWeight = new Map<number, { reps: number; date: number }>();
  for (const s of sets) {
    if (!records.mostReps || s.reps > records.mostReps.reps) records.mostReps = s;
    if (s.weightKg === undefined) continue;
    if (!records.heaviest || s.weightKg > (records.heaviest.weightKg ?? 0)) records.heaviest = s;
    const e1rmKg = estimatedOneRepMax(s.weightKg, s.reps);
    if (!records.bestE1rm || e1rmKg > records.bestE1rm.e1rmKg) records.bestE1rm = { ...s, e1rmKg };
    const best = byWeight.get(s.weightKg);
    if (!best || s.reps > best.reps) byWeight.set(s.weightKg, { reps: s.reps, date: s.date });
  }
  records.repsByWeight = [...byWeight]
    .map(([weightKg, v]) => ({ weightKg, ...v }))
    .sort((a, b) => b.weightKg - a.weightKg);
  return records;
}

export function exerciseRecords(workouts: readonly Workout[], exerciseId: string) {
  return recordsFromSets(loggedSets(workouts, exerciseId));
}

/**
 * Records a workout beat compared with everything before it. An exercise
 * done for the first time sets no "new record": there is nothing to beat.
 */
export function newRecords(
  workout: Workout,
  earlier: readonly Workout[],
): Map<string, RecordKind[]> {
  const before = earlier.filter((w) => w.id !== workout.id && w.startedAt < workout.startedAt);
  const result = new Map<string, RecordKind[]>();
  for (const exerciseId of workout.exerciseIds) {
    const old = exerciseRecords(before, exerciseId);
    if (!old.mostReps) continue;
    const now = exerciseRecords([workout], exerciseId);
    const kinds: RecordKind[] = [];
    if ((now.heaviest?.weightKg ?? 0) > (old.heaviest?.weightKg ?? Infinity))
      kinds.push('heaviest');
    if ((now.bestE1rm?.e1rmKg ?? 0) > (old.bestE1rm?.e1rmKg ?? Infinity)) kinds.push('e1rm');
    if ((now.mostReps?.reps ?? 0) > old.mostReps.reps) kinds.push('reps');
    if (kinds.length) result.set(exerciseId, kinds);
  }
  return result;
}

/** Every finished session containing the exercise, newest first (HI-5). */
export function exerciseSessions(
  workouts: readonly Workout[],
  exerciseId: string,
): ExerciseSession[] {
  return workouts
    .filter((w) => w.status === 'finished' && w.exerciseIds.includes(exerciseId))
    .sort((a, b) => b.startedAt - a.startedAt)
    .map((w) => ({
      workoutId: w.id,
      workoutName: w.name,
      date: w.startedAt,
      sets: w.exercises.filter((e) => e.exerciseId === exerciseId).flatMap((e) => e.sets),
    }));
}
