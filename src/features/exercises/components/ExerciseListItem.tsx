import { Link } from 'react-router';
import { BODY_PARTS, EQUIPMENT, type Exercise } from '@/domain/exercise';
import { ChevronIcon } from '@/ui/ChevronIcon';

export function ExerciseListItem({ exercise }: { exercise: Exercise }) {
  return (
    <li>
      <Link
        to={`/exercises/${encodeURIComponent(exercise.id)}`}
        className="border-border active:bg-surface flex min-h-16 items-center gap-3 border-b py-2"
      >
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">{exercise.name}</p>
          <p className="text-muted text-sm">
            {BODY_PARTS[exercise.bodyPart]} · {EQUIPMENT[exercise.equipment]}
          </p>
        </div>
        {exercise.archived && (
          <span className="bg-surface-raised text-muted rounded-md px-2 py-0.5 text-xs">
            Archived
          </span>
        )}
        <ChevronIcon direction="right" className="text-muted size-5" />
      </Link>
    </li>
  );
}
