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
});
