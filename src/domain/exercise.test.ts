import { describe, expect, it } from 'vitest';
import {
  defaultTrackingType,
  exerciseNameKey,
  filterExercises,
  validateExerciseInput,
  type Exercise,
} from './exercise';

const make = (name: string, over: Partial<Exercise> = {}): Exercise => ({
  id: name,
  name,
  bodyPart: 'chest',
  equipment: 'barbell',
  trackingType: 'weight_reps',
  isCustom: false,
  archived: false,
  createdAt: 0,
  ...over,
});

describe('validateExerciseInput', () => {
  const base = { bodyPart: 'chest', equipment: 'barbell', trackingType: 'weight_reps' } as const;

  it('cleans whitespace in the name', () => {
    expect(validateExerciseInput({ ...base, name: '  Incline   Press ' })).toEqual({
      ok: true,
      value: { ...base, name: 'Incline Press' },
    });
  });

  it('rejects empty and whitespace-only names', () => {
    expect(validateExerciseInput({ ...base, name: '   ' })).toEqual({
      ok: false,
      error: 'name_required',
    });
  });

  it('rejects names over 60 characters', () => {
    expect(validateExerciseInput({ ...base, name: 'x'.repeat(61) })).toEqual({
      ok: false,
      error: 'name_too_long',
    });
    expect(validateExerciseInput({ ...base, name: 'x'.repeat(60) }).ok).toBe(true);
  });
});

describe('exerciseNameKey', () => {
  it('ignores case, accents and extra spaces', () => {
    expect(exerciseNameKey(' Prés  Banca ')).toBe(exerciseNameKey('pres banca'));
  });
});

describe('defaultTrackingType', () => {
  it('maps bodyweight equipment to bodyweight tracking', () => {
    expect(defaultTrackingType('bodyweight')).toBe('bodyweight');
    expect(defaultTrackingType('dumbbell')).toBe('weight_reps');
  });
});

describe('filterExercises', () => {
  const list = [
    make('Squat', { bodyPart: 'legs' }),
    make('Barbell Bench Press'),
    make('Dumbbell Curl', { bodyPart: 'biceps', equipment: 'dumbbell' }),
    make('Old Press', { archived: true }),
  ];
  const names = (xs: Exercise[]) => xs.map((x) => x.name);

  it('sorts alphabetically and hides archived by default', () => {
    expect(names(filterExercises(list))).toEqual(['Barbell Bench Press', 'Dumbbell Curl', 'Squat']);
  });

  it('includes archived when asked', () => {
    expect(names(filterExercises(list, { includeArchived: true }))).toContain('Old Press');
  });

  it('matches every query word in any order, case-insensitively', () => {
    expect(names(filterExercises(list, { query: 'PRESS bench' }))).toEqual(['Barbell Bench Press']);
    expect(names(filterExercises(list, { query: 'bench row' }))).toEqual([]);
  });

  it('matches equipment labels too', () => {
    expect(names(filterExercises(list, { query: 'dumbbell' }))).toEqual(['Dumbbell Curl']);
  });

  it('filters by body part', () => {
    expect(names(filterExercises(list, { bodyPart: 'legs' }))).toEqual(['Squat']);
  });

  it('treats a blank query as no filter', () => {
    expect(filterExercises(list, { query: '   ' })).toHaveLength(3);
  });
});
