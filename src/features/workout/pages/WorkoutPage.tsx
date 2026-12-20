import { BackupNudge } from '@/features/settings';
import { TemplateList } from '@/features/templates';
import { PageHeader } from '@/ui/PageHeader';
import { StartWorkoutButton } from '../components/StartWorkoutButton';

export function WorkoutPage() {
  return (
    <>
      <PageHeader title="Workout" />
      <BackupNudge />
      <div className="mb-6">
        <StartWorkoutButton label="Start empty workout" variant="secondary" />
      </div>
      <TemplateList />
    </>
  );
}
