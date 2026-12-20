import { Link } from 'react-router';
import { setLabels } from '@/domain/exerciseList';
import { formatSetValues } from '@/domain/formatSet';
import type { ExerciseSession } from '@/domain/records';
import type { WeightUnit } from '@/domain/units';
import { formatRelativeDay } from '@/lib/time';

type ExerciseHistoryListProps = {
  sessions: ExerciseSession[];
  unit: WeightUnit;
  bodyweight: boolean;
};

/** Every session the exercise was done in, newest first (HI-5). */
export function ExerciseHistoryList({ sessions, unit, bodyweight }: ExerciseHistoryListProps) {
  return (
    <ul aria-label="Sessions" className="bg-surface divide-border divide-y rounded-2xl">
      {sessions.map((s) => {
        const labels = setLabels(s.sets);
        return (
          <li key={s.workoutId}>
            <Link to={`/history/${s.workoutId}`} className="active:bg-surface-raised block p-4">
              <p className="flex justify-between gap-2">
                <span className="truncate font-medium">{s.workoutName}</span>
                <span className="text-muted shrink-0 text-sm">{formatRelativeDay(s.date)}</span>
              </p>
              <p className="text-muted mt-1 text-sm">
                {s.sets
                  .map(
                    (set, i) =>
                      `${labels[i] === 'W' ? 'W ' : ''}${formatSetValues(set, unit, bodyweight)}`,
                  )
                  .join(' · ')}
              </p>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
