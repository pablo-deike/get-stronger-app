import { describe, expect, it } from 'vitest';
import './testSetup';
import { getValue, setValue } from './keyValue';

describe('key-value store', () => {
  it('stores, replaces and removes values', async () => {
    expect(await getValue('restTimer')).toBeUndefined();
    await setValue('restTimer', { endsAt: 5, durationSeconds: 60, label: 'Bench' });
    await setValue('restTimer', { endsAt: 9, durationSeconds: 60, label: 'Row' });
    expect(await getValue('restTimer')).toEqual({ endsAt: 9, durationSeconds: 60, label: 'Row' });
    await setValue('restTimer', null);
    expect(await getValue('restTimer')).toBeUndefined();
  });
});
