import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SETTINGS,
  daysSinceBackup,
  needsBackup,
  weightStepOf,
  withDefaults,
} from './settings';

const DAY = 24 * 60 * 60 * 1000;

describe('settings', () => {
  it('fills missing values with defaults', () => {
    expect(withDefaults(undefined)).toEqual(DEFAULT_SETTINGS);
    expect(withDefaults({ unit: 'lb' })).toEqual({ ...DEFAULT_SETTINGS, unit: 'lb' });
    expect(DEFAULT_SETTINGS.defaultRestSeconds).toBe(120);
    expect(weightStepOf(DEFAULT_SETTINGS)).toBe(2.5);
    expect(weightStepOf({ ...DEFAULT_SETTINGS, unit: 'lb' })).toBe(5);
  });

  it('counts whole days since the last backup', () => {
    expect(daysSinceBackup(DEFAULT_SETTINGS, 0)).toBeNull();
    expect(daysSinceBackup({ ...DEFAULT_SETTINGS, lastBackupAt: 0 }, 3.5 * DAY)).toBe(3);
  });

  it('nudges after 14 days, counting from the first workout if never backed up', () => {
    expect(needsBackup(DEFAULT_SETTINGS, 100 * DAY)).toBe(false);
    expect(needsBackup(DEFAULT_SETTINGS, 13 * DAY, 0)).toBe(false);
    expect(needsBackup(DEFAULT_SETTINGS, 14 * DAY, 0)).toBe(true);
    const backedUp = { ...DEFAULT_SETTINGS, lastBackupAt: 20 * DAY };
    expect(needsBackup(backedUp, 30 * DAY, 0)).toBe(false);
    expect(needsBackup(backedUp, 34 * DAY, 0)).toBe(true);
  });
});
