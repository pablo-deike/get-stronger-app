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
  /**
   * Done back to back with the next exercise, without rest between them.
   * Consecutive linked exercises form one superset; only `true` is stored.
   */
  supersetWithNext?: true;
};

type Entries<S extends SetLike> = readonly ExerciseEntry<S>[];

export const DEFAULT_REST_SECONDS = 120;

/** Sets or clears the superset link of one exercise (`undefined` rather than `false`). */
function withLink<E extends { supersetWithNext?: true }>(entry: E, linked: boolean): E {
  const copy = { ...entry };
  if (linked) copy.supersetWithNext = true;
  else delete copy.supersetWithNext;
  return copy;
}

/** The last exercise can't link to a next one. */
function closeLastLink<S extends SetLike>(entries: ExerciseEntry<S>[]): ExerciseEntry<S>[] {
  const last = entries.at(-1);
  return last?.supersetWithNext ? [...entries.slice(0, -1), withLink(last, false)] : entries;
}

/** Moving an exercise takes it out of any superset, at its old and its new place. */
export function moveExercise<S extends SetLike>(entries: Entries<S>, from: number, to: number) {
  if (from === to || !entries[from] || !entries[to]) return [...entries];
  const unlinked = entries.map((e, i) => (i === from || i === from - 1 ? withLink(e, false) : e));
  const moved = moveItem(unlinked, from, to);
  return closeLastLink(moved.map((e, i) => (i === to - 1 ? withLink(e, false) : e)));
}

/**
 * Removes exercises while keeping supersets intact: the exercise before a
 * removed one stays linked only if the removed one was linked onwards.
 */
export function keepExercises<S extends SetLike>(
  entries: Entries<S>,
  keep: (entry: ExerciseEntry<S>) => boolean,
): ExerciseEntry<S>[] {
  const out: ExerciseEntry<S>[] = [];
  for (const entry of entries) {
    const prev = out.at(-1);
    if (keep(entry)) out.push(entry);
    else if (prev?.supersetWithNext && !entry.supersetWithNext) {
      out[out.length - 1] = withLink(prev, false);
    }
  }
  return closeLastLink(out);
}

export function removeExercise<S extends SetLike>(entries: Entries<S>, index: number) {
  const target = entries[index];
  return keepExercises(entries, (e) => e !== target);
}

/** Links an exercise to the next one, or unlinks it. */
export function toggleSupersetWithNext<S extends SetLike>(entries: Entries<S>, index: number) {
  if (index >= entries.length - 1) return [...entries];
  return updateAt(entries, index, (e) => withLink(e, !e.supersetWithNext));
}

export type SupersetPosition = { inSuperset: boolean; first: boolean; last: boolean };

/** Where an exercise sits in its superset, for drawing the group. */
export function supersetPosition(
  entries: readonly { supersetWithNext?: true }[],
  index: number,
): SupersetPosition {
  const linkedFromPrev = entries[index - 1]?.supersetWithNext === true;
  const linkedToNext = entries[index]?.supersetWithNext === true;
  return {
    inSuperset: linkedFromPrev || linkedToNext,
    first: !linkedFromPrev,
    last: !linkedToNext,
  };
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
 * Rest to start after completing a set (WO-8): none when a drop set follows,
 * as it's done straight away, and none inside a superset until its last
 * exercise, as the next exercise follows straight away.
 */
export function restAfterSet(entry: ExerciseEntry<SetLike>, setIndex: number): number {
  if (entry.sets[setIndex + 1]?.kind === 'drop') return 0;
  if (entry.supersetWithNext) return 0;
  return entry.restSeconds;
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
