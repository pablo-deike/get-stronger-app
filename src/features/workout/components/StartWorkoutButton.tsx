import { useState } from 'react';
import { useNavigate } from 'react-router';
import { cancelActiveWorkout, getActiveWorkout, startWorkout } from '@/db/workoutRepository';
import { stopRestTimer } from '@/features/timer';
import { Button } from '@/ui/Button';
import type { ButtonVariant } from '@/ui/buttonClass';
import { Modal } from '@/ui/Modal';
import { workoutErrorMessage } from '../messages';

type StartWorkoutButtonProps = {
  templateId?: string;
  label: string;
  variant?: ButtonVariant;
};

export function StartWorkoutButton({ templateId, label, variant }: StartWorkoutButtonProps) {
  const navigate = useNavigate();
  const [conflict, setConflict] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const start = async () => {
    try {
      await startWorkout(templateId);
      void navigate('/workout/active');
    } catch (e) {
      setError(workoutErrorMessage(e));
    }
  };

  const onClick = async () => {
    setError(null);
    if (await getActiveWorkout()) setConflict(true);
    else await start();
  };

  return (
    <>
      <Button variant={variant} className="w-full" onClick={() => void onClick()}>
        {label}
      </Button>
      {error && (
        <p role="alert" className="text-danger mt-2 text-sm">
          {error}
        </p>
      )}
      <Modal open={conflict} onClose={() => setConflict(false)} label="Workout in progress">
        <h2 className="text-lg font-bold">Workout in progress</h2>
        <p className="text-muted mt-2">
          Finish or resume it first, or discard it to start a new one.
        </p>
        <div className="mt-5 flex flex-col gap-2">
          <Button onClick={() => void navigate('/workout/active')}>Resume workout</Button>
          <Button
            variant="danger"
            onClick={() => {
              setConflict(false);
              void cancelActiveWorkout()
                .then(() => stopRestTimer())
                .then(start);
            }}
          >
            Discard and start new
          </Button>
          <Button variant="secondary" onClick={() => setConflict(false)}>
            Cancel
          </Button>
        </div>
      </Modal>
    </>
  );
}
