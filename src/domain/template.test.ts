import { describe, expect, it } from 'vitest';
import {
  newTemplateExercise,
  newTemplateSet,
  templateExercisesFromWorkout,
  templateSummary,
  validateTemplate,
  workoutDiffersFromTemplate,
  type TemplateDraft,
  type TemplateError,
} from './template';
import type { Workout } from './workout';

const draft = (over: Partial<TemplateDraft> = {}): TemplateDraft => ({
  name: 'Push A',
  exercises: [newTemplateExercise('bench')],
  ...over,
});

describe('newTemplateExercise', () => {
  it('starts with 3 working sets and the default rest', () => {
    expect(newTemplateExercise('bench')).toEqual({
      exerciseId: 'bench',
      restSeconds: 120,
      sets: [{ isWarmup: false }, { isWarmup: false }, { isWarmup: false }],
    });
  });
});

describe('newTemplateSet', () => {
  it('copies targets from a working set but not from a warm-up', () => {
    expect(newTemplateSet({ isWarmup: false, targetWeightKg: 80, targetReps: 8 })).toEqual({
      isWarmup: false,
      targetWeightKg: 80,
      targetReps: 8,
    });
    expect(newTemplateSet({ isWarmup: true, targetWeightKg: 40, targetReps: 10 })).toEqual({
      isWarmup: false,
      targetWeightKg: undefined,
      targetReps: undefined,
    });
  });
});

describe('validateTemplate', () => {
  it('cleans the name', () => {
    const r = validateTemplate(draft({ name: '  Push   A ' }));
    expect(r.ok && r.value.name).toBe('Push A');
  });

  const cases: [Partial<TemplateDraft>, TemplateError][] = [
    [{ name: ' ' }, 'name_required'],
    [{ name: 'x'.repeat(61) }, 'name_too_long'],
    [{ exercises: [] }, 'no_exercises'],
    [{ exercises: [{ exerciseId: 'a', restSeconds: 60, sets: [] }] }, 'empty_exercise'],
  ];
  it.each(cases)('rejects %o with %s', (over, error) => {
    expect(validateTemplate(draft(over))).toEqual({ ok: false, error });
  });
});

describe('templateSummary', () => {
  it('lists working-set counts and names', () => {
    const t = {
      exercises: [
        { exerciseId: 'sq', restSeconds: 0, sets: [{ isWarmup: true }, { isWarmup: false }] },
        newTemplateExercise('bp'),
      ],
    };
    const names: Record<string, string> = { sq: 'Squat', bp: 'Bench' };
    expect(templateSummary(t, (id) => names[id] ?? '?')).toBe('1 × Squat, 3 × Bench');
  });
});

describe('workout -> template', () => {
  const workout: Pick<Workout, 'exercises'> = {
    exercises: [
      {
        exerciseId: 'bench',
        restSeconds: 90,
        sets: [
          { isWarmup: true, weightKg: 40, reps: 10, completed: true },
          { isWarmup: false, weightKg: 80, reps: 8, completed: true },
          { isWarmup: false, reps: 12, completed: true },
        ],
      },
    ],
  };

  it('uses completed values as targets', () => {
    expect(templateExercisesFromWorkout(workout)).toEqual([
      {
        exerciseId: 'bench',
        restSeconds: 90,
        sets: [
          { isWarmup: true, targetWeightKg: 40, targetReps: 10 },
          { isWarmup: false, targetWeightKg: 80, targetReps: 8 },
          { isWarmup: false, targetReps: 12 },
        ],
      },
    ]);
  });

  it('detects no difference against its own template', () => {
    const template = { exercises: templateExercisesFromWorkout(workout) };
    expect(workoutDiffersFromTemplate(template, workout)).toBe(false);
  });

  it('treats explicit undefined targets as missing', () => {
    const template = {
      exercises: templateExercisesFromWorkout(workout).map((e) => ({
        ...e,
        sets: e.sets.map((s) => ({ targetWeightKg: undefined, ...s })),
      })),
    };
    expect(workoutDiffersFromTemplate(template, workout)).toBe(false);
  });

  it('detects changed values, sets, rest and order', () => {
    const [first] = templateExercisesFromWorkout(workout);
    const [warmup, ...rest] = first?.sets ?? [];
    if (!first || !warmup) throw new Error('fixture must have an exercise with sets');
    expect(
      workoutDiffersFromTemplate(
        { exercises: [{ ...first, sets: first.sets.slice(0, 2) }] },
        workout,
      ),
    ).toBe(true);
    expect(
      workoutDiffersFromTemplate({ exercises: [{ ...first, restSeconds: 120 }] }, workout),
    ).toBe(true);
    expect(
      workoutDiffersFromTemplate(
        {
          exercises: [{ ...first, sets: [{ ...warmup, targetReps: 9 }, ...rest] }],
        },
        workout,
      ),
    ).toBe(true);
    expect(workoutDiffersFromTemplate({ exercises: [first, first] }, workout)).toBe(true);
  });
});
