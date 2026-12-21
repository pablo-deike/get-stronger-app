import { useEffect } from 'react';
import { REST_ADJUST_SECONDS, remainingFraction, remainingMs } from '@/domain/restTimer';
import { formatDuration } from '@/lib/time';
import { useNow } from '@/lib/useNow';
import { platform } from '@/platform';
import { useRestTimer } from '../hooks/useRestTimer';
import { adjustRestTimer, alertPrefs, stopRestTimer } from '../restTimerActions';

/** How long "Rest over" stays visible, and how late an end may be noticed and still alert. */
const OVER_VISIBLE_MS = 4000;

export function RestTimerBar() {
  const timer = useRestTimer();
  const now = useNow(250);
  const endsAt = timer?.endsAt;
  const over = endsAt !== undefined && now >= endsAt;

  // Fires once per timer when it runs out (RT-4), then clears it.
  useEffect(() => {
    if (!over || endsAt === undefined) return;
    const late = Date.now() - endsAt > OVER_VISIBLE_MS;
    if (!late) void alertPrefs().then((prefs) => platform.alertInApp(prefs));
    const id = setTimeout(() => void stopRestTimer(endsAt), late ? 0 : OVER_VISIBLE_MS);
    return () => clearTimeout(id);
  }, [over, endsAt]);

  if (!timer) return null;

  if (over) {
    return (
      <button
        type="button"
        aria-label="Rest timer"
        onClick={() => void stopRestTimer(timer.endsAt)}
        className="bg-accent text-on-accent min-h-12 w-full px-4 text-left font-bold"
      >
        Rest over · tap to dismiss
      </button>
    );
  }

  const step = REST_ADJUST_SECONDS;
  const small = 'bg-surface-raised min-h-10 rounded-lg px-3 text-sm font-semibold';
  return (
    <div role="timer" aria-label="Rest timer" className="bg-surface relative overflow-hidden">
      <div
        aria-hidden
        className="bg-accent/25 absolute inset-y-0 left-0 transition-[width] duration-200"
        style={{ width: `${remainingFraction(timer, now) * 100}%` }}
      />
      <div className="relative flex min-h-12 items-center gap-2 px-4">
        <span className="text-muted text-sm">Rest</span>
        <span
          className="font-display flex-1 text-2xl font-bold tabular-nums"
          aria-label="Rest remaining"
        >
          {formatDuration(remainingMs(timer, now) + 999)}
        </span>
        <button type="button" className={small} onClick={() => void adjustRestTimer(-step)}>
          −{step}s
        </button>
        <button type="button" className={small} onClick={() => void adjustRestTimer(step)}>
          +{step}s
        </button>
        <button type="button" className={small} onClick={() => void stopRestTimer()}>
          Skip
        </button>
      </div>
    </div>
  );
}
