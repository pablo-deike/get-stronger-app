import { DEFAULT_REST_SECONDS } from './exerciseList';
import type { WeightUnit } from './units';

export type Settings = {
  unit: WeightUnit;
  defaultRestSeconds: number;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  /** Weight step for the −/+ buttons, per unit so switching units keeps round steps. */
  weightStepKg: number;
  weightStepLb: number;
  lastBackupAt?: number;
};

export const DEFAULT_SETTINGS: Settings = {
  unit: 'kg',
  defaultRestSeconds: DEFAULT_REST_SECONDS,
  soundEnabled: true,
  vibrationEnabled: true,
  weightStepKg: 2.5,
  weightStepLb: 5,
};

/** Fills settings added after the stored copy was written. */
export function withDefaults(stored: Partial<Settings> | undefined): Settings {
  return { ...DEFAULT_SETTINGS, ...stored };
}

export const BACKUP_NUDGE_DAYS = 14;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Whole days since the last backup, `null` if there never was one. */
export function daysSinceBackup(settings: Settings, now: number): number | null {
  if (settings.lastBackupAt === undefined) return null;
  return Math.max(0, Math.floor((now - settings.lastBackupAt) / DAY_MS));
}

/**
 * Nudge once there is something worth losing: a logged workout and no backup
 * in the last two weeks (ST-5).
 */
export function needsBackup(settings: Settings, now: number, firstWorkoutAt?: number): boolean {
  if (firstWorkoutAt === undefined) return false;
  const since = settings.lastBackupAt ?? firstWorkoutAt;
  return now - since >= BACKUP_NUDGE_DAYS * DAY_MS;
}

/** The step for the current unit. */
export function weightStepOf(settings: Settings): number {
  return settings.unit === 'kg' ? settings.weightStepKg : settings.weightStepLb;
}
