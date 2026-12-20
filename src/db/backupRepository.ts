import { BACKUP_APP, type Backup } from '@/domain/backup';
import { db } from './database';
import { getSettings } from './settingsRepository';

export const currentSchemaVersion = () => db.verno;

/** Everything the user created, as one snapshot. */
export async function exportBackup(now = Date.now()): Promise<Backup> {
  return db.transaction('r', [db.exercises, db.templates, db.workouts, db.kv], async () => ({
    app: BACKUP_APP,
    schemaVersion: db.verno,
    exportedAt: now,
    exercises: await db.exercises.toArray(),
    templates: await db.templates.toArray(),
    workouts: await db.workouts.toArray(),
    settings: await getSettings(),
  }));
}

/**
 * Replaces all data with the backup, all or nothing (ST-4). The running rest
 * timer is dropped; the date of the last backup is kept, as it describes this
 * phone rather than the file.
 */
export async function importBackup(backup: Backup): Promise<void> {
  await db.transaction('rw', [db.exercises, db.templates, db.workouts, db.kv], async () => {
    const { lastBackupAt } = await getSettings();
    await Promise.all([db.exercises.clear(), db.templates.clear(), db.workouts.clear()]);
    await db.kv.clear();
    await db.exercises.bulkAdd(backup.exercises);
    await db.templates.bulkAdd(backup.templates);
    await db.workouts.bulkAdd(backup.workouts);
    await db.kv.put({ key: 'settings', value: { ...backup.settings, lastBackupAt } });
  });
}

/** Oldest finished workout, for the backup nudge. */
export async function firstWorkoutAt(): Promise<number | undefined> {
  const first = await db.workouts
    .orderBy('startedAt')
    .filter((w) => w.status === 'finished')
    .first();
  return first?.startedAt;
}
