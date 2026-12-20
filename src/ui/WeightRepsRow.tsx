import { useState } from 'react';
import {
  formatWeight,
  parseDecimal,
  parseWholeNumber,
  unitToKg,
  type WeightUnit,
} from '@/domain/units';
import { cx } from '@/lib/cx';
import { ActionSheet } from './ActionSheet';
import { NumberInput } from './NumberInput';

export type WeightReps = { weightKg?: number; reps?: number };

type WeightRepsRowProps = {
  value: WeightReps;
  isWarmup: boolean;
  label: string;
  unit: WeightUnit;
  /** Describes the fields for screen readers and tests, e.g. "target weight". */
  fieldPrefix?: string;
  onChange: (value: WeightReps) => void;
  onToggleWarmup: () => void;
  onRemove: () => void;
};

/** A set label (with warm-up / delete menu) plus weight and reps inputs. */
export function WeightRepsRow(props: WeightRepsRowProps) {
  const { value, isWarmup, label, unit, fieldPrefix = '', onChange } = props;
  const [menuOpen, setMenuOpen] = useState(false);
  const parseWeight = (t: string) => {
    const v = parseDecimal(t);
    return v === null || v === undefined ? v : unitToKg(v, unit);
  };

  return (
    <div className="grid grid-cols-[3rem_1fr_1fr] items-center gap-2">
      <button
        type="button"
        aria-label={`Set ${label} options`}
        onClick={() => setMenuOpen(true)}
        className={cx(
          'bg-surface-raised h-10 rounded-lg font-bold',
          isWarmup ? 'text-warmup' : 'text-text',
        )}
      >
        {label}
      </button>
      <NumberInput
        label={`Set ${label} ${fieldPrefix}weight`}
        value={value.weightKg}
        parse={parseWeight}
        format={(kg) => formatWeight(kg, unit)}
        decimal
        stepFrom={null}
        placeholder="—"
        onChange={(weightKg) => onChange({ ...value, weightKg })}
      />
      <NumberInput
        label={`Set ${label} ${fieldPrefix}reps`}
        value={value.reps}
        parse={parseWholeNumber}
        format={String}
        placeholder="—"
        onChange={(reps) => onChange({ ...value, reps })}
      />
      <ActionSheet
        open={menuOpen}
        title={`Set ${label}`}
        onClose={() => setMenuOpen(false)}
        actions={[
          {
            label: isWarmup ? 'Mark as working set' : 'Mark as warm-up',
            onSelect: props.onToggleWarmup,
          },
          { label: 'Delete set', onSelect: props.onRemove, danger: true },
        ]}
      />
    </div>
  );
}
