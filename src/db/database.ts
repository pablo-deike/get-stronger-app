import { Dexie, type EntityTable } from 'dexie';
import type { Exercise } from '@/domain/exercise';
import type { RestTimer } from '@/domain/restTimer';
import type { Settings } from '@/domain/settings';
import type { Template } from '@/domain/template';
import { upgradeSetKinds } from '@/domain/upgrades';
import type { Workout } from '@/domain/workout';
import { seedExercises } from './seedExercises';

/** Single-row values (settings, the running rest timer), keyed by name. */
export type KeyValueRows = { restTimer: RestTimer; settings: Partial<Settings> };
export type KeyValue = { key: string; value: unknown };

export class GymDatabase extends Dexie {
  declare exercises: EntityTable<Exercise, 'id'>;
  declare templates: EntityTable<Template, 'id'>;
  declare workouts: EntityTable<Workout, 'id'>;
  declare kv: EntityTable<KeyValue, 'key'>;

  constructor(name = 'get-stronger') {
    super(name);
    // Never edit a released version: add version(n + 1) with an upgrade() instead.
    this.version(1).stores({
      exercises: 'id, name',
      templates: 'id, name, *exerciseIds',
      workouts: 'id, status, startedAt, *exerciseIds',
    });
    this.version(2).stores({ kv: 'key' });
    // Sets: isWarmup flag → kind (warm-up / working / drop).
    this.version(3)
      .stores({})
      .upgrade(async (tx) => {
        await tx.table('templates').toCollection().modify(upgradeSetKinds);
        await tx.table('workouts').toCollection().modify(upgradeSetKinds);
      });
    this.on('populate', (tx) => tx.table('exercises').bulkAdd(seedExercises(Date.now())));
  }
}

export const db = new GymDatabase();
