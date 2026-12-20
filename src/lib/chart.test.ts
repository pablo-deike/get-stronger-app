import { describe, expect, it } from 'vitest';
import { niceTicks, scale } from './chart';

describe('niceTicks', () => {
  it('covers the range with round steps', () => {
    expect(niceTicks(103, 131)).toEqual([100, 110, 120, 130, 140]);
    expect(niceTicks(0, 1)).toEqual([0, 0.5, 1]);
    expect(niceTicks(81.5, 88)).toEqual([80, 82.5, 85, 87.5, 90]);
  });

  it('gives a flat series some room', () => {
    const ticks = niceTicks(100, 100);
    expect(ticks[0]).toBeLessThan(100);
    expect(ticks.at(-1)).toBeGreaterThan(100);
  });

  it('returns nothing for missing data', () => {
    expect(niceTicks(Infinity, -Infinity)).toEqual([]);
  });
});

describe('scale', () => {
  it('maps linearly, centring a zero-width domain', () => {
    expect(scale(5, [0, 10], [0, 100])).toBe(50);
    expect(scale(5, [0, 10], [100, 0])).toBe(50);
    expect(scale(3, [3, 3], [0, 100])).toBe(50);
  });
});
