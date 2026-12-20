import { describe, expect, it } from 'vitest';
import { upgradeSetKinds } from './upgrades';

describe('upgradeSetKinds', () => {
  it('turns the old warm-up flag into a set kind', () => {
    const doc = {
      exercises: [
        {
          sets: [
            { kind: 'warmup', reps: 10 },
            { kind: 'working', reps: 5 },
          ],
        },
        { sets: [{ kind: 'drop', reps: 8 }] },
      ],
    };
    upgradeSetKinds(doc);
    expect(doc).toEqual({
      exercises: [
        {
          sets: [
            { kind: 'warmup', reps: 10 },
            { kind: 'working', reps: 5 },
          ],
        },
        { sets: [{ kind: 'drop', reps: 8 }] },
      ],
    });
  });

  it('ignores anything that is not a template or workout', () => {
    for (const junk of [
      null,
      3,
      'x',
      [],
      { exercises: 'no' },
      { exercises: [null, { sets: 1 }] },
    ]) {
      expect(() => upgradeSetKinds(junk)).not.toThrow();
    }
  });
});
