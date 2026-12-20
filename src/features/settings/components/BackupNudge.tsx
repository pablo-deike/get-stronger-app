import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router';
import { firstWorkoutAt } from '@/db/backupRepository';
import { daysSinceBackup, needsBackup } from '@/domain/settings';
import { useNow } from '@/lib/useNow';
import { useSettings } from '../settingsContext';

/** Reminds to back up when the last backup is two weeks old (ST-5). */
export function BackupNudge() {
  const settings = useSettings();
  const first = useLiveQuery(firstWorkoutAt);
  const now = useNow(60_000);
  if (!needsBackup(settings, now, first)) return null;
  const days = daysSinceBackup(settings, now);
  return (
    <Link
      to="/settings"
      aria-label="Backup reminder"
      className="bg-surface border-warmup/40 mb-4 flex items-center gap-3 rounded-2xl border p-4"
    >
      <span className="flex-1 text-sm">
        {days === null ? "You haven't backed up yet." : `Last backup was ${days} days ago.`} Your
        workouts only live on this phone.
      </span>
      <span className="text-warmup shrink-0 font-semibold">Back up</span>
    </Link>
  );
}
