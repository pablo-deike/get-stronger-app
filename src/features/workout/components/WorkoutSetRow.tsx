import { useState } from 'react';
import {
  formatWeight,
  parseDecimal,
  parseWholeNumber,
  unitToKg,
  type WeightUnit,
} from '@/domain/units';
import type { SetValues, WorkoutSet } from '@/domain/workout';
import { cx } from '@/lib/cx';
import { ActionSheet } from '@/ui/ActionSheet';
import { NumberInput } from '@/ui/NumberInput';
import { formatSetValues } from '@/domain/formatSet';

export const SET_GRID =
  'grid grid-cols-[2.5rem_minmax(0,1fr)_4.5rem_4rem_2.75rem] items-center gap-2';

type WorkoutSetRowProps = {
  set: WorkoutSet;
  label: string;
  previous: SetValues | undefined;
  unit: WeightUnit;
  bodyweight: boolean;
  /** Which input to flag after a failed ✓ (e.g. reps missing). */
  missing: 'weight' | 'reps' | null;
  onChange: (values: SetValues) => void;
  onToggleComplete: () => void;
  onToggleWarmup: () => void;
  onRemove: () => void;
};

export function WorkoutSetRow(props: WorkoutSetRowProps) {
  const { set, label, previous, unit, bodyweight, missing, onChange } = props;
  const [menuOpen, setMenuOpen] = useState(false);
  const parseWeight = (t: string) => {
    const v = parseDecimal(t);
    return v === null || v === undefined ? v : unitToKg(v, unit);
  };
  const missingRing = 'ring-danger ring-2';

  return (
    <div
      className={cx(SET_GRID, '-mx-1 rounded-lg px-1 py-0.5', set.completed && 'bg-success/15')}
      data-completed={set.completed}
    >
      <button
        type="button"
        aria-label={`Set ${label} options`}
        onClick={() => setMenuOpen(true)}
        className={cx(
          'h-10 rounded-lg font-bold',
          set.completed ? 'text-success' : 'bg-surface-raised',
          set.isWarmup && !set.completed && 'text-warmup',
        )}
      >
        {label}
      </button>
      <button
        type="button"
        aria-label={`Set ${label} previous`}
        disabled={!previous}
        onClick={() => previous && onChange(previous)}
        className="text-muted h-10 truncate text-center text-sm"
      >
        {previous ? formatSetValues(previous, unit, bodyweight) : '—'}
      </button>
      <NumberInput
        label={`Set ${label} weight`}
        value={set.weightKg}
        parse={parseWeight}
        format={(kg) => formatWeight(kg, unit)}
        decimal
        stepFrom={previous?.weightKg ?? null}
        placeholder={previous?.weightKg !== undefined ? formatWeight(previous.weightKg, unit) : ''}
        onChange={(weightKg) => onChange({ weightKg, reps: set.reps })}
        className={cx(missing === 'weight' && missingRing)}
      />
      <NumberInput
        label={`Set ${label} reps`}
        value={set.reps}
        parse={parseWholeNumber}
        format={String}
        placeholder={previous?.reps !== undefined ? String(previous.reps) : ''}
        onChange={(reps) => onChange({ weightKg: set.weightKg, reps })}
        className={cx(missing === 'reps' && missingRing)}
      />
      <button
        type="button"
        aria-label={`Complete set ${label}`}
        aria-pressed={set.completed}
        onClick={props.onToggleComplete}
        className={cx(
          'flex h-10 items-center justify-center rounded-lg text-lg font-bold',
          set.completed ? 'bg-success text-bg' : 'bg-surface-raised text-muted',
        )}
      >
        ✓
      </button>
      <ActionSheet
        open={menuOpen}
        title={`Set ${label}`}
        onClose={() => setMenuOpen(false)}
        actions={[
          {
            label: set.isWarmup ? 'Mark as working set' : 'Mark as warm-up',
            onSelect: props.onToggleWarmup,
          },
          { label: 'Delete set', onSelect: props.onRemove, danger: true },
        ]}
      />
    </div>
  );
}
