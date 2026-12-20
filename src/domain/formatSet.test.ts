import { describe, expect, it } from 'vitest';
import { formatSetValues } from './formatSet';

describe('formatSetValues', () => {
  it('formats weighted, added-weight and bodyweight sets', () => {
    expect(formatSetValues({ weightKg: 82.5, reps: 8 }, 'kg', false)).toBe('82.5×8');
    expect(formatSetValues({ weightKg: 10, reps: 8 }, 'kg', true)).toBe('+10×8');
    expect(formatSetValues({ reps: 12 }, 'kg', true)).toBe('12 reps');
    expect(formatSetValues({ weightKg: 20, reps: 5 }, 'lb', false)).toBe('44.09×5');
  });
});
