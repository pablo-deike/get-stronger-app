export type WeightUnit = 'kg' | 'lb';

export const KG_PER_LB = 0.45359237;

/** Weights are stored in kg at full precision; convert only for display/input. */
export function kgToUnit(kg: number, unit: WeightUnit): number {
  return unit === 'kg' ? kg : kg / KG_PER_LB;
}

export function unitToKg(value: number, unit: WeightUnit): number {
  return unit === 'kg' ? value : value * KG_PER_LB;
}

/** Display string without unit: 82.5, 80, 45 ("" for no value). */
export function formatWeight(kg: number | undefined, unit: WeightUnit): string {
  if (kg === undefined) return '';
  return String(Math.round(kgToUnit(kg, unit) * 100) / 100);
}

/**
 * Parses a non-negative decimal typed by the user. Accepts a comma as the
 * decimal separator (common on European keyboards).
 * Returns `undefined` for empty input and `null` for invalid input.
 */
export function parseDecimal(text: string): number | undefined | null {
  const t = text.trim().replace(',', '.');
  if (t === '') return undefined;
  if (!/^\d*\.?\d*$/.test(t) || t === '.') return null;
  return Number(t);
}

/** Parses a non-negative whole number; `undefined` if empty, `null` if invalid. */
export function parseWholeNumber(text: string): number | undefined | null {
  const t = text.trim();
  if (t === '') return undefined;
  return /^\d+$/.test(t) ? Number(t) : null;
}

/** Weight step choices per unit (ST-6). */
export const WEIGHT_STEPS: Record<WeightUnit, readonly number[]> = {
  kg: [0.5, 1, 1.25, 2, 2.5, 5],
  lb: [1, 2.5, 5, 10],
};

/**
 * Moves a weight to the next multiple of the step, up or down, in the display
 * unit: 80 → 82.5 kg, but an odd 81 kg → 82.5 or 80, and 176.37 lb → 177.5,
 * so plates always add up. Never goes below zero.
 */
export function stepWeight(kg: number, direction: 1 | -1, step: number, unit: WeightUnit): number {
  const steps = kgToUnit(kg, unit) / step;
  const nearest = Math.round(steps);
  // Treat values within rounding noise of a multiple as on it.
  const onMultiple = Math.abs(steps - nearest) < 1e-6;
  const target =
    direction === 1
      ? (onMultiple ? nearest : Math.floor(steps)) + 1
      : (onMultiple ? nearest : Math.ceil(steps)) - 1;
  const next = Math.max(0, Math.round(target * step * 100) / 100);
  return unitToKg(next, unit);
}
