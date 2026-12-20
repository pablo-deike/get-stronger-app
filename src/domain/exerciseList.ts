import { moveItem, removeAt, updateAt } from '@/lib/list';
import { formatRest } from '@/lib/time';

/**
 * Warm-ups prepare, working sets count, drop sets continue a working set at a
 * lower weight without rest (they add volume but never set records).
 */
export const SET_KINDS = ['warmup', 'working', 'drop'] as const;
export type SetKind = (typeof SET_KINDS)[number];
export type SetLike = { kind: SetKind };

/**
 * Operations shared by templates and workouts: both are an ordered list of
 * exercises, each with a rest time and an ordered list of sets.
 */
export type ExerciseEntry<S extends SetLike> = {
  exerciseId: string;
  restSeconds: number;
  sets: S[];
};

type Entries<S extends SetLike> = readonly ExerciseEntry<S>[];

export const DEFAULT_REST_SECONDS = 120;

export function moveExercise<S extends SetLike>(entries: Entries<S>, from: number, to: number) {
  return moveItem(entries, from, to);
}

export function removeExercise<S extends SetLike>(entries: Entries<S>, index: number) {
  return removeAt(entries, index);
}

export function setRest<S extends SetLike>(
  entries: Entries<S>,
  index: number,
  restSeconds: number,
) {
  return updateAt(entries, index, (e) => ({ ...e, restSeconds }));
}

/** Appends a set built from the last working set (or from nothing), as working sets repeat. */
export function addSet<S extends SetLike>(
  entries: Entries<S>,
  index: number,
  makeSet: (lastWorking: S | undefined) => S,
) {
  return updateAt(entries, index, (e) => ({
    ...e,
    sets: [...e.sets, makeSet(e.sets.findLast((s) => s.kind === 'working'))],
  }));
}

export function removeSet<S extends SetLike>(entries: Entries<S>, index: number, setIndex: number) {
  return updateAt(entries, index, (e) => ({ ...e, sets: removeAt(e.sets, setIndex) }));
}

export function updateSet<S extends SetLike>(
  entries: Entries<S>,
  index: number,
  setIndex: number,
  update: (set: S) => S,
) {
  return updateAt(entries, index, (e) => ({ ...e, sets: updateAt(e.sets, setIndex, update) }));
}

export function setKind<S extends SetLike>(
  entries: Entries<S>,
  index: number,
  setIndex: number,
  kind: SetKind,
) {
  return updateSet(entries, index, setIndex, (s) => ({ ...s, kind }));
}

/** Labels for set rows: warm-ups "W", drop sets "D", working sets numbered 1, 2, 3… */
export function setLabels(sets: readonly SetLike[]): string[] {
  let n = 0;
  return sets.map((s) => (s.kind === 'warmup' ? 'W' : s.kind === 'drop' ? 'D' : String(++n)));
}

/** Position of a set among the sets of the same kind. */
export function indexWithinKind(sets: readonly SetLike[], setIndex: number): number {
  const target = sets[setIndex];
  if (!target) return -1;
  return sets.slice(0, setIndex).filter((s) => s.kind === target.kind).length;
}

/**
 * Rest to start after completing a set: none when a drop set follows, since a
 * drop set is done straight away (WO-8).
 */
export function restAfterSet(entry: ExerciseEntry<SetLike>, setIndex: number): number {
  return entry.sets[setIndex + 1]?.kind === 'drop' ? 0 : entry.restSeconds;
}

/** Unique exercise ids in order of first appearance (for the multi-entry index). */
export function exerciseIdsOf(entries: readonly { exerciseId: string }[]): string[] {
  return [...new Set(entries.map((e) => e.exerciseId))];
}

const REST_OPTIONS_SECONDS = [
  0, 30, 45, 60, 75, 90, 105, 120, 150, 180, 210, 240, 270, 300, 360, 420, 480, 600,
];

/** Rest choices for selects, keyed by seconds: { "90": "1:30", … }. */
export const REST_OPTIONS: Readonly<Record<string, string>> = Object.fromEntries(
  REST_OPTIONS_SECONDS.map((s) => [String(s), formatRest(s)]),
);
