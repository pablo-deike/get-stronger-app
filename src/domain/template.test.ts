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
  type Template,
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
      sets: [{ kind: 'working' }, { kind: 'working' }, { kind: 'working' }],
    });
  });
});

describe('newTemplateSet', () => {
  // addSet passes the last working set (skipping warm-ups and drops; tested there).
  it('copies the targets of the last working set, or starts empty', () => {
    expect(newTemplateSet({ kind: 'working', targetWeightKg: 80, targetReps: 8 })).toEqual({
      kind: 'working',
      targetWeightKg: 80,
      targetReps: 8,
    });
    expect(newTemplateSet(undefined)).toEqual({
      kind: 'working',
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
    const t: Pick<Template, 'exercises'> = {
      exercises: [
        {
          exerciseId: 'sq',
          restSeconds: 0,
          sets: [{ kind: 'warmup' }, { kind: 'working' }, { kind: 'drop' }],
        },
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
          { kind: 'warmup', weightKg: 40, reps: 10, completed: true },
          { kind: 'working', weightKg: 80, reps: 8, completed: true },
          { kind: 'working', reps: 12, completed: true },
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
          { kind: 'warmup', targetWeightKg: 40, targetReps: 10 },
          { kind: 'working', targetWeightKg: 80, targetReps: 8 },
          { kind: 'working', targetReps: 12 },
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

describe('supersets in templates', () => {
  it('are carried back from a workout and count as a difference', () => {
    const sets = [{ kind: 'working' as const, weightKg: 20, reps: 10, completed: true }];
    const workout = {
      exercises: [
        { exerciseId: 'curl', restSeconds: 60, sets, supersetWithNext: true as const },
        { exerciseId: 'pushdown', restSeconds: 60, sets },
      ],
    };
    const exercises = templateExercisesFromWorkout(workout);
    expect(exercises.map((e) => e.supersetWithNext ?? false)).toEqual([true, false]);
    expect(workoutDiffersFromTemplate({ exercises }, workout)).toBe(false);
    // Stored with fields in a different order (as the editor writes them): still equal.
    const reordered = exercises.map(({ sets, exerciseId, restSeconds, ...rest }) => ({
      sets,
      restSeconds,
      exerciseId,
      ...rest,
    }));
    expect(workoutDiffersFromTemplate({ exercises: reordered }, workout)).toBe(false);
    const unlinked = exercises.map((e) => ({ ...e, supersetWithNext: undefined }));
    expect(workoutDiffersFromTemplate({ exercises: unlinked }, workout)).toBe(true);
  });
});
