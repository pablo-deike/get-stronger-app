import {
  exerciseNameKey,
  validateExerciseInput,
  type Exercise,
  type ExerciseInput,
  type ExerciseInputError,
} from '@/domain/exercise';
import { newId } from '@/lib/id';
import { db } from './database';

export class ExerciseError extends Error {
  readonly code: ExerciseInputError | 'duplicate_name' | 'not_found';
  constructor(code: ExerciseError['code']) {
    super(code);
    this.name = 'ExerciseError';
    this.code = code;
  }
}

export function listExercises(): Promise<Exercise[]> {
  return db.exercises.toArray();
}

export function getExercise(id: string): Promise<Exercise | undefined> {
  return db.exercises.get(id);
}

/** Referenced by any template or workout, so deleting it would break history. */
export async function isExerciseInUse(id: string): Promise<boolean> {
  const [templates, workouts] = await Promise.all([
    db.templates.where('exerciseIds').equals(id).count(),
    db.workouts.where('exerciseIds').equals(id).count(),
  ]);
  return templates + workouts > 0;
}

export async function createExercise(input: ExerciseInput): Promise<Exercise> {
  const value = validOrThrow(input);
  return db.transaction('rw', db.exercises, async () => {
    await assertNameAvailable(value.name);
    const exercise: Exercise = {
      ...value,
      id: newId(),
      isCustom: true,
      archived: false,
      createdAt: Date.now(),
    };
    await db.exercises.add(exercise);
    return exercise;
  });
}

export async function updateExercise(id: string, input: ExerciseInput): Promise<Exercise> {
  const value = validOrThrow(input);
  return db.transaction('rw', db.exercises, async () => {
    const existing = await requireExercise(id);
    await assertNameAvailable(value.name, id);
    const updated = { ...existing, ...value };
    await db.exercises.put(updated);
    return updated;
  });
}

/** Deletes an unused exercise; archives one that is in use. */
export async function removeExercise(id: string): Promise<'deleted' | 'archived'> {
  return db.transaction('rw', [db.exercises, db.templates, db.workouts], async () => {
    await requireExercise(id);
    if (await isExerciseInUse(id)) {
      await db.exercises.update(id, { archived: true });
      return 'archived';
    }
    await db.exercises.delete(id);
    return 'deleted';
  });
}

export async function restoreExercise(id: string): Promise<void> {
  await db.transaction('rw', db.exercises, async () => {
    const existing = await requireExercise(id);
    await assertNameAvailable(existing.name, id);
    await db.exercises.update(id, { archived: false });
  });
}

function validOrThrow(input: ExerciseInput): ExerciseInput {
  const result = validateExerciseInput(input);
  if (!result.ok) throw new ExerciseError(result.error);
  return result.value;
}

async function requireExercise(id: string): Promise<Exercise> {
  const exercise = await db.exercises.get(id);
  if (!exercise) throw new ExerciseError('not_found');
  return exercise;
}

/** Names must be unique among active exercises (archived ones don't block). */
async function assertNameAvailable(name: string, exceptId?: string): Promise<void> {
  const key = exerciseNameKey(name);
  const clash = await db.exercises
    .filter((e) => !e.archived && e.id !== exceptId && exerciseNameKey(e.name) === key)
    .first();
  if (clash) throw new ExerciseError('duplicate_name');
}
