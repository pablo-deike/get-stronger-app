import { describe, expect, it } from 'vitest';
import { formatDuration, formatMinutes, formatRelativeDay, formatRest } from './time';

describe('formatRest', () => {
  it('formats m:ss and Off', () => {
    expect(formatRest(0)).toBe('Off');
    expect(formatRest(45)).toBe('0:45');
    expect(formatRest(90)).toBe('1:30');
    expect(formatRest(600)).toBe('10:00');
  });
});

describe('formatDuration', () => {
  it('formats m:ss and h:mm:ss', () => {
    expect(formatDuration(0)).toBe('0:00');
    expect(formatDuration(245_999)).toBe('4:05');
    expect(formatDuration(3_729_000)).toBe('1:02:09');
    expect(formatDuration(-5000)).toBe('0:00');
  });
});

describe('formatMinutes', () => {
  it('rounds to minutes', () => {
    expect(formatMinutes(44.6 * 60000)).toBe('45 min');
    expect(formatMinutes(65 * 60000)).toBe('1 h 05 min');
  });
});

describe('formatRelativeDay', () => {
  const now = new Date(2026, 11, 20, 10, 0).getTime();
  const at = (y: number, m: number, d: number, h = 12) => new Date(y, m, d, h).getTime();

  it('uses calendar days, not 24h windows', () => {
    expect(formatRelativeDay(at(2026, 11, 20, 1), now)).toBe('Today');
    expect(formatRelativeDay(at(2026, 11, 19, 23), now)).toBe('Yesterday');
    expect(formatRelativeDay(at(2026, 11, 16), now)).toBe('4 days ago');
  });

  it('falls back to a date after a week', () => {
    expect(formatRelativeDay(at(2026, 10, 2), now)).toMatch(/2/);
    expect(formatRelativeDay(at(2025, 10, 2), now)).toMatch(/2025/);
  });
});
