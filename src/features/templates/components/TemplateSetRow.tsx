import { useState } from 'react';
import type { TemplateSet } from '@/domain/template';
import {
  formatWeight,
  parseDecimal,
  parseWholeNumber,
  unitToKg,
  type WeightUnit,
} from '@/domain/units';
import { cx } from '@/lib/cx';
import { ActionSheet } from '@/ui/ActionSheet';
import { NumberInput } from '@/ui/NumberInput';

type TemplateSetRowProps = {
  set: TemplateSet;
  label: string;
  unit: WeightUnit;
  onChange: (set: TemplateSet) => void;
  onToggleWarmup: () => void;
  onRemove: () => void;
};

export function TemplateSetRow(props: TemplateSetRowProps) {
  const { set, label, unit, onChange } = props;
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
          set.isWarmup ? 'text-warmup' : 'text-text',
        )}
      >
        {label}
      </button>
      <NumberInput
        label={`Set ${label} target weight`}
        value={set.targetWeightKg}
        parse={parseWeight}
        format={(kg) => formatWeight(kg, unit)}
        decimal
        placeholder="—"
        onChange={(targetWeightKg) => onChange({ ...set, targetWeightKg })}
      />
      <NumberInput
        label={`Set ${label} target reps`}
        value={set.targetReps}
        parse={parseWholeNumber}
        format={String}
        placeholder="—"
        onChange={(targetReps) => onChange({ ...set, targetReps })}
      />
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
