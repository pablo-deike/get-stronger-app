import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { deleteFinishedWorkout } from '@/db/workoutRepository';
import { useWorkout, WorkoutDetails } from '@/features/workout';
import { Button } from '@/ui/Button';
import { buttonClass } from '@/ui/buttonClass';
import { ConfirmDialog } from '@/ui/ConfirmDialog';
import { EmptyState } from '@/ui/EmptyState';
import { PageHeader } from '@/ui/PageHeader';
import { useGoBack } from '@/ui/useGoBack';

export function HistoryWorkoutPage() {
  const { id } = useParams();
  const workout = useWorkout(id);
  const goBack = useGoBack('/history');
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (workout === undefined) return null;
  if (workout === null || workout.status !== 'finished') {
    return (
      <>
        <PageHeader title="Workout" backTo="/history" />
        <EmptyState>This workout no longer exists.</EmptyState>
      </>
    );
  }

  const started = new Date(workout.startedAt);
  return (
    <>
      <PageHeader
        title={workout.name}
        backTo="/history"
        actions={
          <Link to={`/history/${workout.id}/edit`} className={buttonClass('ghost')}>
            Edit
          </Link>
        }
      />
      <p className="text-muted -mt-1 mb-4">
        {started.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })},{' '}
        {started.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
      </p>
      <div className="flex flex-col gap-4 pb-6">
        <WorkoutDetails workout={workout} />
        <Button variant="danger" onClick={() => setConfirmDelete(true)}>
          Delete workout
        </Button>
      </div>
      <ConfirmDialog
        open={confirmDelete}
        title="Delete workout?"
        message="It will be removed from your history and records."
        confirmLabel="Delete"
        danger
        onConfirm={() => {
          setConfirmDelete(false);
          void deleteFinishedWorkout(workout.id).then(goBack);
        }}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  );
}
