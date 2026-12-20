import type { WeightUnit } from '@/domain/units';

/** The user's display unit. Fixed to kg until the settings screen exists (M6). */
export function useWeightUnit(): WeightUnit {
  return 'kg';
}
