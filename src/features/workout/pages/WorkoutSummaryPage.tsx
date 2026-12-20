import { Link, useParams } from 'react-router';
import { setLabels } from '@/domain/exerciseList';
import { kgToUnit } from '@/domain/units';
import { workoutStats } from '@/domain/workout';
import { useExerciseLookup } from '@/features/exercises';
import { useWeightUnit } from '@/features/settings';
import { formatMinutes, formatRelativeDay } from '@/lib/time';
import { buttonClass } from '@/ui/buttonClass';
import { EmptyState } from '@/ui/EmptyState';
import { PageHeader } from '@/ui/PageHeader';
import { TemplateUpdatePrompt } from '../components/TemplateUpdatePrompt';
import { formatSetValues } from '../format';
import { useWorkout } from '../hooks/useWorkout';

export function WorkoutSummaryPage() {
  const { id } = useParams();
  const workout = useWorkout(id);
  const exercises = useExerciseLookup();
  const unit = useWeightUnit();

  if (workout === undefined) return null;
  if (workout === null || workout.status !== 'finished') {
    return (
      <>
        <PageHeader title="Workout" backTo="/workout" />
        <EmptyState>This workout doesn't exist.</EmptyState>
      </>
    );
  }

  const stats = workoutStats(workout);
  const tiles: [string, string][] = [
    ['Duration', formatMinutes(stats.durationMs)],
    ['Volume', `${Math.round(kgToUnit(stats.volumeKg, unit)).toLocaleString()} ${unit}`],
    ['Sets', String(stats.workingSets)],
    ['Exercises', String(stats.exercises)],
  ];

  return (
    <>
      <PageHeader title="Workout complete" />
      <p className="text-muted -mt-1 mb-4">
        {workout.name} · {formatRelativeDay(workout.startedAt)}
      </p>

      <dl className="grid grid-cols-2 gap-3">
        {tiles.map(([label, value]) => (
          <div key={label} className="bg-surface rounded-2xl p-4">
            <dt className="text-muted text-sm">{label}</dt>
            <dd className="mt-1 text-2xl font-bold">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 flex flex-col gap-4 pb-6">
        <TemplateUpdatePrompt workout={workout} />

        <ul aria-label="Exercises done" className="bg-surface divide-border divide-y rounded-2xl">
          {workout.exercises.map((entry, i) => {
            const exercise = exercises?.get(entry.exerciseId);
            const labels = setLabels(entry.sets);
            const bodyweight = exercise?.trackingType === 'bodyweight';
            return (
              <li key={i} className="p-4">
                <p className="font-medium">{exercise?.name ?? 'Unknown exercise'}</p>
                <p className="text-muted mt-1 text-sm">
                  {entry.sets
                    .map(
                      (s, j) =>
                        `${labels[j] === 'W' ? 'W ' : ''}${formatSetValues(s, unit, bodyweight)}`,
                    )
                    .join(' · ')}
                </p>
              </li>
            );
          })}
        </ul>

        {workout.note && (
          <p className="bg-surface rounded-2xl p-4 whitespace-pre-wrap">{workout.note}</p>
        )}

        <Link to="/workout" replace className={buttonClass('primary', 'w-full')}>
          Done
        </Link>
      </div>
    </>
  );
}
