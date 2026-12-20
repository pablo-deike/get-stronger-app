import { describe, expect, it } from 'vitest';
import './testSetup';
import type { Template } from '@/domain/template';
import type { Workout } from '@/domain/workout';
import { db } from './database';
import {
  createExercise,
  type ExerciseError,
  getExercise,
  isExerciseInUse,
  listExercises,
  removeExercise,
  restoreExercise,
  updateExercise,
} from './exerciseRepository';

const input = {
  name: 'Landmine Press',
  bodyPart: 'shoulders',
  equipment: 'barbell',
  trackingType: 'weight_reps',
} as const;

const expectError = (p: Promise<unknown>, code: ExerciseError['code']) =>
  expect(p).rejects.toMatchObject({ name: 'ExerciseError', code });

const template = (exerciseId: string): Template => ({
  id: 't1',
  name: 'Push',
  exercises: [{ exerciseId, restSeconds: 120, sets: [{ isWarmup: false }] }],
  exerciseIds: [exerciseId],
  createdAt: 0,
  updatedAt: 0,
});

const workout = (exerciseId: string): Workout => ({
  id: 'w1',
  name: 'Push',
  status: 'finished',
  startedAt: 0,
  finishedAt: 1,
  exercises: [{ exerciseId, restSeconds: 120, sets: [] }],
  exerciseIds: [exerciseId],
});

describe('seeding', () => {
  it('populates the built-in library once, with unique ids and names', async () => {
    const all = await listExercises();
    expect(all.length).toBeGreaterThanOrEqual(50);
    expect(new Set(all.map((e) => e.id)).size).toBe(all.length);
    expect(new Set(all.map((e) => e.name.toLowerCase())).size).toBe(all.length);
    expect(all.every((e) => e.id.startsWith('seed:') && !e.isCustom && !e.archived)).toBe(true);
    expect((await getExercise('seed:pull-up'))?.trackingType).toBe('bodyweight');
  });

  it('does not re-seed when the database is reopened', async () => {
    const created = await createExercise(input);
    const before = await db.exercises.count();
    db.close();
    await db.open();
    expect(await db.exercises.count()).toBe(before);
    expect(await getExercise(created.id)).toBeDefined();
  });
});

describe('createExercise', () => {
  it('stores a cleaned custom exercise', async () => {
    const created = await createExercise({ ...input, name: '  Landmine   Press ' });
    expect(created).toMatchObject({ ...input, isCustom: true, archived: false });
    expect(await getExercise(created.id)).toEqual(created);
  });

  it('rejects invalid names', async () => {
    await expectError(createExercise({ ...input, name: ' ' }), 'name_required');
    await expectError(createExercise({ ...input, name: 'x'.repeat(61) }), 'name_too_long');
  });

  it('rejects duplicates ignoring case, accents and spacing', async () => {
    await expectError(createExercise({ ...input, name: 'barbell  bench press' }), 'duplicate_name');
    await createExercise({ ...input, name: 'Prés' });
    await expectError(createExercise({ ...input, name: 'pres' }), 'duplicate_name');
  });
});

describe('updateExercise', () => {
  it('updates fields and allows keeping its own name', async () => {
    const created = await createExercise(input);
    const updated = await updateExercise(created.id, {
      ...input,
      name: 'landmine press',
      bodyPart: 'chest',
    });
    expect(updated).toMatchObject({ id: created.id, name: 'landmine press', bodyPart: 'chest' });
  });

  it("rejects taking another exercise's name", async () => {
    const created = await createExercise(input);
    await expectError(updateExercise(created.id, { ...input, name: 'Deadlift' }), 'duplicate_name');
  });

  it('fails for unknown ids', async () => {
    await expectError(updateExercise('nope', input), 'not_found');
  });
});

describe('removeExercise', () => {
  it('deletes unused exercises', async () => {
    const created = await createExercise(input);
    expect(await removeExercise(created.id)).toBe('deleted');
    expect(await getExercise(created.id)).toBeUndefined();
  });

  it('archives exercises used in a template', async () => {
    await db.templates.add(template('seed:deadlift'));
    expect(await isExerciseInUse('seed:deadlift')).toBe(true);
    expect(await removeExercise('seed:deadlift')).toBe('archived');
    expect((await getExercise('seed:deadlift'))?.archived).toBe(true);
  });

  it('archives exercises used in workout history', async () => {
    await db.workouts.add(workout('seed:dip'));
    expect(await removeExercise('seed:dip')).toBe('archived');
  });

  it('fails for unknown ids', async () => {
    await expectError(removeExercise('nope'), 'not_found');
  });
});

describe('archived names', () => {
  it('free the name, and block restoring while it is taken', async () => {
    await db.workouts.add(workout('seed:dip'));
    await removeExercise('seed:dip');
    const replacement = await createExercise({ ...input, name: 'Dip' });
    await expectError(restoreExercise('seed:dip'), 'duplicate_name');
    await removeExercise(replacement.id);
    await restoreExercise('seed:dip');
    expect((await getExercise('seed:dip'))?.archived).toBe(false);
  });
});
