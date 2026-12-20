import { useState } from 'react';
import type { Exercise } from '@/domain/exercise';
import {
  addSet,
  moveExercise,
  removeExercise,
  removeSet,
  setLabels,
  setRest,
  setKind,
  toggleSupersetWithNext,
  updateSet,
  type SupersetPosition,
} from '@/domain/exerciseList';
import { newTemplateSet, type TemplateExercise } from '@/domain/template';
import type { WeightUnit } from '@/domain/units';
import { ActionSheet } from '@/ui/ActionSheet';
import { Button } from '@/ui/Button';
import { RestSelect } from '@/ui/RestSelect';
import { supersetAction, supersetCardClass } from '@/ui/supersetStyle';
import { SupersetTag } from '@/ui/SupersetTag';
import { cx } from '@/lib/cx';
import { WeightRepsRow } from '@/ui/WeightRepsRow';

type Update = (fn: (exercises: TemplateExercise[]) => TemplateExercise[]) => void;

type TemplateExerciseCardProps = {
  entry: TemplateExercise;
  index: number;
  count: number;
  exercise: Exercise | undefined;
  superset: SupersetPosition;
  unit: WeightUnit;
  update: Update;
};

export function TemplateExerciseCard(props: TemplateExerciseCardProps) {
  const { entry, index, count, exercise, superset, unit, update } = props;
  const [menuOpen, setMenuOpen] = useState(false);
  const labels = setLabels(entry.sets);
  const name = exercise?.name ?? 'Unknown exercise';
  const weightHeader = exercise?.trackingType === 'bodyweight' ? `+${unit}` : unit;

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
          onChange={(seconds) => update((list) => setRest(list, index, seconds))}
        />
      )}

      <div className="text-muted grid grid-cols-[3rem_1fr_1fr] gap-2 text-center text-xs font-semibold uppercase">
        <span>Set</span>
        <span>{weightHeader}</span>
        <span>Reps</span>
      </div>
      {entry.sets.map((set, setIndex) => (
        <WeightRepsRow
          key={setIndex}
          value={{ weightKg: set.targetWeightKg, reps: set.targetReps }}
          kind={set.kind}
          label={labels[setIndex] ?? ''}
          unit={unit}
          fieldPrefix="target "
          onChange={(v) =>
            update((list) =>
              updateSet(list, index, setIndex, (s) => ({
                ...s,
                targetWeightKg: v.weightKg,
                targetReps: v.reps,
              })),
            )
          }
          onKindChange={(kind) => update((list) => setKind(list, index, setIndex, kind))}
          onRemove={() => update((list) => removeSet(list, index, setIndex))}
        />
      ))}
      <Button
        variant="secondary"
        className="min-h-10"
        onClick={() => update((list) => addSet(list, index, newTemplateSet))}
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
            onSelect: () => update((list) => moveExercise(list, index, index - 1)),
          },
          {
            label: 'Move down',
            disabled: index === count - 1,
            onSelect: () => update((list) => moveExercise(list, index, index + 1)),
          },
          supersetAction(entry.supersetWithNext === true, index === count - 1, () =>
            update((list) => toggleSupersetWithNext(list, index)),
          ),
          {
            label: 'Remove exercise',
            danger: true,
            onSelect: () => update((list) => removeExercise(list, index)),
          },
        ]}
      />
    </section>
  );
}
