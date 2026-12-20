import { describe, expect, it } from 'vitest';
import './testSetup';
import { newTemplateExercise, type TemplateDraft } from '@/domain/template';
import type { Workout } from '@/domain/workout';
import { db } from './database';
import {
  deleteTemplate,
  duplicateTemplate,
  getTemplate,
  lastPerformedByTemplate,
  listTemplates,
  saveTemplate,
  updateTemplateFromWorkout,
  type TemplateError,
} from './templateRepository';

const draft: TemplateDraft = {
  name: ' Push  A ',
  exercises: [newTemplateExercise('seed:barbell-bench-press'), newTemplateExercise('seed:dip')],
};

const expectError = (p: Promise<unknown>, code: TemplateError['code']) =>
  expect(p).rejects.toMatchObject({ name: 'TemplateError', code });

const finished = (id: string, templateId: string | undefined, finishedAt: number): Workout => ({
  id,
  templateId,
  name: 'W',
  status: 'finished',
  startedAt: finishedAt - 1000,
  finishedAt,
  exercises: [
    {
      exerciseId: 'seed:dip',
      restSeconds: 60,
      sets: [{ isWarmup: false, weightKg: 10, reps: 12, completed: true }],
    },
  ],
  exerciseIds: ['seed:dip'],
});

describe('saveTemplate', () => {
  it('creates with cleaned name, derived ids and timestamps', async () => {
    const t = await saveTemplate(draft);
    expect(t).toMatchObject({
      name: 'Push A',
      exerciseIds: ['seed:barbell-bench-press', 'seed:dip'],
    });
    expect(t.createdAt).toBe(t.updatedAt);
    expect(await getTemplate(t.id)).toEqual(t);
  });

  it('updates in place, keeping createdAt', async () => {
    const t = await saveTemplate(draft);
    const updated = await saveTemplate({ ...t, name: 'Push B', exercises: t.exercises.slice(1) });
    expect(updated).toMatchObject({ id: t.id, name: 'Push B', exerciseIds: ['seed:dip'] });
    expect(updated.createdAt).toBe(t.createdAt);
    expect(await listTemplates()).toHaveLength(1);
  });

  it('rejects invalid drafts and unknown ids', async () => {
    await expectError(saveTemplate({ ...draft, exercises: [] }), 'no_exercises');
    await expectError(saveTemplate({ ...draft, id: 'nope' }), 'not_found');
  });

  it('makes an exercise in a template "in use"', async () => {
    await saveTemplate(draft);
    expect(await db.templates.where('exerciseIds').equals('seed:dip').count()).toBe(1);
  });
});

describe('listTemplates', () => {
  it('sorts by name', async () => {
    await saveTemplate({ ...draft, name: 'Pull' });
    await saveTemplate({ ...draft, name: 'Legs' });
    expect((await listTemplates()).map((t) => t.name)).toEqual(['Legs', 'Pull']);
  });
});

describe('duplicateTemplate / deleteTemplate', () => {
  it('copies exercises under a new id and name', async () => {
    const t = await saveTemplate(draft);
    const copy = await duplicateTemplate(t.id);
    expect(copy.id).not.toBe(t.id);
    expect(copy.name).toBe('Push A (copy)');
    expect(copy.exercises).toEqual(t.exercises);
    await expectError(duplicateTemplate('nope'), 'not_found');
  });

  it('deleting a template keeps workouts that used it', async () => {
    const t = await saveTemplate(draft);
    await db.workouts.add(finished('w1', t.id, 5000));
    await deleteTemplate(t.id);
    expect(await getTemplate(t.id)).toBeUndefined();
    expect(await db.workouts.get('w1')).toBeDefined();
  });
});

describe('updateTemplateFromWorkout', () => {
  it('replaces exercises with the workout as targets', async () => {
    const t = await saveTemplate(draft);
    await db.workouts.add(finished('w1', t.id, 5000));
    const updated = await updateTemplateFromWorkout(t.id, 'w1');
    expect(updated.exercises).toEqual([
      {
        exerciseId: 'seed:dip',
        restSeconds: 60,
        sets: [{ isWarmup: false, targetWeightKg: 10, targetReps: 12 }],
      },
    ]);
    expect(updated.exerciseIds).toEqual(['seed:dip']);
  });
});

describe('lastPerformedByTemplate', () => {
  it('returns the latest finish per template, ignoring active and template-less', async () => {
    await db.workouts.bulkAdd([
      finished('w1', 't1', 1000),
      finished('w2', 't1', 3000),
      finished('w3', 't2', 2000),
      finished('w4', undefined, 9000),
      { ...finished('w5', 't2', 9000), status: 'active', finishedAt: undefined },
    ]);
    expect(Object.fromEntries(await lastPerformedByTemplate())).toEqual({ t1: 3000, t2: 2000 });
  });
});
