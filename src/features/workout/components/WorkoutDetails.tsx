import type { ReactNode } from 'react';
import type { RecordKind } from '@/domain/records';
import { kgToUnit } from '@/domain/units';
import { workoutStats, type Workout } from '@/domain/workout';
import { useExerciseLookup } from '@/features/exercises';
import { useWeightUnit } from '@/features/settings';
import { formatMinutes } from '@/lib/time';
import { supersetPosition } from '@/domain/exerciseList';
import { formatSetLine } from '@/domain/formatSet';
import { cx } from '@/lib/cx';
import { SupersetTag } from '@/ui/SupersetTag';
import { useNewRecords } from '../hooks/useNewRecords';

const recordLabels: Record<RecordKind, string> = {
  heaviest: 'heaviest weight',
  e1rm: 'best est. 1RM',
  reps: 'most reps',
};

type WorkoutDetailsProps = {
  workout: Workout;
  /** Rendered between the stats and the exercise list. */
  children?: ReactNode;
};

/** Stats, exercises with their sets, new records and the note of a finished workout. */
export function WorkoutDetails({ workout, children }: WorkoutDetailsProps) {
  const exercises = useExerciseLookup();
  const records = useNewRecords(workout);
  const unit = useWeightUnit();
  const stats = workoutStats(workout);
  const tiles: [string, string][] = [
    ['Duration', formatMinutes(stats.durationMs)],
    ['Volume', `${Math.round(kgToUnit(stats.volumeKg, unit)).toLocaleString()} ${unit}`],
    ['Sets', String(stats.workingSets)],
    ['Exercises', String(stats.exercises)],
  ];

  return (
    <div className="flex flex-col gap-4">
      <dl className="grid grid-cols-2 gap-3">
        {tiles.map(([label, value]) => (
          <div key={label} className="bg-surface rounded-2xl p-4">
            <dt className="text-muted text-sm">{label}</dt>
            <dd className="mt-1 text-2xl font-bold">{value}</dd>
          </div>
        ))}
      </dl>

      {children}

      <ul aria-label="Exercises done" className="bg-surface divide-border divide-y rounded-2xl">
        {workout.exercises.map((entry, i) => {
          const exercise = exercises?.get(entry.exerciseId);
          const bodyweight = exercise?.trackingType === 'bodyweight';
          const beaten = records?.get(entry.exerciseId);
          return (
            <li
              key={i}
              className={cx(
                'p-4',
                supersetPosition(workout.exercises, i).inSuperset && 'border-superset border-l-4',
              )}
            >
              <SupersetTag position={supersetPosition(workout.exercises, i)} />
              <p className="font-medium">{exercise?.name ?? 'Unknown exercise'}</p>
              <p className="text-muted mt-1 text-sm">
                {formatSetLine(entry.sets, unit, bodyweight)}
              </p>
              {beaten && (
                <p className="text-warmup mt-1 text-sm font-semibold" aria-label="New records">
                  New record: {beaten.map((k) => recordLabels[k]).join(', ')}
                </p>
              )}
            </li>
          );
        })}
      </ul>

      {workout.note && (
        <p className="bg-surface rounded-2xl p-4 whitespace-pre-wrap">{workout.note}</p>
      )}
    </div>
  );
}
