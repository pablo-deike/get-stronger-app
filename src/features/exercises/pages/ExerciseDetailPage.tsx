import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { removeExercise, restoreExercise } from '@/db/exerciseRepository';
import { BODY_PARTS, EQUIPMENT, TRACKING_TYPES } from '@/domain/exercise';
import { Button } from '@/ui/Button';
import { buttonClass } from '@/ui/buttonClass';
import { ConfirmDialog } from '@/ui/ConfirmDialog';
import { EmptyState } from '@/ui/EmptyState';
import { PageHeader } from '@/ui/PageHeader';
import { useWeightUnit } from '@/features/settings';
import { ExerciseHistoryList } from '../components/ExerciseHistoryList';
import { ExerciseProgress } from '../components/ExerciseProgress';
import { ExerciseRecordsCard } from '../components/ExerciseRecordsCard';
import { useExerciseHistory } from '../hooks/useExerciseHistory';
import { useExercise, useExerciseInUse } from '../hooks/useExercises';
import { saveWithMessage } from '../saveError';

export function ExerciseDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const exercise = useExercise(id);
  const inUse = useExerciseInUse(id);
  const history = useExerciseHistory(id);
  const unit = useWeightUnit();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (exercise === undefined || inUse === undefined) return null; // loading
  if (exercise === null) {
    return (
      <>
        <PageHeader title="Exercise" backTo="/exercises" />
        <EmptyState>This exercise no longer exists.</EmptyState>
      </>
    );
  }

  const bodyweight = exercise.trackingType === 'bodyweight';

  const remove = async () => {
    setConfirming(false);
    const result = await removeExercise(exercise.id);
    if (result === 'deleted') void navigate('/exercises', { replace: true });
  };

  const details: [string, string][] = [
    ['Body part', BODY_PARTS[exercise.bodyPart]],
    ['Equipment', EQUIPMENT[exercise.equipment]],
    ['Tracking', TRACKING_TYPES[exercise.trackingType]],
    ['Type', exercise.isCustom ? 'Custom' : 'Built-in'],
  ];

  return (
    <>
      <PageHeader
        title={exercise.name}
        backTo="/exercises"
        actions={
          !exercise.archived && (
            <Link
              to={`/exercises/${encodeURIComponent(exercise.id)}/edit`}
              className={buttonClass('ghost')}
            >
              Edit
            </Link>
          )
        }
      />

      {exercise.archived && (
        <p className="bg-surface-raised text-muted mb-4 rounded-xl p-3 text-sm">
          Archived: hidden from lists, history kept.
        </p>
      )}

      <dl className="bg-surface divide-border divide-y rounded-xl">
        {details.map(([term, value]) => (
          <div key={term} className="flex min-h-12 items-center justify-between gap-4 px-4">
            <dt className="text-muted">{term}</dt>
            <dd className="text-right">{value}</dd>
          </div>
        ))}
      </dl>

      <h2 className="mt-6 mb-2 text-lg font-bold">History</h2>
      {history && history.sessions.length === 0 && (
        <EmptyState>No workouts with this exercise yet.</EmptyState>
      )}
      {history && history.sessions.length > 0 && (
        <div className="mb-6 flex flex-col gap-3">
          <ExerciseProgress
            sessions={history.sessions}
            trackingType={exercise.trackingType}
            unit={unit}
          />
          <ExerciseRecordsCard records={history.records} unit={unit} bodyweight={bodyweight} />
          <ExerciseHistoryList sessions={history.sessions} unit={unit} bodyweight={bodyweight} />
        </div>
      )}

      {error && <p className="text-danger mb-2 text-sm">{error}</p>}
      {exercise.archived ? (
        <Button
          variant="secondary"
          className="w-full"
          onClick={() => void saveWithMessage(() => restoreExercise(exercise.id)).then(setError)}
        >
          Restore exercise
        </Button>
      ) : (
        <Button variant="danger" className="w-full" onClick={() => setConfirming(true)}>
          {inUse ? 'Archive exercise' : 'Delete exercise'}
        </Button>
      )}

      <ConfirmDialog
        open={confirming}
        title={inUse ? 'Archive exercise?' : 'Delete exercise?'}
        message={
          inUse
            ? 'It is used in your templates or history, so it will be hidden from lists but its history is kept. You can restore it later.'
            : 'This permanently deletes the exercise.'
        }
        confirmLabel={inUse ? 'Archive' : 'Delete'}
        danger
        onConfirm={() => void remove()}
        onCancel={() => setConfirming(false)}
      />
    </>
  );
}
