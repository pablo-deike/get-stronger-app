import { Dexie, type EntityTable } from 'dexie';
import type { Exercise } from '@/domain/exercise';
import type { Template } from '@/domain/template';
import type { Workout } from '@/domain/workout';
import { seedExercises } from './seedExercises';

export class GymDatabase extends Dexie {
  declare exercises: EntityTable<Exercise, 'id'>;
  declare templates: EntityTable<Template, 'id'>;
  declare workouts: EntityTable<Workout, 'id'>;

  constructor(name = 'get-stronger') {
    super(name);
    // Never edit a released version: add version(n + 1) with an upgrade() instead.
    this.version(1).stores({
      exercises: 'id, name',
      templates: 'id, name, *exerciseIds',
      workouts: 'id, status, startedAt, *exerciseIds',
    });
    this.on('populate', (tx) => tx.table('exercises').bulkAdd(seedExercises(Date.now())));
  }
}

export const db = new GymDatabase();
