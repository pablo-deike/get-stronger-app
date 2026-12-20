import { useState } from 'react';
import { supersetPosition } from '@/domain/exerciseList';
import { useNavigate } from 'react-router';
import { saveTemplate } from '@/db/templateRepository';
import { ExercisePicker, useExerciseLookup } from '@/features/exercises';
import { useSettings, useWeightUnit } from '@/features/settings';
import {
  newTemplateExercise,
  TEMPLATE_NAME_MAX_LENGTH,
  type TemplateDraft,
  type TemplateExercise,
} from '@/domain/template';
import { useBackHandler } from '@/ui/backHandlers';
import { Button } from '@/ui/Button';
import { ConfirmDialog } from '@/ui/ConfirmDialog';
import { PageHeader } from '@/ui/PageHeader';
import { useGoBack } from '@/ui/useGoBack';
import { TextField } from '@/ui/TextField';
import { templateErrorMessage } from '../messages';
import { TemplateExerciseCard } from './TemplateExerciseCard';

type TemplateEditorProps = {
  initial: TemplateDraft;
  /** Where "back" goes when there is no history (deep link). */
  backTo: string;
};

export function TemplateEditor({ initial, backTo }: TemplateEditorProps) {
  const navigate = useNavigate();
  const unit = useWeightUnit();
  const { defaultRestSeconds } = useSettings();
  const exercises = useExerciseLookup();
  const [draft, setDraft] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [picking, setPicking] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [saving, setSaving] = useState(false);

  const dirty = JSON.stringify(draft) !== JSON.stringify(initial);
  useBackHandler(dirty, () => setConfirmDiscard(true));
  const update = (fn: (list: TemplateExercise[]) => TemplateExercise[]) => {
    setDraft((d) => ({ ...d, exercises: fn(d.exercises) }));
    setError(null);
  };

  const leave = useGoBack(backTo);

  const save = async () => {
    setSaving(true);
    try {
      const saved = await saveTemplate(draft);
      // Editing returns to the template page it came from; a new template replaces the editor.
      if (draft.id) leave();
      else void navigate(`/templates/${saved.id}`, { replace: true });
    } catch (e) {
      setError(templateErrorMessage(e));
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader
        title={draft.id ? 'Edit template' : 'New template'}
        onBack={() => (dirty ? setConfirmDiscard(true) : leave())}
        backTo={backTo}
        actions={
          <Button variant="ghost" disabled={saving} onClick={() => void save()}>
            Save
          </Button>
        }
      />

      <div className="flex flex-col gap-4 pb-6">
        <TextField
          label="Template name"
          value={draft.name}
          maxLength={TEMPLATE_NAME_MAX_LENGTH + 10}
          placeholder="e.g. Push A"
          autoCapitalize="words"
          onChange={(e) => {
            setDraft((d) => ({ ...d, name: e.target.value }));
            setError(null);
          }}
        />

        {draft.exercises.map((entry, index) => (
          <TemplateExerciseCard
            key={`${index}-${entry.exerciseId}`}
            entry={entry}
            index={index}
            count={draft.exercises.length}
            exercise={exercises?.get(entry.exerciseId)}
            superset={supersetPosition(draft.exercises, index)}
            unit={unit}
            update={update}
          />
        ))}

        <Button variant="secondary" onClick={() => setPicking(true)}>
          + Add exercises
        </Button>

        {error && (
          <p role="alert" className="text-danger text-sm">
            {error}
          </p>
        )}
        <Button disabled={saving} onClick={() => void save()}>
          Save template
        </Button>
      </div>

      {picking && (
        <ExercisePicker
          onClose={() => setPicking(false)}
          onAdd={(ids) => {
            update((list) => [
              ...list,
              ...ids.map((id) => newTemplateExercise(id, defaultRestSeconds)),
            ]);
            setPicking(false);
          }}
        />
      )}

      <ConfirmDialog
        open={confirmDiscard}
        title="Discard changes?"
        message="Your changes to this template will be lost."
        confirmLabel="Discard"
        cancelLabel="Keep editing"
        danger
        onConfirm={() => {
          setConfirmDiscard(false);
          leave();
        }}
        onCancel={() => setConfirmDiscard(false)}
      />
    </>
  );
}
