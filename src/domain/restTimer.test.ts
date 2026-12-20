import { describe, expect, it } from 'vitest';
import { adjustRest, remainingFraction, remainingMs, startRest } from './restTimer';

describe('rest timer', () => {
  const t = startRest(1000, 90, 'Bench');

  it('starts from now, or not at all when rest is off', () => {
    expect(t).toEqual({ endsAt: 91_000, durationSeconds: 90, label: 'Bench' });
    expect(startRest(1000, 0, 'x')).toBeNull();
  });

  it('adds and removes time', () => {
    if (!t) throw new Error('expected timer');
    expect(adjustRest(t, 15, 2000)).toEqual({
      endsAt: 106_000,
      durationSeconds: 105,
      label: 'Bench',
    });
    expect(adjustRest(t, -15, 2000)?.endsAt).toBe(76_000);
  });

  it('ends when removing more time than is left', () => {
    if (!t) throw new Error('expected timer');
    expect(adjustRest(t, -15, 80_000)).toBeNull();
  });

  it('reports remaining time and fraction, never negative', () => {
    if (!t) throw new Error('expected timer');
    expect(remainingMs(t, 46_000)).toBe(45_000);
    expect(remainingFraction(t, 46_000)).toBe(0.5);
    expect(remainingMs(t, 999_999)).toBe(0);
    expect(remainingFraction(t, 0)).toBe(1);
  });
});
