import { useState } from 'react';
import { updateActiveWorkout, WorkoutError } from '@/db/workoutRepository';
import type { Exercise } from '@/domain/exercise';
import {
  addSet,
  moveExercise,
  removeExercise,
  removeSet,
  setLabels,
  setRest,
  restAfterSet,
  setKind,
  toggleSupersetWithNext,
  updateSet,
  type SupersetPosition,
} from '@/domain/exerciseList';
import type { WeightUnit } from '@/domain/units';
import {
  newWorkoutSet,
  previousFor,
  toggleSetCompleted,
  type PreviousSets,
  type WorkoutExercise,
} from '@/domain/workout';
import { ActionSheet } from '@/ui/ActionSheet';
import { startRestTimer } from '@/features/timer';
import { platform } from '@/platform';
import { Button } from '@/ui/Button';
import { RestSelect } from '@/ui/RestSelect';
import { supersetAction, supersetCardClass } from '@/ui/supersetStyle';
import { SupersetTag } from '@/ui/SupersetTag';
import { cx } from '@/lib/cx';
import { workoutErrorMessage } from '../messages';
import { SET_GRID, WorkoutSetRow } from './WorkoutSetRow';

type Exercises = WorkoutExercise[];

type WorkoutExerciseCardProps = {
  entry: WorkoutExercise;
  index: number;
  count: number;
  exercise: Exercise | undefined;
  previous: PreviousSets | undefined;
  superset: SupersetPosition;
  unit: WeightUnit;
  onError: (message: string) => void;
};

/** Every change is written to the database immediately (WO-3). */
const changeExercises = (fn: (list: Exercises) => Exercises) =>
  updateActiveWorkout((w) => ({ ...w, exercises: fn(w.exercises) }));

export function WorkoutExerciseCard(props: WorkoutExerciseCardProps) {
  const { entry, index, count, exercise, previous, superset, unit, onError } = props;
  const [menuOpen, setMenuOpen] = useState(false);
  const [missing, setMissing] = useState<{ set: number; field: 'weight' | 'reps' } | null>(null);
  const labels = setLabels(entry.sets);
  const name = exercise?.name ?? 'Unknown exercise';
  const bodyweight = exercise?.trackingType === 'bodyweight';

  const run = (p: Promise<unknown>) =>
    void p.catch((e: unknown) => onError(workoutErrorMessage(e)));

  const toggleComplete = (setIndex: number) => {
    // Inside the tap, so the browser allows audio and permission prompts.
    void platform.prepareAlerts().catch(() => undefined);
    void updateActiveWorkout((w) => {
      const sets = w.exercises[index]?.sets ?? [];
      const result = toggleSetCompleted(w, index, setIndex, {
        previous: previousFor(previous, sets, setIndex),
        requiresWeight: !bodyweight,
        now: Date.now(),
      });
      if (!result.ok) throw new WorkoutError(result.error);
      return result.workout;
    }).then(
      (w) => {
        setMissing(null);
        const entry = w.exercises[index];
        // No rest before a drop set (restAfterSet returns 0, which starts no timer).
        if (entry?.sets[setIndex]?.completed) {
          void startRestTimer(restAfterSet(entry, setIndex), name);
        }
      },
      (e: unknown) => {
        if (
          e instanceof WorkoutError &&
          (e.code === 'missing_reps' || e.code === 'missing_weight')
        ) {
          setMissing({ set: setIndex, field: e.code === 'missing_reps' ? 'reps' : 'weight' });
        } else onError(workoutErrorMessage(e));
      },
    );
  };

  return (
    <section
      aria-label={name}
      className={cx('bg-surface flex flex-col gap-2 rounded-2xl p-3', supersetCardClass(superset))}
    >
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <SupersetTag position={superset} />
          <h2 className="text-accent truncate font-semibold">{name}</h2>
        </div>
        <button
          type="button"
          aria-label={`${name} options`}
          onClick={() => setMenuOpen(true)}
          className="text-muted flex size-10 items-center justify-center rounded-lg text-xl"
        >
          ⋯
        </button>
      </div>

      {entry.supersetWithNext ? (
        <p className="text-muted flex h-9 items-center text-sm">No rest: next exercise follows</p>
      ) : (
        <RestSelect
          seconds={entry.restSeconds}
          onChange={(seconds) => run(changeExercises((list) => setRest(list, index, seconds)))}
        />
      )}

      <div className={`${SET_GRID} text-muted text-center text-xs font-semibold uppercase`}>
        <span>Set</span>
        <span>Previous</span>
        <span>{bodyweight ? `+${unit}` : unit}</span>
        <span>Reps</span>
        <span aria-hidden>✓</span>
      </div>
      {entry.sets.map((set, setIndex) => (
        <WorkoutSetRow
          key={setIndex}
          set={set}
          label={labels[setIndex] ?? ''}
          previous={previousFor(previous, entry.sets, setIndex)}
          unit={unit}
          bodyweight={bodyweight}
          missing={missing?.set === setIndex ? missing.field : null}
          onChange={(values) => {
            if (missing?.set === setIndex) setMissing(null);
            run(
              changeExercises((list) =>
                updateSet(list, index, setIndex, (s) => ({ ...s, ...values })),
              ),
            );
          }}
          onToggleComplete={() => toggleComplete(setIndex)}
          onKindChange={(kind) =>
            run(changeExercises((list) => setKind(list, index, setIndex, kind)))
          }
          onRemove={() => {
            setMissing(null);
            run(changeExercises((list) => removeSet(list, index, setIndex)));
          }}
        />
      ))}
      {missing && (
        <p role="alert" className="text-danger text-sm">
          Enter the {missing.field} for set {labels[missing.set]} first.
        </p>
      )}
      <Button
        variant="secondary"
        className="min-h-10"
        onClick={() => run(changeExercises((list) => addSet(list, index, newWorkoutSet)))}
      >
        + Add set
      </Button>

      <ActionSheet
        open={menuOpen}
        title={name}
        onClose={() => setMenuOpen(false)}
        actions={[
          {
            label: 'Move up',
            disabled: index === 0,
            onSelect: () => run(changeExercises((list) => moveExercise(list, index, index - 1))),
          },
          {
            label: 'Move down',
            disabled: index === count - 1,
            onSelect: () => run(changeExercises((list) => moveExercise(list, index, index + 1))),
          },
          supersetAction(entry.supersetWithNext === true, index === count - 1, () =>
            run(changeExercises((list) => toggleSupersetWithNext(list, index))),
          ),
          {
            label: 'Remove exercise',
            danger: true,
            onSelect: () => run(changeExercises((list) => removeExercise(list, index))),
          },
        ]}
      />
    </section>
  );
}
