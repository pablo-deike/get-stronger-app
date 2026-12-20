import { exportBackup, currentSchemaVersion, importBackup } from '@/db/backupRepository';
import { updateSettings } from '@/db/settingsRepository';
import { backupFileName, parseBackup, serializeBackup, type BackupError } from '@/domain/backup';
import { platform } from '@/platform';

/** Saves a backup file and remembers when (ST-3). Returns false if the user cancelled. */
export async function saveBackup(): Promise<boolean> {
  const backup = await exportBackup();
  const saved = await platform.saveFile(backupFileName(backup.exportedAt), serializeBackup(backup));
  if (saved) await updateSettings({ lastBackupAt: backup.exportedAt });
  return saved;
}

export async function readBackupFile(file: File) {
  return parseBackup(await file.text(), currentSchemaVersion());
}

export { importBackup };

export const backupErrorMessages: Record<BackupError, string> = {
  not_json: "This file isn't a Get Stronger backup (it can't be read as JSON).",
  not_a_backup: "This file isn't a Get Stronger backup.",
  newer_version: 'This backup comes from a newer version of the app. Update the app first.',
  invalid_data: 'This backup is damaged: some of its data is not valid.',
  missing_exercise: 'This backup is damaged: it uses exercises that are not in it.',
};
