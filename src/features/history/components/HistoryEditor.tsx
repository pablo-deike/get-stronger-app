import { useState } from 'react';
import { saveFinishedWorkout } from '@/db/workoutRepository';
import {
  addSet,
  removeExercise,
  removeSet,
  setLabels,
  toggleWarmup,
  updateSet,
} from '@/domain/exerciseList';
import { newWorkoutSet, type Workout, type WorkoutExercise } from '@/domain/workout';
import { useExerciseLookup } from '@/features/exercises';
import { useWeightUnit } from '@/features/settings';
import { useBackHandler } from '@/ui/backHandlers';
import { Button } from '@/ui/Button';
import { ConfirmDialog } from '@/ui/ConfirmDialog';
import { PageHeader } from '@/ui/PageHeader';
import { useGoBack } from '@/ui/useGoBack';
import { WeightRepsRow } from '@/ui/WeightRepsRow';

type Exercises = WorkoutExercise[];

/** Fixes typos in a past workout: values, sets, exercises and the note (HI-4). */
export function HistoryEditor({ initial }: { initial: Workout }) {
  const exercises = useExerciseLookup();
  const unit = useWeightUnit();
  const goBack = useGoBack(`/history/${initial.id}`);
  const [draft, setDraft] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const dirty = JSON.stringify(draft) !== JSON.stringify(initial);
  useBackHandler(dirty, () => setConfirmDiscard(true));

  const update = (fn: (list: Exercises) => Exercises) => {
    setDraft((d) => ({ ...d, exercises: fn(d.exercises) }));
    setError(null);
  };

  const save = async () => {
    const missingReps = draft.exercises.some((e) => e.sets.some((s) => !s.reps));
    if (missingReps) return setError('Every set needs its reps.');
    try {
      await saveFinishedWorkout(draft);
      goBack();
    } catch {
      setError('Keep at least one set in the workout, or delete it instead.');
    }
  };

  return (
    <>
      <PageHeader
        title="Edit workout"
        backTo={`/history/${initial.id}`}
        onBack={() => (dirty ? setConfirmDiscard(true) : goBack())}
        actions={
          <Button variant="ghost" onClick={() => void save()}>
            Save
          </Button>
        }
      />
      <div className="flex flex-col gap-4 pb-6">
        {draft.exercises.map((entry, index) => {
          const name = exercises?.get(entry.exerciseId)?.name ?? 'Unknown exercise';
          const labels = setLabels(entry.sets);
          return (
            <section
              key={`${index}-${entry.exerciseId}`}
              aria-label={name}
              className="bg-surface flex flex-col gap-2 rounded-2xl p-3"
            >
              <div className="flex items-center gap-2">
                <h2 className="text-accent min-w-0 flex-1 truncate font-semibold">{name}</h2>
                <Button
                  variant="ghost"
                  className="text-danger min-h-10 px-2 text-sm"
                  onClick={() => update((list) => removeExercise(list, index))}
                >
                  Remove
                </Button>
              </div>
              {entry.sets.map((set, setIndex) => (
                <WeightRepsRow
                  key={setIndex}
                  value={set}
                  isWarmup={set.isWarmup}
                  label={labels[setIndex] ?? ''}
                  unit={unit}
                  onChange={(v) =>
                    update((list) => updateSet(list, index, setIndex, (s) => ({ ...s, ...v })))
                  }
                  onToggleWarmup={() => update((list) => toggleWarmup(list, index, setIndex))}
                  onRemove={() => update((list) => removeSet(list, index, setIndex))}
                />
              ))}
              <Button
                variant="secondary"
                className="min-h-10"
                onClick={() => update((list) => addSet(list, index, newWorkoutSet))}
              >
                + Add set
              </Button>
            </section>
          );
        })}
        <textarea
          aria-label="Workout note"
          value={draft.note ?? ''}
          rows={3}
          placeholder="Note"
          onChange={(e) => setDraft((d) => ({ ...d, note: e.target.value || undefined }))}
          className="bg-surface border-border focus:border-accent w-full resize-none rounded-xl border p-3 text-base outline-none"
        />
        {error && (
          <p role="alert" className="text-danger text-sm">
            {error}
          </p>
        )}
        <Button onClick={() => void save()}>Save changes</Button>
      </div>
      <ConfirmDialog
        open={confirmDiscard}
        title="Discard changes?"
        message="Your corrections to this workout will be lost."
        confirmLabel="Discard"
        cancelLabel="Keep editing"
        danger
        onConfirm={() => {
          setConfirmDiscard(false);
          goBack();
        }}
        onCancel={() => setConfirmDiscard(false)}
      />
    </>
  );
}
