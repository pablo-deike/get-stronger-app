import { useRef, useState } from 'react';
import type { Backup } from '@/domain/backup';
import { summarizeBackup } from '@/domain/backup';
import { daysSinceBackup } from '@/domain/settings';
import { useNow } from '@/lib/useNow';
import { Button } from '@/ui/Button';
import { ConfirmDialog } from '@/ui/ConfirmDialog';
import { backupErrorMessages, importBackup, readBackupFile, saveBackup } from '../backupActions';
import { useSettings } from '../settingsContext';
import { SettingsSection } from './SettingsSection';

type Notice = { title: string; message: string };

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
const date = (ts: number) =>
  new Date(ts).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

function lastBackupText(days: number | null) {
  if (days === null) return 'Never backed up';
  if (days === 0) return 'Last backup: today';
  return `Last backup: ${plural(days, 'day')} ago`;
}

function restoreMessage(backup: Backup) {
  const s = summarizeBackup(backup);
  const range =
    s.firstWorkoutAt !== undefined && s.lastWorkoutAt !== undefined
      ? ` (${date(s.firstWorkoutAt)} – ${date(s.lastWorkoutAt)})`
      : '';
  return (
    `Backup from ${date(s.exportedAt)}: ${plural(s.workouts, 'workout')}${range}, ` +
    `${plural(s.templates, 'template')}, ${plural(s.customExercises, 'custom exercise')}. ` +
    'Everything on this phone will be replaced by it.'
  );
}

/** Export and import of all data (ST-3, ST-4, ST-5). */
export function BackupSection() {
  const settings = useSettings();
  const now = useNow(60_000);
  const fileInput = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<Backup | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [busy, setBusy] = useState(false);

  const run = async (task: () => Promise<Notice | null>) => {
    setBusy(true);
    try {
      setNotice(await task());
    } catch {
      setNotice({ title: 'Something went wrong', message: 'Your data was not changed.' });
    } finally {
      setBusy(false);
    }
  };

  const onFile = (file: File | undefined) => {
    if (!file) return;
    void run(async () => {
      const result = await readBackupFile(file);
      if (result.ok) {
        setPending(result.backup);
        return null;
      }
      return { title: "Can't restore this file", message: backupErrorMessages[result.error] };
    });
  };

  return (
    <>
      <SettingsSection title="Backup">
        <p className="text-muted px-4 py-3 text-sm">
          {lastBackupText(daysSinceBackup(settings, now))}. Your data lives only on this phone: keep
          a backup somewhere safe.
        </p>
        <div className="flex flex-col gap-2 p-3">
          <Button
            disabled={busy}
            onClick={() =>
              void run(async () => {
                await saveBackup();
                return null;
              })
            }
          >
            Export backup
          </Button>
          <Button variant="secondary" disabled={busy} onClick={() => fileInput.current?.click()}>
            Restore from backup
          </Button>
          <input
            ref={fileInput}
            type="file"
            accept="application/json,.json"
            aria-label="Backup file"
            className="hidden"
            onChange={(e) => {
              onFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </div>
      </SettingsSection>

      <ConfirmDialog
        open={pending !== null}
        title="Replace all data?"
        message={pending ? restoreMessage(pending) : ''}
        confirmLabel="Replace"
        danger
        onConfirm={() => {
          const backup = pending;
          setPending(null);
          if (backup) {
            void run(async () => {
              await importBackup(backup);
              return { title: 'Backup restored', message: 'Your workouts are back.' };
            });
          }
        }}
        onCancel={() => setPending(null)}
      />
      <ConfirmDialog
        open={notice !== null}
        title={notice?.title ?? ''}
        message={notice?.message ?? ''}
        confirmLabel="OK"
        cancelLabel={null}
        onConfirm={() => setNotice(null)}
        onCancel={() => setNotice(null)}
      />
    </>
  );
}
