import { describe, expect, it } from 'vitest';
import { groupByMonth } from './groupByMonth';

describe('groupByMonth', () => {
  it('groups consecutive items of the same month', () => {
    const dates = [new Date(2026, 11, 20), new Date(2026, 11, 1), new Date(2026, 10, 30)];
    const groups = groupByMonth(dates, (d) => d.getTime());
    expect(groups.map((g) => g.items.length)).toEqual([2, 1]);
    expect(groups[0]?.label).toMatch(/2026/);
    expect(groupByMonth([], Number)).toEqual([]);
  });
});
