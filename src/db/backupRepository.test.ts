import { describe, expect, it } from 'vitest';
import { parseBackup, serializeBackup } from '@/domain/backup';
import './testSetup';
import {
  currentSchemaVersion,
  exportBackup,
  firstWorkoutAt,
  importBackup,
} from './backupRepository';
import { db } from './database';
import { getValue, setValue } from './keyValue';
import { getSettings, updateSettings } from './settingsRepository';
import { saveTemplate } from './templateRepository';
import { finishActiveWorkout, startWorkout, updateActiveWorkout } from './workoutRepository';

async function logWorkout() {
  await startWorkout();
  await updateActiveWorkout((w) => ({
    ...w,
    exercises: [
      {
        exerciseId: 'seed:barbell-bench-press',
        restSeconds: 90,
        sets: [{ kind: 'working', weightKg: 80, reps: 5, completed: true }],
      },
    ],
  }));
  return finishActiveWorkout();
}

describe('settings repository', () => {
  it('returns defaults, then merges changes', async () => {
    expect((await getSettings()).unit).toBe('kg');
    await updateSettings({ unit: 'lb' });
    await updateSettings({ defaultRestSeconds: 60 });
    expect(await getSettings()).toMatchObject({
      unit: 'lb',
      defaultRestSeconds: 60,
      soundEnabled: true,
    });
  });
});

describe('backup repository', () => {
  it('exports everything and restores it into an empty database', async () => {
    await saveTemplate({
      name: 'Push',
      exercises: [
        { exerciseId: 'seed:barbell-bench-press', restSeconds: 90, sets: [{ kind: 'working' }] },
      ],
    });
    const workout = await logWorkout();
    await updateSettings({ unit: 'lb' });
    const text = serializeBackup(await exportBackup(123));

    await db.workouts.clear();
    await db.templates.clear();
    await db.exercises.clear();
    await updateSettings({ unit: 'kg', lastBackupAt: 999 });
    await setValue('restTimer', { endsAt: 1, durationSeconds: 1, label: 'x' });

    const parsed = parseBackup(text, currentSchemaVersion());
    if (!parsed.ok) throw new Error(parsed.error);
    await importBackup(parsed.backup);

    expect(await db.workouts.get(workout.id)).toEqual(workout);
    expect((await db.templates.toArray()).map((t) => t.name)).toEqual(['Push']);
    expect(await db.exercises.count()).toBeGreaterThan(50);
    expect(await getSettings()).toMatchObject({ unit: 'lb', lastBackupAt: 999 });
    expect(await getValue('restTimer')).toBeUndefined();
    expect(await db.workouts.where('exerciseIds').equals('seed:barbell-bench-press').count()).toBe(
      1,
    );
  });

  it('leaves the data untouched if the import fails', async () => {
    const workout = await logWorkout();
    const backup = await exportBackup();
    const broken = { ...backup, workouts: [...backup.workouts, ...backup.workouts] }; // duplicate ids
    await expect(importBackup(broken)).rejects.toThrow();
    expect(await db.workouts.get(workout.id)).toEqual(workout);
    expect(await db.exercises.count()).toBeGreaterThan(50);
  });

  it('finds the first finished workout', async () => {
    expect(await firstWorkoutAt()).toBeUndefined();
    const workout = await logWorkout();
    expect(await firstWorkoutAt()).toBe(workout.startedAt);
  });
});
