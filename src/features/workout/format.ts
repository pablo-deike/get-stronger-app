import { formatWeight, type WeightUnit } from '@/domain/units';
import type { SetValues } from '@/domain/workout';

/** "80×8", "+10×8" (bodyweight with added weight), "12 reps" (bodyweight only). */
export function formatSetValues(values: SetValues, unit: WeightUnit, bodyweight: boolean): string {
  const reps = values.reps ?? '—';
  if (values.weightKg === undefined) return bodyweight ? `${reps} reps` : `—×${reps}`;
  return `${bodyweight ? '+' : ''}${formatWeight(values.weightKg, unit)}×${reps}`;
}
