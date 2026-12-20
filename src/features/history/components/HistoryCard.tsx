import { Link } from 'react-router';
import { kgToUnit, type WeightUnit } from '@/domain/units';
import { workoutStats, type Workout } from '@/domain/workout';
import { formatMinutes, formatRelativeDay } from '@/lib/time';

type HistoryCardProps = {
  workout: Workout;
  unit: WeightUnit;
  nameOf: (exerciseId: string) => string;
};

export function HistoryCard({ workout, unit, nameOf }: HistoryCardProps) {
  const stats = workoutStats(workout);
  const time = new Date(workout.startedAt).toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });
  return (
    <Link
      to={`/history/${workout.id}`}
      className="bg-surface active:bg-surface-raised block rounded-2xl p-4"
    >
      <div className="flex items-baseline justify-between gap-2">
        <p className="truncate font-semibold">{workout.name}</p>
        <p className="text-muted shrink-0 text-xs">
          {formatRelativeDay(workout.startedAt)}, {time}
        </p>
      </div>
      <p className="text-muted mt-1 text-sm">
        {formatMinutes(stats.durationMs)} ·{' '}
        {Math.round(kgToUnit(stats.volumeKg, unit)).toLocaleString()} {unit} · {stats.workingSets}{' '}
        sets
      </p>
      <ul className="text-muted mt-2 text-sm">
        {workout.exercises.map((e, i) => (
          <li key={i} className="truncate">
            {e.sets.filter((s) => s.kind === 'working').length} × {nameOf(e.exerciseId)}
          </li>
        ))}
      </ul>
    </Link>
  );
}
