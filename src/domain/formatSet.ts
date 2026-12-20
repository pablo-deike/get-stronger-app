import { setLabels, type SetLike } from './exerciseList';
import { formatWeight, type WeightUnit } from './units';
import type { SetValues } from './workout';

/** "80×8", "+10×8" (bodyweight with added weight), "12 reps" (bodyweight only). */
export function formatSetValues(values: SetValues, unit: WeightUnit, bodyweight: boolean): string {
  const reps = values.reps ?? '—';
  if (values.weightKg === undefined) return bodyweight ? `${reps} reps` : `—×${reps}`;
  return `${bodyweight ? '+' : ''}${formatWeight(values.weightKg, unit)}×${reps}`;
}

/** One exercise's sets on a line: "W 60×10 · 100×5 · 100×5 · D 80×8". */
export function formatSetLine(
  sets: readonly (SetValues & SetLike)[],
  unit: WeightUnit,
  bodyweight: boolean,
): string {
  const labels = setLabels(sets);
  return sets
    .map((s, i) => {
      const label = labels[i];
      const prefix = label === 'W' || label === 'D' ? `${label} ` : '';
      return prefix + formatSetValues(s, unit, bodyweight);
    })
    .join(' · ');
}
