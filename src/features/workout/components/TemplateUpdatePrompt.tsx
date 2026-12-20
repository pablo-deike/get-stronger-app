import { useState } from 'react';
import { updateTemplateFromWorkout } from '@/db/templateRepository';
import { workoutDiffersFromTemplate } from '@/domain/template';
import type { Workout } from '@/domain/workout';
import { useTemplate } from '@/features/templates';
import { Button } from '@/ui/Button';

/** Offers to save a finished workout back into its template (WO-11). */
export function TemplateUpdatePrompt({ workout }: { workout: Workout }) {
  const template = useTemplate(workout.templateId);
  const [state, setState] = useState<'ask' | 'updated' | 'kept'>('ask');

  if (state === 'updated') {
    return <p className="bg-surface text-success rounded-2xl p-4">Template updated.</p>;
  }
  if (state === 'kept' || !template || !workoutDiffersFromTemplate(template, workout)) return null;

  return (
    <section aria-label="Update template" className="bg-surface rounded-2xl p-4">
      <h2 className="font-semibold">Update “{template.name}”?</h2>
      <p className="text-muted mt-1 text-sm">
        This workout differs from the template. Save its exercises, sets and weights as the new
        targets?
      </p>
      <div className="mt-3 flex gap-2">
        <Button variant="secondary" className="flex-1" onClick={() => setState('kept')}>
          Keep template
        </Button>
        <Button
          className="flex-1"
          onClick={() =>
            void updateTemplateFromWorkout(template.id, workout.id).then(() => setState('updated'))
          }
        >
          Update template
        </Button>
      </div>
    </section>
  );
}
