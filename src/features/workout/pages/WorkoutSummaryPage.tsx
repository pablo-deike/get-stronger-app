import { Link, useParams } from 'react-router';
import { formatRelativeDay } from '@/lib/time';
import { buttonClass } from '@/ui/buttonClass';
import { EmptyState } from '@/ui/EmptyState';
import { PageHeader } from '@/ui/PageHeader';
import { TemplateUpdatePrompt } from '../components/TemplateUpdatePrompt';
import { WorkoutDetails } from '../components/WorkoutDetails';
import { useWorkout } from '../hooks/useWorkout';

export function WorkoutSummaryPage() {
  const { id } = useParams();
  const workout = useWorkout(id);

  if (workout === undefined) return null;
  if (workout === null || workout.status !== 'finished') {
    return (
      <>
        <PageHeader title="Workout" backTo="/workout" />
        <EmptyState>This workout doesn't exist.</EmptyState>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Workout complete" />
      <p className="text-muted -mt-1 mb-4">
        {workout.name} · {formatRelativeDay(workout.startedAt)}
      </p>
      <div className="flex flex-col gap-4 pb-6">
        <WorkoutDetails workout={workout}>
          <TemplateUpdatePrompt workout={workout} />
        </WorkoutDetails>
        <Link to="/workout" replace className={buttonClass('primary', 'w-full')}>
          Done
        </Link>
      </div>
    </>
  );
}
