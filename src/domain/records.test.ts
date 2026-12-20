import { describe, expect, it } from 'vitest';
import { estimatedOneRepMax, exerciseRecords, exerciseSessions, newRecords } from './records';
import type { Workout, WorkoutSet } from './workout';

const s = (
  weightKg: number | undefined,
  reps: number,
  over: Partial<WorkoutSet> = {},
): WorkoutSet => ({
  kind: 'working',
  weightKg,
  reps,
  completed: true,
  ...over,
});

const w = (id: string, startedAt: number, sets: WorkoutSet[], exerciseId = 'bench'): Workout => ({
  id,
  name: id,
  status: 'finished',
  startedAt,
  finishedAt: startedAt + 1,
  exercises: [{ exerciseId, restSeconds: 90, sets }],
  exerciseIds: [exerciseId],
});

describe('estimatedOneRepMax', () => {
  it('uses Epley, with 1 rep being the weight itself', () => {
    expect(estimatedOneRepMax(100, 1)).toBe(100);
    expect(estimatedOneRepMax(100, 10)).toBeCloseTo(133.33, 2);
    expect(estimatedOneRepMax(100, 0)).toBe(0);
  });
});

describe('exerciseRecords', () => {
  const history = [
    w('a', 1, [s(60, 12, { kind: 'warmup' }), s(100, 5), s(90, 8)]),
    w('b', 2, [s(105, 2), s(90, 10), s(200, 1, { completed: false })]),
  ];

  it('finds heaviest, best e1RM and most reps, ignoring warm-ups and unfinished sets', () => {
    const r = exerciseRecords(history, 'bench');
    expect(r.heaviest).toMatchObject({ weightKg: 105, reps: 2, workoutId: 'b' });
    expect(r.bestE1rm).toMatchObject({ weightKg: 90, reps: 10, workoutId: 'b' });
    expect(r.bestE1rm?.e1rmKg).toBe(120);
    expect(r.mostReps).toMatchObject({ reps: 10 });
  });

  it('lists the best reps per weight, heaviest first', () => {
    expect(exerciseRecords(history, 'bench').repsByWeight).toEqual([
      { weightKg: 105, reps: 2, date: 2 },
      { weightKg: 100, reps: 5, date: 1 },
      { weightKg: 90, reps: 10, date: 2 },
    ]);
  });

  it('handles bodyweight sets (no weight) and no history', () => {
    const r = exerciseRecords([w('a', 1, [s(undefined, 12), s(10, 6)], 'dip')], 'dip');
    expect(r.mostReps?.reps).toBe(12);
    expect(r.heaviest?.weightKg).toBe(10);
    expect(exerciseRecords([], 'dip')).toEqual({ repsByWeight: [] });
  });
});

describe('newRecords', () => {
  const earlier = [w('a', 1, [s(100, 5)])];

  it('reports beaten records only', () => {
    expect(newRecords(w('b', 2, [s(102.5, 5)]), earlier).get('bench')).toEqual([
      'heaviest',
      'e1rm',
    ]);
    expect(newRecords(w('b', 2, [s(90, 8)]), earlier).get('bench')).toEqual(['reps']);
    expect(newRecords(w('b', 2, [s(100, 5)]), earlier).has('bench')).toBe(false);
  });

  it('ignores first-time exercises, later workouts and warm-ups', () => {
    expect(newRecords(w('b', 2, [s(50, 5)], 'dip'), earlier).size).toBe(0);
    expect(newRecords(w('b', 0, [s(80, 5)]), [w('a', 1, [s(200, 5)])]).size).toBe(0);
    expect(newRecords(w('b', 2, [s(300, 20, { kind: 'warmup' })]), earlier).size).toBe(0);
  });
});

describe('exerciseSessions', () => {
  it('lists finished sessions with the exercise, newest first', () => {
    const active: Workout = { ...w('c', 9, [s(1, 1)]), status: 'active' };
    const sessions = exerciseSessions(
      [w('a', 1, [s(1, 1)]), w('b', 2, [s(2, 2)]), active],
      'bench',
    );
    expect(sessions.map((x) => x.workoutId)).toEqual(['b', 'a']);
    expect(sessions[0]?.sets).toEqual([s(2, 2)]);
  });
});

describe('drop sets', () => {
  it('never set records', () => {
    const history = [
      w('a', 1, [s(100, 5), s(100, 20, { kind: 'drop' }), s(120, 1, { kind: 'drop' })]),
    ];
    const records = exerciseRecords(history, 'bench');
    expect(records.heaviest?.weightKg).toBe(100);
    expect(records.mostReps?.reps).toBe(5);
    expect(newRecords(w('b', 2, [s(90, 5), s(130, 30, { kind: 'drop' })]), history).size).toBe(0);
  });
});
