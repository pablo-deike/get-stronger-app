import { describe, expect, it } from 'vitest';
import type { Template } from './template';
import {
  finishWorkout,
  incompleteSetCount,
  newWorkoutExercise,
  newWorkoutSet,
  previousFor,
  previousSetsOf,
  startWorkout,
  toggleSetCompleted,
  workoutStats,
  type Workout,
  type WorkoutSet,
} from './workout';

const template: Template = {
  id: 't1',
  name: 'Push A',
  exercises: [
    {
      exerciseId: 'bench',
      restSeconds: 90,
      sets: [
        { kind: 'warmup', targetWeightKg: 40, targetReps: 10 },
        { kind: 'working', targetWeightKg: 80, targetReps: 8 },
        { kind: 'working' },
      ],
    },
  ],
  exerciseIds: ['bench'],
  createdAt: 0,
  updatedAt: 0,
};

const set = (over: Partial<WorkoutSet> = {}): WorkoutSet => ({
  kind: 'working',
  completed: false,
  ...over,
});

const workoutWith = (sets: WorkoutSet[]): Workout => ({
  ...startWorkout({ id: 'w', now: 1000 }),
  exercises: [{ exerciseId: 'bench', restSeconds: 90, sets }],
  exerciseIds: ['bench'],
});

describe('startWorkout', () => {
  it('copies the template with targets pre-filled and nothing completed', () => {
    const w = startWorkout({ id: 'w1', now: 5000, template });
    expect(w).toMatchObject({ id: 'w1', templateId: 't1', name: 'Push A', status: 'active' });
    expect(w.startedAt).toBe(5000);
    expect(w.exerciseIds).toEqual(['bench']);
    expect(w.exercises[0]?.restSeconds).toBe(90);
    expect(w.exercises[0]?.sets).toEqual([
      { kind: 'warmup', weightKg: 40, reps: 10, completed: false },
      { kind: 'working', weightKg: 80, reps: 8, completed: false },
      { kind: 'working', weightKg: undefined, reps: undefined, completed: false },
    ]);
  });

  it('starts an empty workout', () => {
    const w = startWorkout({ id: 'w2', now: 0 });
    expect(w).toMatchObject({ name: 'Workout', exercises: [], exerciseIds: [] });
    expect(w.templateId).toBeUndefined();
  });
});

describe('new exercises and sets', () => {
  it('adds an exercise with one empty set', () => {
    expect(newWorkoutExercise('row', 60)).toEqual({
      exerciseId: 'row',
      restSeconds: 60,
      sets: [{ kind: 'working', completed: false }],
    });
  });

  it('repeats the last working set, uncompleted', () => {
    expect(newWorkoutSet(set({ weightKg: 80, reps: 8, completed: true, completedAt: 9 }))).toEqual(
      set({ weightKg: 80, reps: 8 }),
    );
    expect(newWorkoutSet(undefined)).toEqual(set());
  });
});

describe('previous values', () => {
  const last = {
    exerciseId: 'bench',
    restSeconds: 90,
    sets: [
      set({ kind: 'warmup', weightKg: 40, reps: 10, completed: true }),
      set({ weightKg: 80, reps: 8, completed: true }),
      set({ weightKg: 85, reps: 6, completed: true }),
      set({ weightKg: 90, reps: 1, completed: false }),
    ],
  };

  it('keeps only completed sets, split by kind', () => {
    expect(previousSetsOf(last)).toEqual({
      warmup: [{ weightKg: 40, reps: 10 }],
      working: [
        { weightKg: 80, reps: 8 },
        { weightKg: 85, reps: 6 },
      ],
      drop: [],
    });
    expect(previousSetsOf(undefined)).toEqual({ warmup: [], working: [], drop: [] });
  });

  it('matches by position within the same kind', () => {
    const prev = previousSetsOf(last);
    const now = [set(), set({ kind: 'warmup' }), set(), set()];
    expect(now.map((_, i) => previousFor(prev, now, i))).toEqual([
      { weightKg: 80, reps: 8 },
      { weightKg: 40, reps: 10 },
      { weightKg: 85, reps: 6 },
      undefined,
    ]);
    expect(previousFor(undefined, now, 0)).toBeUndefined();
  });
});

describe('toggleSetCompleted', () => {
  const opts = { requiresWeight: true, now: 7000 };

  it('completes a filled set', () => {
    const r = toggleSetCompleted(workoutWith([set({ weightKg: 80, reps: 8 })]), 0, 0, opts);
    expect(r.ok && r.workout.exercises[0]?.sets[0]).toEqual(
      set({ weightKg: 80, reps: 8, completed: true, completedAt: 7000 }),
    );
  });

  it('fills empty fields from previous (WO-6) but keeps typed ones', () => {
    const r = toggleSetCompleted(workoutWith([set({ reps: 10 })]), 0, 0, {
      ...opts,
      previous: { weightKg: 80, reps: 8 },
    });
    expect(r.ok && r.workout.exercises[0]?.sets[0]).toMatchObject({ weightKg: 80, reps: 10 });
  });

  it('requires reps, and weight unless bodyweight', () => {
    expect(toggleSetCompleted(workoutWith([set({ weightKg: 80 })]), 0, 0, opts)).toEqual({
      ok: false,
      error: 'missing_reps',
    });
    expect(toggleSetCompleted(workoutWith([set({ weightKg: 80, reps: 0 })]), 0, 0, opts)).toEqual({
      ok: false,
      error: 'missing_reps',
    });
    expect(toggleSetCompleted(workoutWith([set({ reps: 8 })]), 0, 0, opts)).toEqual({
      ok: false,
      error: 'missing_weight',
    });
    const bw = toggleSetCompleted(workoutWith([set({ reps: 12 })]), 0, 0, {
      ...opts,
      requiresWeight: false,
    });
    expect(bw.ok && bw.workout.exercises[0]?.sets[0]?.completed).toBe(true);
  });

  it('accepts 0 kg (e.g. an empty machine)', () => {
    const r = toggleSetCompleted(workoutWith([set({ weightKg: 0, reps: 8 })]), 0, 0, opts);
    expect(r.ok).toBe(true);
  });

  it('un-completes a completed set, keeping its values', () => {
    const w = workoutWith([set({ weightKg: 80, reps: 8, completed: true, completedAt: 1 })]);
    const r = toggleSetCompleted(w, 0, 0, opts);
    expect(r.ok && r.workout.exercises[0]?.sets[0]).toEqual(
      set({ weightKg: 80, reps: 8, completed: false, completedAt: undefined }),
    );
  });

  it('ignores unknown indexes', () => {
    const w = workoutWith([set()]);
    expect(toggleSetCompleted(w, 3, 0, opts)).toEqual({ ok: true, workout: w });
  });
});

describe('finishing', () => {
  const w: Workout = {
    ...startWorkout({ id: 'w', now: 1000 }),
    exercises: [
      {
        exerciseId: 'bench',
        restSeconds: 90,
        sets: [
          set({ kind: 'warmup', weightKg: 40, reps: 10, completed: true }),
          set({ weightKg: 80, reps: 8, completed: true }),
          set({ weightKg: 80, reps: 8 }),
        ],
      },
      { exerciseId: 'dip', restSeconds: 60, sets: [set({ reps: 10 })] },
    ],
    exerciseIds: ['bench', 'dip'],
  };

  it('counts incomplete sets', () => {
    expect(incompleteSetCount(w)).toBe(2);
  });

  it('drops incomplete sets and empty exercises', () => {
    const r = finishWorkout(w, 99_000);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.workout).toMatchObject({
      status: 'finished',
      finishedAt: 99_000,
      exerciseIds: ['bench'],
    });
    expect(r.workout.exercises).toHaveLength(1);
    expect(r.workout.exercises[0]?.sets).toHaveLength(2);
  });

  it('refuses to finish with nothing completed', () => {
    expect(finishWorkout(workoutWith([set({ reps: 5 })]), 1)).toEqual({
      ok: false,
      error: 'no_completed_sets',
    });
  });

  it('computes stats over completed working sets', () => {
    const r = finishWorkout(w, 1000 + 45 * 60_000);
    if (!r.ok) throw new Error('expected finish');
    expect(workoutStats(r.workout)).toEqual({
      durationMs: 45 * 60_000,
      volumeKg: 640,
      workingSets: 1,
      exercises: 1,
    });
    expect(workoutStats(w, 61_000).durationMs).toBe(60_000);
  });
});

describe('drop sets', () => {
  const done = (kind: WorkoutSet['kind'], weightKg: number, reps: number) =>
    set({ kind, weightKg, reps, completed: true });

  it('add volume but not a working set', () => {
    const w = workoutWith([done('warmup', 40, 10), done('working', 100, 5), done('drop', 70, 8)]);
    expect(workoutStats(w)).toMatchObject({ volumeKg: 500 + 560, workingSets: 1 });
  });

  it('match last time drop sets by position, without shifting working sets', () => {
    const prev = previousSetsOf({
      exerciseId: 'bench',
      restSeconds: 90,
      sets: [done('working', 100, 5), done('drop', 70, 8), done('working', 95, 5)],
    });
    const now = [set(), set({ kind: 'drop' }), set()];
    expect(now.map((_, i) => previousFor(prev, now, i))).toEqual([
      { weightKg: 100, reps: 5 },
      { weightKg: 70, reps: 8 },
      { weightKg: 95, reps: 5 },
    ]);
  });
});

describe('supersets in workouts', () => {
  const template: Template = {
    id: 't',
    name: 'Arms',
    createdAt: 0,
    updatedAt: 0,
    exerciseIds: ['curl', 'pushdown', 'dip'],
    exercises: [
      { exerciseId: 'curl', restSeconds: 60, sets: [{ kind: 'working' }], supersetWithNext: true },
      { exerciseId: 'pushdown', restSeconds: 90, sets: [{ kind: 'working' }] },
      { exerciseId: 'dip', restSeconds: 90, sets: [{ kind: 'working' }] },
    ],
  };

  it('starts with the template supersets', () => {
    const w = startWorkout({ id: 'w', now: 0, template });
    expect(w.exercises.map((e) => e.supersetWithNext ?? false)).toEqual([true, false, false]);
  });

  it('keeps supersets whole when finishing drops an untouched exercise', () => {
    const w = startWorkout({ id: 'w', now: 0, template });
    const done = { kind: 'working' as const, weightKg: 20, reps: 10, completed: true };
    const exercises = [
      {
        ...w.exercises[0],
        exerciseId: 'curl',
        restSeconds: 60,
        sets: [done],
        supersetWithNext: true as const,
      },
      { exerciseId: 'pushdown', restSeconds: 90, sets: [set()] },
      { exerciseId: 'dip', restSeconds: 90, sets: [done] },
    ];
    const r = finishWorkout({ ...w, exercises }, 1);
    if (!r.ok) throw new Error('expected finish');
    expect(r.workout.exercises.map((e) => [e.exerciseId, e.supersetWithNext ?? false])).toEqual([
      ['curl', false],
      ['dip', false],
    ]);
  });
});
