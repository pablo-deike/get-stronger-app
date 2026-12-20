import { useParams } from 'react-router';
import { useWorkout } from '@/features/workout';
import { EmptyState } from '@/ui/EmptyState';
import { PageHeader } from '@/ui/PageHeader';
import { HistoryEditor } from '../components/HistoryEditor';

export function HistoryEditPage() {
  const { id } = useParams();
  const workout = useWorkout(id);
  if (workout === undefined) return null;
  if (workout === null || workout.status !== 'finished') {
    return (
      <>
        <PageHeader title="Edit workout" backTo="/history" />
        <EmptyState>This workout no longer exists.</EmptyState>
      </>
    );
  }
  return <HistoryEditor key={workout.id} initial={workout} />;
}
