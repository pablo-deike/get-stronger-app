export type WorkoutSet = {
  isWarmup: boolean;
  /** For bodyweight exercises: added weight (may be empty). */
  weightKg?: number;
  reps?: number;
  completed: boolean;
  completedAt?: number;
};

export type WorkoutExercise = {
  exerciseId: string;
  restSeconds: number;
  sets: WorkoutSet[];
};

export type WorkoutStatus = 'active' | 'finished';

export type Workout = {
  id: string;
  templateId?: string;
  name: string;
  status: WorkoutStatus;
  startedAt: number;
  finishedAt?: number;
  note?: string;
  exercises: WorkoutExercise[];
  /** Derived from `exercises`, kept in sync on save; indexed for lookups. */
  exerciseIds: string[];
};
