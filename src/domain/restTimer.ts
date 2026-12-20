/** A running rest countdown. Timestamp-based so it survives backgrounding (RT-3). */
export type RestTimer = {
  endsAt: number;
  /** Total length, for the progress bar; grows/shrinks with ±15 s. */
  durationSeconds: number;
  /** Shown in the notification, e.g. the exercise just done. */
  label: string;
};

export const REST_ADJUST_SECONDS = 15;

/** `null` when rest is off (0 s). */
export function startRest(now: number, seconds: number, label: string): RestTimer | null {
  if (seconds <= 0) return null;
  return { endsAt: now + seconds * 1000, durationSeconds: seconds, label };
}

/** Adds (or removes) time; returns `null` if that ends the rest. */
export function adjustRest(timer: RestTimer, deltaSeconds: number, now: number): RestTimer | null {
  const endsAt = timer.endsAt + deltaSeconds * 1000;
  if (endsAt <= now) return null;
  return { ...timer, endsAt, durationSeconds: Math.max(1, timer.durationSeconds + deltaSeconds) };
}

export function remainingMs(timer: RestTimer, now: number): number {
  return Math.max(0, timer.endsAt - now);
}

/** Fraction of the rest still left, 1 → 0. */
export function remainingFraction(timer: RestTimer, now: number): number {
  return Math.min(1, remainingMs(timer, now) / (timer.durationSeconds * 1000));
}
