import { describe, expect, it } from 'vitest';
import './testSetup';
import { newTemplateExercise } from '@/domain/template';
import { newWorkoutExercise, type Workout } from '@/domain/workout';
import { db } from './database';
import { saveTemplate } from './templateRepository';
import {
  cancelActiveWorkout,
  finishActiveWorkout,
  getActiveWorkout,
  getWorkout,
  previousSetsByExercise,
  startWorkout,
  updateActiveWorkout,
  type WorkoutErrorCode,
} from './workoutRepository';

const expectError = (p: Promise<unknown>, code: WorkoutErrorCode) =>
  expect(p).rejects.toMatchObject({ name: 'WorkoutError', code });

const finished = (id: string, startedAt: number, weightKg: number): Workout => ({
  id,
  name: 'W',
  status: 'finished',
  startedAt,
  finishedAt: startedAt + 1,
  exercises: [
    {
      exerciseId: 'seed:dip',
      restSeconds: 60,
      sets: [{ isWarmup: false, weightKg, reps: 10, completed: true }],
    },
  ],
  exerciseIds: ['seed:dip'],
});

describe('startWorkout', () => {
  it('starts from a template and allows only one active workout', async () => {
    const t = await saveTemplate({ name: 'Push', exercises: [newTemplateExercise('seed:dip')] });
    const w = await startWorkout(t.id);
    expect(w).toMatchObject({ status: 'active', templateId: t.id, name: 'Push' });
    expect(await getActiveWorkout()).toEqual(w);
    await expectError(startWorkout(), 'already_active');
  });

  it('starts empty, and rejects unknown templates', async () => {
    await expectError(startWorkout('nope'), 'template_not_found');
    expect((await startWorkout()).exercises).toEqual([]);
  });
});

describe('updateActiveWorkout', () => {
  it('persists every change and keeps exerciseIds in sync', async () => {
    await startWorkout();
    await updateActiveWorkout((w) => ({
      ...w,
      exercises: [newWorkoutExercise('seed:deadlift')],
    }));
    const stored = await getActiveWorkout();
    expect(stored?.exerciseIds).toEqual(['seed:deadlift']);
    expect(await db.workouts.where('exerciseIds').equals('seed:deadlift').count()).toBe(1);
  });

  it('aborts without writing when the change throws', async () => {
    const w = await startWorkout();
    await expect(
      updateActiveWorkout(() => {
        throw new Error('nope');
      }),
    ).rejects.toThrow('nope');
    expect(await getActiveWorkout()).toEqual(w);
  });

  it('fails without an active workout', async () => {
    await expectError(
      updateActiveWorkout((w) => w),
      'no_active',
    );
  });
});

describe('finish / cancel', () => {
  it('finishes, keeping completed sets only', async () => {
    await startWorkout();
    await updateActiveWorkout((w) => ({
      ...w,
      exercises: [
        {
          exerciseId: 'seed:dip',
          restSeconds: 60,
          sets: [
            { isWarmup: false, reps: 10, completed: true },
            { isWarmup: false, reps: 10, completed: false },
          ],
        },
      ],
    }));
    const done = await finishActiveWorkout();
    expect(done.status).toBe('finished');
    expect(done.exercises[0]?.sets).toHaveLength(1);
    expect(await getActiveWorkout()).toBeUndefined();
    expect(await getWorkout(done.id)).toEqual(done);
  });

  it('refuses to finish with nothing completed, keeping the workout active', async () => {
    await startWorkout();
    await expectError(finishActiveWorkout(), 'no_completed_sets');
    expect(await getActiveWorkout()).toBeDefined();
  });

  it('cancel discards the workout entirely', async () => {
    await startWorkout();
    await cancelActiveWorkout();
    expect(await db.workouts.count()).toBe(0);
    await cancelActiveWorkout(); // no-op without an active workout
  });
});

describe('previousSetsByExercise', () => {
  it('uses the most recent finished workout and ignores the active one', async () => {
    await db.workouts.bulkAdd([finished('old', 1000, 10), finished('new', 2000, 20)]);
    await startWorkout();
    await updateActiveWorkout((w) => ({
      ...w,
      exercises: [
        {
          exerciseId: 'seed:dip',
          restSeconds: 60,
          sets: [{ isWarmup: false, weightKg: 99, reps: 1, completed: true }],
        },
      ],
    }));
    const prev = await previousSetsByExercise(['seed:dip', 'seed:deadlift', 'seed:dip']);
    expect(prev.get('seed:dip')).toEqual({ warmup: [], working: [{ weightKg: 20, reps: 10 }] });
    expect(prev.has('seed:deadlift')).toBe(false);
  });
});
