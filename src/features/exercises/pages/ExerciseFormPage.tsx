import { useNavigate, useParams } from 'react-router';
import { createExercise, updateExercise } from '@/db/exerciseRepository';
import type { ExerciseInput } from '@/domain/exercise';
import { EmptyState } from '@/ui/EmptyState';
import { PageHeader } from '@/ui/PageHeader';
import { useGoBack } from '@/ui/useGoBack';
import { ExerciseForm } from '../components/ExerciseForm';
import { useExercise } from '../hooks/useExercises';
import { saveWithMessage } from '../saveError';

const blank: ExerciseInput = {
  name: '',
  bodyPart: 'chest',
  equipment: 'barbell',
  trackingType: 'weight_reps',
};

export function ExerciseFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const existing = useExercise(id);
  const goBack = useGoBack(id ? `/exercises/${encodeURIComponent(id)}` : '/exercises');

  if (id && existing === undefined) return null; // loading
  if (id && existing === null) {
    return (
      <>
        <PageHeader title="Edit exercise" backTo="/exercises" />
        <EmptyState>This exercise no longer exists.</EmptyState>
      </>
    );
  }

  const onSubmit = (input: ExerciseInput) =>
    saveWithMessage(async () => {
      if (existing) {
        await updateExercise(existing.id, input);
        goBack(); // back to the detail page it came from
      } else {
        const created = await createExercise(input);
        void navigate(`/exercises/${encodeURIComponent(created.id)}`, { replace: true });
      }
    });

  return (
    <>
      <PageHeader
        title={existing ? 'Edit exercise' : 'New exercise'}
        backTo={existing ? `/exercises/${encodeURIComponent(existing.id)}` : '/exercises'}
      />
      <ExerciseForm
        key={existing?.id ?? 'new'}
        initial={
          existing
            ? {
                name: existing.name,
                bodyPart: existing.bodyPart,
                equipment: existing.equipment,
                trackingType: existing.trackingType,
              }
            : blank
        }
        submitLabel={existing ? 'Save' : 'Create exercise'}
        onSubmit={onSubmit}
      />
    </>
  );
}
