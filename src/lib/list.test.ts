import { describe, expect, it } from 'vitest';
import { moveItem, removeAt, updateAt } from './list';

describe('moveItem', () => {
  it('moves an item up and down', () => {
    expect(moveItem(['a', 'b', 'c'], 0, 2)).toEqual(['b', 'c', 'a']);
    expect(moveItem(['a', 'b', 'c'], 2, 0)).toEqual(['c', 'a', 'b']);
  });

  it('ignores out-of-range moves and never mutates', () => {
    const items = ['a', 'b'];
    expect(moveItem(items, 0, 5)).toEqual(['a', 'b']);
    expect(moveItem(items, -1, 0)).toEqual(['a', 'b']);
    expect(items).toEqual(['a', 'b']);
  });
});

describe('removeAt / updateAt', () => {
  it('remove and update by index', () => {
    expect(removeAt([1, 2, 3], 1)).toEqual([1, 3]);
    expect(removeAt([1, 2, 3], 9)).toEqual([1, 2, 3]);
    expect(updateAt([1, 2, 3], 2, (n) => n * 10)).toEqual([1, 2, 30]);
  });
});
