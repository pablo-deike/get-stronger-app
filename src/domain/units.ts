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
