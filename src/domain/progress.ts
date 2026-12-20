import type { TrackingType } from './exercise';
import { estimatedOneRepMax, type ExerciseSession } from './records';
import type { WorkoutSet } from './workout';

/** What a progress chart can plot, one point per workout. */
export type ProgressMetric = 'e1rm' | 'heaviest' | 'volume' | 'reps' | 'added';

export const PROGRESS_METRICS: Record<TrackingType, readonly ProgressMetric[]> = {
  weight_reps: ['e1rm', 'heaviest', 'volume'],
  bodyweight: ['reps', 'added'],
};

export const METRIC_LABELS: Record<ProgressMetric, string> = {
  e1rm: 'Est. 1RM',
  heaviest: 'Heaviest',
  volume: 'Volume',
  reps: 'Most reps',
  added: 'Added weight',
};

/** Whether the metric is a weight (shown in the user's unit) or a rep count. */
export const METRIC_IS_WEIGHT: Record<ProgressMetric, boolean> = {
  e1rm: true,
  heaviest: true,
  volume: true,
  reps: false,
  added: true,
};

export type ProgressPoint = { date: number; workoutId: string; value: number };

const done = (sets: readonly WorkoutSet[]) => sets.filter((s) => s.completed && (s.reps ?? 0) > 0);
const working = (sets: readonly WorkoutSet[]) => done(sets).filter((s) => s.kind === 'working');
const maxOf = (values: number[]) => (values.length ? Math.max(...values) : undefined);

/** The value of one workout for a metric; `undefined` when it has none (e.g. no weight logged). */
function sessionValue(sets: readonly WorkoutSet[], metric: ProgressMetric): number | undefined {
  const withWeight = working(sets).filter((s) => s.weightKg !== undefined);
  switch (metric) {
    case 'e1rm':
      return maxOf(withWeight.map((s) => estimatedOneRepMax(s.weightKg ?? 0, s.reps ?? 0)));
    case 'heaviest':
    case 'added':
      return maxOf(withWeight.map((s) => s.weightKg ?? 0));
    case 'reps':
      return maxOf(working(sets).map((s) => s.reps ?? 0));
    case 'volume': {
      // Same rule as workout stats: working and drop sets, warm-ups excluded.
      const counted = done(sets).filter((s) => s.kind !== 'warmup');
      return counted.length
        ? counted.reduce((sum, s) => sum + (s.weightKg ?? 0) * (s.reps ?? 0), 0)
        : undefined;
    }
  }
}

/** One point per workout, oldest first, skipping workouts without a value. */
export function progressPoints(
  sessions: readonly ExerciseSession[],
  metric: ProgressMetric,
): ProgressPoint[] {
  return sessions
    .flatMap((s) => {
      const value = sessionValue(s.sets, metric);
      return value === undefined ? [] : [{ date: s.date, workoutId: s.workoutId, value }];
    })
    .sort((a, b) => a.date - b.date);
}

export type ProgressRange = '3M' | '1Y' | 'All';
export const PROGRESS_RANGES: readonly ProgressRange[] = ['3M', '1Y', 'All'];
const RANGE_DAYS: Record<ProgressRange, number | null> = { '3M': 91, '1Y': 365, All: null };

export function pointsInRange(
  points: readonly ProgressPoint[],
  range: ProgressRange,
  now: number,
): ProgressPoint[] {
  const days = RANGE_DAYS[range];
  if (days === null) return [...points];
  const from = now - days * 24 * 60 * 60 * 1000;
  return points.filter((p) => p.date >= from);
}
