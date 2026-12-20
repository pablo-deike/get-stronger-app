import { useState } from 'react';
import { useNavigate } from 'react-router';
import { finishActiveWorkout } from '@/db/workoutRepository';
import { incompleteSetCount, type Workout } from '@/domain/workout';
import { stopRestTimer } from '@/features/timer';
import { Button } from '@/ui/Button';
import { ConfirmDialog } from '@/ui/ConfirmDialog';
import { workoutErrorMessage } from '../messages';

type Dialog = 'nothing_done' | 'incomplete' | null;

export function FinishWorkoutButton({ workout }: { workout: Workout }) {
  const navigate = useNavigate();
  const [dialog, setDialog] = useState<Dialog>(null);
  const [error, setError] = useState<string | null>(null);
  const incomplete = incompleteSetCount(workout);
  const completed = workout.exercises.reduce(
    (n, e) => n + e.sets.filter((s) => s.completed).length,
    0,
  );

  const finish = async () => {
    setDialog(null);
    try {
      const done = await finishActiveWorkout();
      await stopRestTimer();
      void navigate(`/workout/summary/${done.id}`, { replace: true });
    } catch (e) {
      setError(workoutErrorMessage(e));
    }
  };

  return (
    <>
      <Button
        className="min-h-10 px-3"
        onClick={() => {
          setError(null);
          if (completed === 0) setDialog('nothing_done');
          else if (incomplete > 0) setDialog('incomplete');
          else void finish();
        }}
      >
        Finish
      </Button>
      <ConfirmDialog
        open={dialog === 'nothing_done'}
        title="Nothing to save yet"
        message="Complete at least one set, or cancel the workout."
        confirmLabel="OK"
        cancelLabel={null}
        onConfirm={() => setDialog(null)}
        onCancel={() => setDialog(null)}
      />
      <ConfirmDialog
        open={dialog === 'incomplete'}
        title="Finish workout?"
        message={`${incomplete} unfinished set${incomplete === 1 ? '' : 's'} will be discarded.`}
        confirmLabel="Finish"
        cancelLabel="Go back"
        onConfirm={() => void finish()}
        onCancel={() => setDialog(null)}
      />
      {error && (
        <p role="alert" className="text-danger fixed inset-x-4 top-16 z-20 text-sm">
          {error}
        </p>
      )}
    </>
  );
}
