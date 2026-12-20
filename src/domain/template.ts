export type TemplateSet = {
  isWarmup: boolean;
  targetWeightKg?: number;
  targetReps?: number;
};

export type TemplateExercise = {
  exerciseId: string;
  restSeconds: number;
  sets: TemplateSet[];
};

export type Template = {
  id: string;
  name: string;
  exercises: TemplateExercise[];
  /** Derived from `exercises`, kept in sync on save; indexed for lookups. */
  exerciseIds: string[];
  createdAt: number;
  updatedAt: number;
};
