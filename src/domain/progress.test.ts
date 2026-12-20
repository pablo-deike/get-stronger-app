import { describe, expect, it } from 'vitest';
import { pointsInRange, progressPoints } from './progress';
import type { ExerciseSession } from './records';
import type { WorkoutSet } from './workout';

const set = (kind: WorkoutSet['kind'], weightKg: number | undefined, reps: number): WorkoutSet => ({
  kind,
  weightKg,
  reps,
  completed: true,
});
const session = (date: number, sets: WorkoutSet[]): ExerciseSession => ({
  workoutId: `w${date}`,
  workoutName: 'Push',
  date,
  sets,
});

// Newest first, as exerciseSessions returns them.
const sessions = [
  session(3, [set('warmup', 60, 10), set('working', 100, 5), set('drop', 70, 12)]),
  session(1, [set('working', 90, 8), set('working', 95, 3)]),
  session(2, [set('warmup', 40, 10)]),
];

describe('progressPoints', () => {
  it('plots the best estimated 1RM of each workout, oldest first', () => {
    expect(progressPoints(sessions, 'e1rm')).toEqual([
      { date: 1, workoutId: 'w1', value: 90 * (1 + 8 / 30) },
      { date: 3, workoutId: 'w3', value: 100 * (1 + 5 / 30) },
    ]);
  });

  it('plots the heaviest working set, ignoring warm-ups and drop sets', () => {
    expect(progressPoints(sessions, 'heaviest').map((p) => p.value)).toEqual([95, 100]);
  });

  it('plots volume of working and drop sets', () => {
    expect(progressPoints(sessions, 'volume').map((p) => p.value)).toEqual([
      90 * 8 + 95 * 3,
      100 * 5 + 70 * 12,
    ]);
  });

  it('handles bodyweight exercises', () => {
    const dips = [
      session(2, [set('working', undefined, 12), set('working', 10, 8)]),
      session(1, [set('working', undefined, 10)]),
    ];
    expect(progressPoints(dips, 'reps').map((p) => p.value)).toEqual([10, 12]);
    expect(progressPoints(dips, 'added')).toEqual([{ date: 2, workoutId: 'w2', value: 10 }]);
  });

  it('skips unfinished sets', () => {
    const unfinished = [session(1, [{ ...set('working', 200, 1), completed: false }])];
    expect(progressPoints(unfinished, 'heaviest')).toEqual([]);
  });
});

describe('pointsInRange', () => {
  const DAY = 24 * 60 * 60 * 1000;
  const now = 400 * DAY;
  const points = [10, 300, 350, 399].map((d) => ({ date: d * DAY, workoutId: `${d}`, value: d }));

  it('keeps the last 3 months, the last year, or everything', () => {
    expect(pointsInRange(points, '3M', now).map((p) => p.value)).toEqual([350, 399]);
    expect(pointsInRange(points, '1Y', now).map((p) => p.value)).toEqual([300, 350, 399]);
    expect(pointsInRange(points, 'All', now)).toHaveLength(4);
  });
});
