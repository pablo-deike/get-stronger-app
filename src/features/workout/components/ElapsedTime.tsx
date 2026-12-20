import { formatDuration } from '@/lib/time';
import { useNow } from '@/lib/useNow';

/** Isolated so only this text re-renders every second. */
export function ElapsedTime({ since }: { since: number }) {
  const now = useNow(1000);
  return <span className="tabular-nums">{formatDuration(now - since)}</span>;
}
