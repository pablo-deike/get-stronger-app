import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import type { TrackingType } from '@/domain/exercise';
import { formatSetLine } from '@/domain/formatSet';
import {
  METRIC_IS_WEIGHT,
  METRIC_LABELS,
  PROGRESS_METRICS,
  PROGRESS_RANGES,
  pointsInRange,
  progressPoints,
  type ProgressMetric,
  type ProgressRange,
} from '@/domain/progress';
import type { ExerciseSession } from '@/domain/records';
import { kgToUnit, type WeightUnit } from '@/domain/units';
import { useNow } from '@/lib/useNow';
import { Chip } from '@/ui/Chip';
import { LineChart } from '@/ui/LineChart';

type ExerciseProgressProps = {
  sessions: readonly ExerciseSession[];
  trackingType: TrackingType;
  unit: WeightUnit;
};

const compact = (v: number) =>
  Math.abs(v) >= 10_000 ? `${Math.round(v / 100) / 10}k` : String(Math.round(v * 10) / 10);
const full = (v: number) => v.toLocaleString(undefined, { maximumFractionDigits: 1 });
const shortDate = (ts: number) =>
  new Date(ts).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
const monthYear = (ts: number) =>
  new Date(ts).toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
const longDate = (ts: number) =>
  new Date(ts).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

/** One point per workout for the chosen measure (charts on the exercise page). */
export function ExerciseProgress({ sessions, trackingType, unit }: ExerciseProgressProps) {
  const metrics = PROGRESS_METRICS[trackingType];
  const [metric, setMetric] = useState<ProgressMetric>(metrics[0] ?? 'e1rm');
  const [range, setRange] = useState<ProgressRange>('1Y');
  const [selected, setSelected] = useState<string | null>(null);
  const now = useNow(60 * 60 * 1000);

  const isWeight = METRIC_IS_WEIGHT[metric];
  const shown = (v: number) => (isWeight ? kgToUnit(v, unit) : v);
  const all = useMemo(() => progressPoints(sessions, metric), [sessions, metric]);
  const points = pointsInRange(all, range, now);
  const index = points.findIndex((p) => p.workoutId === selected);
  const point = index === -1 ? undefined : points[index];
  const session = point && sessions.find((s) => s.workoutId === point.workoutId);
  const spansYears =
    new Date(points[0]?.date ?? 0).getFullYear() !==
    new Date(points.at(-1)?.date ?? 0).getFullYear();
  const suffix = isWeight ? ` ${unit}` : ' reps';

  return (
    <section aria-label="Progress" className="bg-surface flex flex-col gap-3 rounded-2xl p-3">
      <div className="flex gap-2 overflow-x-auto" role="group" aria-label="Measure">
        {metrics.map((m) => (
          <Chip
            key={m}
            label={METRIC_LABELS[m]}
            selected={m === metric}
            onClick={() => setMetric(m)}
          />
        ))}
      </div>

      {points.length === 0 ? (
        <p className="text-muted py-8 text-center text-sm">
          {all.length === 0
            ? 'Nothing to show for this measure yet.'
            : 'No workouts in this period.'}
        </p>
      ) : (
        <LineChart
          points={points.map((p) => ({ x: p.date, y: shown(p.value) }))}
          formatY={compact}
          formatX={spansYears ? monthYear : shortDate}
          selected={index === -1 ? null : index}
          onSelect={(i) => setSelected(points[i]?.workoutId ?? null)}
          label={`${METRIC_LABELS[metric]} over ${points.length} workouts, from ${full(shown(points[0]?.value ?? 0))} to ${full(shown(points.at(-1)?.value ?? 0))}${suffix}`}
        />
      )}

      {points.length === 1 && !point && (
        <p className="text-muted text-center text-xs">Log more workouts to see a trend.</p>
      )}

      {point && session && (
        <Link
          to={`/history/${point.workoutId}`}
          aria-label="Selected workout"
          className="bg-surface-raised block rounded-xl p-3 text-sm"
        >
          <span className="flex justify-between gap-2">
            <span className="font-semibold">
              {full(shown(point.value))}
              {suffix}
            </span>
            <span className="text-muted">{longDate(point.date)}</span>
          </span>
          <span className="text-muted mt-1 block">
            {formatSetLine(session.sets, unit, trackingType === 'bodyweight')}
          </span>
        </Link>
      )}

      <div className="flex justify-center gap-2" role="group" aria-label="Period">
        {PROGRESS_RANGES.map((r) => (
          <Chip key={r} label={r} selected={r === range} onClick={() => setRange(r)} />
        ))}
      </div>
    </section>
  );
}
