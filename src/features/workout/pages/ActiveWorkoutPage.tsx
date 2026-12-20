import { useState } from 'react';
import { supersetPosition } from '@/domain/exerciseList';
import { Link, useNavigate } from 'react-router';
import { cancelActiveWorkout, updateActiveWorkout } from '@/db/workoutRepository';
import { newWorkoutExercise } from '@/domain/workout';
import { ExercisePicker, useExerciseLookup } from '@/features/exercises';
import { useSettings, useWeightUnit } from '@/features/settings';
import { stopRestTimer } from '@/features/timer';
import { Button } from '@/ui/Button';
import { buttonClass } from '@/ui/buttonClass';
import { ConfirmDialog } from '@/ui/ConfirmDialog';
import { EmptyState } from '@/ui/EmptyState';
import { PageHeader } from '@/ui/PageHeader';
import { ElapsedTime } from '../components/ElapsedTime';
import { FinishWorkoutButton } from '../components/FinishWorkoutButton';
import { WorkoutExerciseCard } from '../components/WorkoutExerciseCard';
import { WorkoutNote } from '../components/WorkoutNote';
import { useActiveWorkout, usePreviousSets } from '../hooks/useActiveWorkout';
import { workoutErrorMessage } from '../messages';

export function ActiveWorkoutPage() {
  const navigate = useNavigate();
  const workout = useActiveWorkout();
  const exercises = useExerciseLookup();
  const previous = usePreviousSets(workout?.exerciseIds ?? []);
  const unit = useWeightUnit();
  const { defaultRestSeconds } = useSettings();
  const [picking, setPicking] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (workout === undefined) return null;
  if (workout === null) {
    return (
      <>
        <PageHeader title="Workout" backTo="/workout" />
        <EmptyState>No workout in progress.</EmptyState>
        <Link to="/workout" className={buttonClass('secondary', 'w-full')}>
          Go to templates
        </Link>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title={workout.name}
        backTo="/workout"
        actions={
          <>
            <span className="text-muted text-sm" aria-label="Elapsed time">
              <ElapsedTime since={workout.startedAt} />
            </span>
            <FinishWorkoutButton workout={workout} />
          </>
        }
      />

      <div className="flex flex-col gap-4 pb-6">
        <WorkoutNote key={workout.id} initial={workout.note ?? ''} />

        {workout.exercises.length === 0 && (
          <EmptyState>Add your first exercise to start logging.</EmptyState>
        )}
        {workout.exercises.map((entry, index) => (
          <WorkoutExerciseCard
            key={`${index}-${entry.exerciseId}`}
            entry={entry}
            index={index}
            count={workout.exercises.length}
            exercise={exercises?.get(entry.exerciseId)}
            previous={previous?.get(entry.exerciseId)}
            superset={supersetPosition(workout.exercises, index)}
            unit={unit}
            onError={setError}
          />
        ))}

        {error && (
          <p role="alert" className="text-danger text-sm">
            {error}
          </p>
        )}
        <Button variant="secondary" onClick={() => setPicking(true)}>
          + Add exercises
        </Button>
        <Button variant="danger" onClick={() => setConfirmCancel(true)}>
          Cancel workout
        </Button>
      </div>

      {picking && (
        <ExercisePicker
          onClose={() => setPicking(false)}
          onAdd={(ids) => {
            setPicking(false);
            void updateActiveWorkout((w) => ({
              ...w,
              exercises: [
                ...w.exercises,
                ...ids.map((id) => newWorkoutExercise(id, defaultRestSeconds)),
              ],
            })).catch((e: unknown) => setError(workoutErrorMessage(e)));
          }}
        />
      )}

      <ConfirmDialog
        open={confirmCancel}
        title="Cancel workout?"
        message="Everything logged in this workout will be discarded."
        confirmLabel="Discard workout"
        cancelLabel="Keep going"
        danger
        onConfirm={() => {
          setConfirmCancel(false);
          void cancelActiveWorkout()
            .then(() => stopRestTimer())
            .then(() => navigate('/workout', { replace: true }));
        }}
        onCancel={() => setConfirmCancel(false)}
      />
    </>
  );
}
