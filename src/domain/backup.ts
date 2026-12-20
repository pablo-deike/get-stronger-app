import { BODY_PARTS, EQUIPMENT, TRACKING_TYPES, type Exercise } from './exercise';
import { exerciseIdsOf, SET_KINDS } from './exerciseList';
import { withDefaults, type Settings } from './settings';
import type { Template } from './template';
import { upgradeSetKinds } from './upgrades';
import type { Workout } from './workout';

export const BACKUP_APP = 'get-stronger';

export type Backup = {
  app: typeof BACKUP_APP;
  /** Database version that wrote it; newer files are refused. */
  schemaVersion: number;
  exportedAt: number;
  exercises: Exercise[];
  templates: Template[];
  workouts: Workout[];
  settings: Settings;
};

export type BackupError =
  'not_json' | 'not_a_backup' | 'newer_version' | 'invalid_data' | 'missing_exercise';

export type ParsedBackup = { ok: true; backup: Backup } | { ok: false; error: BackupError };

export function backupFileName(now: number): string {
  const d = new Date(now);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `get-stronger-backup-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}.json`;
}

export function serializeBackup(backup: Backup): string {
  return JSON.stringify(backup);
}

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const isStr = (v: unknown): v is string => typeof v === 'string';
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isBool = (v: unknown): v is boolean => typeof v === 'boolean';
const optional = (v: unknown, check: (x: unknown) => boolean) => v === undefined || check(v);
const isAmount = (v: unknown) => isNum(v) && v >= 0;
const isPositive = (v: unknown) => isNum(v) && v > 0;
const arrayOf = (v: unknown, check: (x: unknown) => boolean) => Array.isArray(v) && v.every(check);
const oneOf = (keys: object) => (v: unknown) => isStr(v) && Object.hasOwn(keys, v);

const isExercise = (v: unknown) =>
  isObj(v) &&
  isStr(v.id) &&
  isStr(v.name) &&
  oneOf(BODY_PARTS)(v.bodyPart) &&
  oneOf(EQUIPMENT)(v.equipment) &&
  oneOf(TRACKING_TYPES)(v.trackingType) &&
  isBool(v.isCustom) &&
  isBool(v.archived) &&
  isNum(v.createdAt);

const isSetKind = (v: unknown) => SET_KINDS.some((k) => k === v);

const isTemplateSet = (v: unknown) =>
  isObj(v) &&
  isSetKind(v.kind) &&
  optional(v.targetWeightKg, isAmount) &&
  optional(v.targetReps, isAmount);

const isWorkoutSet = (v: unknown) =>
  isObj(v) &&
  isSetKind(v.kind) &&
  isBool(v.completed) &&
  optional(v.weightKg, isAmount) &&
  optional(v.reps, isAmount) &&
  optional(v.completedAt, isNum);

const isExerciseEntry = (isSet: (v: unknown) => boolean) => (v: unknown) =>
  isObj(v) &&
  isStr(v.exerciseId) &&
  isAmount(v.restSeconds) &&
  arrayOf(v.sets, isSet) &&
  optional(v.supersetWithNext, (x) => x === true);

const isTemplate = (v: unknown) =>
  isObj(v) &&
  isStr(v.id) &&
  isStr(v.name) &&
  isNum(v.createdAt) &&
  isNum(v.updatedAt) &&
  arrayOf(v.exercises, isExerciseEntry(isTemplateSet));

const isWorkout = (v: unknown) =>
  isObj(v) &&
  isStr(v.id) &&
  isStr(v.name) &&
  (v.status === 'active' || v.status === 'finished') &&
  isNum(v.startedAt) &&
  optional(v.finishedAt, isNum) &&
  optional(v.templateId, isStr) &&
  optional(v.note, isStr) &&
  arrayOf(v.exercises, isExerciseEntry(isWorkoutSet));

const isSettings = (v: unknown) =>
  isObj(v) &&
  optional(v.unit, (u) => u === 'kg' || u === 'lb') &&
  optional(v.defaultRestSeconds, isAmount) &&
  optional(v.soundEnabled, isBool) &&
  optional(v.vibrationEnabled, isBool) &&
  optional(v.weightStepKg, isPositive) &&
  optional(v.weightStepLb, isPositive) &&
  optional(v.lastBackupAt, isNum);

/**
 * Checks a backup file before anything is replaced (ST-4), upgrading files from
 * older versions first. Derived fields (`exerciseIds`) are rebuilt rather than trusted.
 */
export function parseBackup(text: string, currentSchemaVersion: number): ParsedBackup {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, error: 'not_json' };
  }
  if (!isObj(data) || data.app !== BACKUP_APP || !isNum(data.schemaVersion)) {
    return { ok: false, error: 'not_a_backup' };
  }
  if (data.schemaVersion > currentSchemaVersion) return { ok: false, error: 'newer_version' };
  // Backups from older versions go through the same upgrades as the database.
  if (data.schemaVersion < 3) {
    for (const doc of [data.templates, data.workouts].flat()) upgradeSetKinds(doc);
  }
  if (
    !isNum(data.exportedAt) ||
    !arrayOf(data.exercises, isExercise) ||
    !arrayOf(data.templates, isTemplate) ||
    !arrayOf(data.workouts, isWorkout) ||
    !optional(data.settings, isSettings)
  ) {
    return { ok: false, error: 'invalid_data' };
  }

  // Safe: every element was checked above.
  const exercises = data.exercises as Exercise[];
  const templates = (data.templates as Omit<Template, 'exerciseIds'>[]).map((t) => ({
    ...t,
    exerciseIds: exerciseIdsOf(t.exercises),
  }));
  const workouts = (data.workouts as Omit<Workout, 'exerciseIds'>[]).map((w) => ({
    ...w,
    exerciseIds: exerciseIdsOf(w.exercises),
  }));

  const known = new Set(exercises.map((e) => e.id));
  const referenced = [...templates, ...workouts].flatMap((x) => x.exerciseIds);
  if (!referenced.every((id) => known.has(id))) return { ok: false, error: 'missing_exercise' };

  return {
    ok: true,
    backup: {
      app: BACKUP_APP,
      schemaVersion: data.schemaVersion,
      exportedAt: data.exportedAt,
      exercises,
      templates,
      workouts,
      settings: withDefaults(data.settings as Partial<Settings> | undefined),
    },
  };
}

export type BackupSummary = {
  exportedAt: number;
  workouts: number;
  templates: number;
  customExercises: number;
  firstWorkoutAt?: number;
  lastWorkoutAt?: number;
};

export function summarizeBackup(backup: Backup): BackupSummary {
  const finished = backup.workouts.filter((w) => w.status === 'finished');
  const starts = finished.map((w) => w.startedAt);
  return {
    exportedAt: backup.exportedAt,
    workouts: finished.length,
    templates: backup.templates.length,
    customExercises: backup.exercises.filter((e) => e.isCustom).length,
    firstWorkoutAt: starts.length ? Math.min(...starts) : undefined,
    lastWorkoutAt: starts.length ? Math.max(...starts) : undefined,
  };
}
