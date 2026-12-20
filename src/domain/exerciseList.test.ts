import { describe, expect, it } from 'vitest';
import {
  addSet,
  exerciseIdsOf,
  indexWithinKind,
  moveExercise,
  removeExercise,
  removeSet,
  setLabels,
  setRest,
  toggleWarmup,
  updateSet,
  type ExerciseEntry,
} from './exerciseList';

type S = { isWarmup: boolean; reps?: number };
const entry = (exerciseId: string, sets: S[] = [{ isWarmup: false }]): ExerciseEntry<S> => ({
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
  const list = [entry('a', [{ isWarmup: false, reps: 5 }])];

  it('adds a set built from the last one', () => {
    const next = addSet(list, 0, (last) => ({ isWarmup: false, reps: last?.reps }));
    expect(next[0]?.sets).toEqual([
      { isWarmup: false, reps: 5 },
      { isWarmup: false, reps: 5 },
    ]);
  });

  it('adds a first set to an exercise without sets', () => {
    const next = addSet([entry('a', [])], 0, (last) => ({ isWarmup: false, reps: last?.reps }));
    expect(next[0]?.sets).toEqual([{ isWarmup: false, reps: undefined }]);
  });

  it('removes, updates and toggles warm-up', () => {
    expect(removeSet(list, 0, 0)[0]?.sets).toEqual([]);
    expect(updateSet(list, 0, 0, (s) => ({ ...s, reps: 8 }))[0]?.sets[0]?.reps).toBe(8);
    expect(toggleWarmup(list, 0, 0)[0]?.sets[0]?.isWarmup).toBe(true);
  });
});

describe('setLabels / indexWithinKind', () => {
  const sets = [{ isWarmup: true }, { isWarmup: true }, { isWarmup: false }, { isWarmup: false }];

  it('labels warm-ups W and numbers working sets', () => {
    expect(setLabels(sets)).toEqual(['W', 'W', '1', '2']);
  });

  it('indexes sets within their kind', () => {
    expect(sets.map((_, i) => indexWithinKind(sets, i))).toEqual([0, 1, 0, 1]);
    expect(indexWithinKind(sets, 9)).toBe(-1);
  });
});

describe('exerciseIdsOf', () => {
  it('deduplicates in order', () => {
    expect(exerciseIdsOf([entry('b'), entry('a'), entry('b')])).toEqual(['b', 'a']);
  });
});
