import { describe, expect, it } from 'vitest';
import {
  addSet,
  exerciseIdsOf,
  indexWithinKind,
  moveExercise,
  removeExercise,
  keepExercises,
  removeSet,
  setLabels,
  restAfterSet,
  setKind,
  setRest,
  supersetPosition,
  toggleSupersetWithNext,
  updateSet,
  type ExerciseEntry,
  type SetKind,
} from './exerciseList';

type S = { kind: SetKind; reps?: number };
const entry = (exerciseId: string, sets: S[] = [{ kind: 'working' }]): ExerciseEntry<S> => ({
  exerciseId,
  restSeconds: 120,
  sets,
});

describe('exercise operations', () => {
  const list = [entry('a'), entry('b'), entry('c')];

  it('move, remove and set rest without mutating', () => {
    expect(moveExercise(list, 2, 0).map((e) => e.exerciseId)).toEqual(['c', 'a', 'b']);
    expect(removeExercise(list, 1).map((e) => e.exerciseId)).toEqual(['a', 'c']);
    expect(setRest(list, 0, 90)[0]?.restSeconds).toBe(90);
    expect(list[0]?.restSeconds).toBe(120);
  });
});

describe('set operations', () => {
  const list = [entry('a', [{ kind: 'working', reps: 5 }])];

  it('adds a set built from the last one', () => {
    const next = addSet(list, 0, (last) => ({ kind: 'working', reps: last?.reps }));
    expect(next[0]?.sets).toEqual([
      { kind: 'working', reps: 5 },
      { kind: 'working', reps: 5 },
    ]);
  });

  it('copies the last working set, skipping warm-ups and drop sets', () => {
    const mixed = [
      entry('a', [
        { kind: 'warmup', reps: 10 },
        { kind: 'working', reps: 5 },
        { kind: 'drop', reps: 12 },
      ]),
    ];
    const next = addSet(mixed, 0, (last) => ({ kind: 'working', reps: last?.reps }));
    expect(next[0]?.sets.at(-1)).toEqual({ kind: 'working', reps: 5 });
    const warmupsOnly = [entry('a', [{ kind: 'warmup', reps: 10 }])];
    expect(
      addSet(warmupsOnly, 0, (last) => ({ kind: 'working', reps: last?.reps }))[0]?.sets[1],
    ).toEqual({ kind: 'working', reps: undefined });
  });

  it('adds a first set to an exercise without sets', () => {
    const next = addSet([entry('a', [])], 0, (last) => ({ kind: 'working', reps: last?.reps }));
    expect(next[0]?.sets).toEqual([{ kind: 'working', reps: undefined }]);
  });

  it('removes, updates and changes a set kind', () => {
    expect(removeSet(list, 0, 0)[0]?.sets).toEqual([]);
    expect(updateSet(list, 0, 0, (s) => ({ ...s, reps: 8 }))[0]?.sets[0]?.reps).toBe(8);
    expect(setKind(list, 0, 0, 'drop')[0]?.sets[0]).toEqual({ kind: 'drop', reps: 5 });
    expect(list[0]?.sets[0]?.kind).toBe('working');
  });
});

describe('setLabels / indexWithinKind', () => {
  const kinds: SetKind[] = ['warmup', 'warmup', 'working', 'drop', 'working', 'drop', 'drop'];
  const sets = kinds.map((kind) => ({ kind }));

  it('labels warm-ups W, drop sets D, and numbers working sets', () => {
    expect(setLabels(sets)).toEqual(['W', 'W', '1', 'D', '2', 'D', 'D']);
  });

  it('indexes sets within their kind', () => {
    expect(sets.map((_, i) => indexWithinKind(sets, i))).toEqual([0, 1, 0, 0, 1, 1, 2]);
    expect(indexWithinKind(sets, 9)).toBe(-1);
  });
});

describe('restAfterSet', () => {
  it('rests normally, but not before a drop set', () => {
    const e = {
      ...entry('a'),
      restSeconds: 90,
      sets: kinds3(['working', 'drop', 'drop', 'working']),
    };
    expect([0, 1, 2, 3].map((i) => restAfterSet(e, i))).toEqual([0, 0, 90, 90]);
  });
});

function kinds3(kinds: SetKind[]): S[] {
  return kinds.map((kind) => ({ kind }));
}

describe('exerciseIdsOf', () => {
  it('deduplicates in order', () => {
    expect(exerciseIdsOf([entry('b'), entry('a'), entry('b')])).toEqual(['b', 'a']);
  });
});

describe('supersets', () => {
  const ids = (list: readonly ExerciseEntry<S>[]) =>
    list.map((e) => e.exerciseId + (e.supersetWithNext ? '→' : '')).join(' ');
  const linked = (spec: string) =>
    spec.split(' ').map((token) => ({
      ...entry(token.replace('→', '')),
      ...(token.endsWith('→') && { supersetWithNext: true as const }),
    }));

  it('links and unlinks with the next exercise, never from the last', () => {
    const list = linked('a b c');
    expect(ids(toggleSupersetWithNext(list, 0))).toBe('a→ b c');
    expect(ids(toggleSupersetWithNext(linked('a→ b c'), 0))).toBe('a b c');
    expect(ids(toggleSupersetWithNext(list, 2))).toBe('a b c');
    expect('supersetWithNext' in (toggleSupersetWithNext(linked('a→ b'), 0)[0] ?? {})).toBe(false);
  });

  it('describes each exercise position for drawing the group', () => {
    const list = linked('a→ b→ c d');
    expect(list.map((_, i) => supersetPosition(list, i))).toEqual([
      { inSuperset: true, first: true, last: false },
      { inSuperset: true, first: false, last: false },
      { inSuperset: true, first: false, last: true },
      { inSuperset: false, first: true, last: true },
    ]);
  });

  it('closes the gap when a superset member is removed', () => {
    expect(ids(removeExercise(linked('a→ b→ c d'), 1))).toBe('a→ c d');
    expect(ids(removeExercise(linked('a→ b→ c d'), 2))).toBe('a→ b d');
    expect(ids(removeExercise(linked('a→ b d'), 1))).toBe('a d');
    expect(ids(keepExercises(linked('a→ b→ c'), (e) => e.exerciseId === 'a'))).toBe('a');
  });

  it('takes a moved exercise out of its superset', () => {
    expect(ids(moveExercise(linked('a→ b c'), 0, 2))).toBe('b c a');
    expect(ids(moveExercise(linked('a→ b→ c d'), 3, 0))).toBe('d a→ b→ c');
    expect(ids(moveExercise(linked('a b→ c d'), 0, 1))).toBe('b a c d');
    expect(ids(moveExercise(linked('a b→ c'), 0, 2))).toBe('b→ c a');
  });

  it('rests only after the last exercise of a superset', () => {
    const [a, b] = linked('a→ b');
    if (!a || !b) throw new Error('fixture');
    expect(restAfterSet(a, 0)).toBe(0);
    expect(restAfterSet(b, 0)).toBe(120);
  });
});
