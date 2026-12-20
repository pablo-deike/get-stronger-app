import { describe, expect, it } from 'vitest';
import { formatSetLine, formatSetValues } from './formatSet';

describe('formatSetValues', () => {
  it('formats weighted, added-weight and bodyweight sets', () => {
    expect(formatSetValues({ weightKg: 82.5, reps: 8 }, 'kg', false)).toBe('82.5×8');
    expect(formatSetValues({ weightKg: 10, reps: 8 }, 'kg', true)).toBe('+10×8');
    expect(formatSetValues({ reps: 12 }, 'kg', true)).toBe('12 reps');
    expect(formatSetValues({ weightKg: 20, reps: 5 }, 'lb', false)).toBe('44.09×5');
  });
});

describe('formatSetLine', () => {
  it('marks warm-ups and drop sets', () => {
    const sets = [
      { kind: 'warmup' as const, weightKg: 60, reps: 10 },
      { kind: 'working' as const, weightKg: 100, reps: 5 },
      { kind: 'drop' as const, weightKg: 80, reps: 8 },
    ];
    expect(formatSetLine(sets, 'kg', false)).toBe('W 60×10 · 100×5 · D 80×8');
  });
});
