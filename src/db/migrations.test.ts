import 'fake-indexeddb/auto';
import { Dexie } from 'dexie';
import { describe, expect, it } from 'vitest';
import { GymDatabase } from './database';

describe('schema migrations', () => {
  it('upgrades a v1 database to the current version without losing data', async () => {
    const name = 'migration-test';
    const v1 = new Dexie(name);
    v1.version(1).stores({
      exercises: 'id, name',
      templates: 'id, name, *exerciseIds',
      workouts: 'id, status, startedAt, *exerciseIds',
    });
    await v1.table('exercises').add({ id: 'x', name: 'Old Press' });
    await v1
      .table('workouts')
      .add({ id: 'w', status: 'finished', startedAt: 1, exerciseIds: ['x'] });
    v1.close();

    const current = new GymDatabase(name);
    await current.open();
    expect(current.verno).toBeGreaterThanOrEqual(2);
    expect(await current.exercises.get('x')).toMatchObject({ name: 'Old Press' });
    expect(await current.workouts.where('exerciseIds').equals('x').count()).toBe(1);
    // populate (seeding) only runs for brand-new databases
    expect(await current.exercises.count()).toBe(1);
    await current.kv.put({ key: 'k', value: 1 });
    expect(await current.kv.get('k')).toEqual({ key: 'k', value: 1 });
    await current.delete();
  });

  it('converts warm-up flags of a v2 database to set kinds (v3)', async () => {
    const name = 'migration-test-v2';
    const v2 = new Dexie(name);
    v2.version(1).stores({
      exercises: 'id, name',
      templates: 'id, name, *exerciseIds',
      workouts: 'id, status, startedAt, *exerciseIds',
    });
    v2.version(2).stores({ kv: 'key' });
    const sets = [
      { isWarmup: true, weightKg: 40, reps: 10, completed: true },
      { isWarmup: false, weightKg: 100, reps: 5, completed: true },
    ];
    await v2.table('exercises').add({ id: 'x', name: 'Press' });
    await v2.table('templates').add({
      id: 't',
      name: 'Push',
      exerciseIds: ['x'],
      exercises: [
        {
          exerciseId: 'x',
          restSeconds: 90,
          sets: [{ isWarmup: true }, { isWarmup: false, targetReps: 5 }],
        },
      ],
    });
    for (const [id, status] of [
      ['done', 'finished'],
      ['live', 'active'],
    ]) {
      await v2.table('workouts').add({
        id,
        status,
        startedAt: 1,
        exerciseIds: ['x'],
        exercises: [{ exerciseId: 'x', restSeconds: 90, sets }],
      });
    }
    v2.close();

    const current = new GymDatabase(name);
    await current.open();
    expect(current.verno).toBe(3);
    expect((await current.templates.get('t'))?.exercises[0]?.sets).toEqual([
      { kind: 'warmup' },
      { kind: 'working', targetReps: 5 },
    ]);
    for (const id of ['done', 'live']) {
      expect((await current.workouts.get(id))?.exercises[0]?.sets).toEqual([
        { kind: 'warmup', weightKg: 40, reps: 10, completed: true },
        { kind: 'working', weightKg: 100, reps: 5, completed: true },
      ]);
    }
    await current.delete();
  });
});
