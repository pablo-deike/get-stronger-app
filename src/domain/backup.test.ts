import { describe, expect, it } from 'vitest';
import {
  backupFileName,
  parseBackup,
  serializeBackup,
  summarizeBackup,
  type Backup,
} from './backup';
import type { Exercise } from './exercise';
import { DEFAULT_SETTINGS } from './settings';

const exercise = (id: string, isCustom = false): Exercise => ({
  id,
  name: id,
  bodyPart: 'chest',
  equipment: 'barbell',
  trackingType: 'weight_reps',
  isCustom,
  archived: false,
  createdAt: 1,
});

const backup: Backup = {
  app: 'get-stronger',
  schemaVersion: 3,
  exportedAt: 500,
  exercises: [exercise('bench'), exercise('mine', true)],
  templates: [
    {
      id: 't',
      name: 'Push',
      createdAt: 1,
      updatedAt: 2,
      exerciseIds: ['bench'],
      exercises: [{ exerciseId: 'bench', restSeconds: 90, sets: [{ kind: 'working' }] }],
    },
  ],
  workouts: [100, 300].map((startedAt) => ({
    id: `w${startedAt}`,
    name: 'Push',
    status: 'finished' as const,
    startedAt,
    finishedAt: startedAt + 1,
    exerciseIds: ['mine'],
    exercises: [
      {
        exerciseId: 'mine',
        restSeconds: 60,
        sets: [{ kind: 'working', weightKg: 20, reps: 5, completed: true }],
      },
    ],
  })),
  settings: { ...DEFAULT_SETTINGS, unit: 'lb' },
};

const parse = (value: unknown, version = 3) => parseBackup(JSON.stringify(value), version);
const errorOf = (value: unknown) => {
  const result = parse(value);
  return result.ok ? null : result.error;
};

describe('backup', () => {
  it('round-trips through JSON', () => {
    expect(parseBackup(serializeBackup(backup), 3)).toEqual({ ok: true, backup });
  });

  it('rebuilds derived exercise ids instead of trusting the file', () => {
    const tampered = { ...backup, templates: [{ ...backup.templates[0], exerciseIds: ['x'] }] };
    const result = parse(tampered);
    expect(result.ok && result.backup.templates[0]?.exerciseIds).toEqual(['bench']);
  });

  it('fills missing settings with defaults', () => {
    const result = parse({ ...backup, settings: undefined });
    expect(result.ok && result.backup.settings).toEqual(DEFAULT_SETTINGS);
  });

  it('rejects files that are not usable backups', () => {
    expect(parseBackup('{oops', 3)).toEqual({ ok: false, error: 'not_json' });
    expect(errorOf({ hello: 1 })).toBe('not_a_backup');
    expect(errorOf([])).toBe('not_a_backup');
    expect(parse(backup, 2)).toEqual({ ok: false, error: 'newer_version' });
    expect(errorOf({ ...backup, workouts: [{ id: 1 }] })).toBe('invalid_data');
    expect(errorOf({ ...backup, exercises: [{ ...exercise('x'), bodyPart: 'toes' }] })).toBe(
      'invalid_data',
    );
    const negativeReps = structuredClone(backup);
    const set = negativeReps.workouts[0]?.exercises[0]?.sets[0];
    if (set) set.reps = -1;
    expect(errorOf(negativeReps)).toBe('invalid_data');
    expect(errorOf({ ...backup, exercises: [exercise('bench')] })).toBe('missing_exercise');
  });

  it('upgrades backups made before set kinds (schema 2)', () => {
    const old = structuredClone(backup) as unknown as {
      schemaVersion: number;
      workouts: { exercises: { sets: Record<string, unknown>[] }[] }[];
      templates: { exercises: { sets: Record<string, unknown>[] }[] }[];
    };
    old.schemaVersion = 2;
    for (const doc of [...old.workouts, ...old.templates]) {
      for (const e of doc.exercises) {
        for (const set of e.sets) {
          set.isWarmup = set.kind === 'warmup';
          delete set.kind;
        }
      }
    }
    const result = parse(old);
    expect(result.ok && result.backup.workouts).toEqual(backup.workouts);
    expect(result.ok && result.backup.templates).toEqual(backup.templates);
  });

  it('summarizes what would be restored', () => {
    expect(summarizeBackup(backup)).toEqual({
      exportedAt: 500,
      workouts: 2,
      templates: 1,
      customExercises: 1,
      firstWorkoutAt: 100,
      lastWorkoutAt: 300,
    });
  });

  it('names the file by date', () => {
    expect(backupFileName(new Date(2026, 0, 5).getTime())).toBe(
      'get-stronger-backup-2026-01-05.json',
    );
  });
});
