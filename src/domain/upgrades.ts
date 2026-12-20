/**
 * Conversions for data written by older versions of the app. Used by the
 * database upgrade and by restoring old backups, so both stay in step.
 * Works on unknown data: anything that isn't the old shape is left alone.
 */

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Schema 3: a set's `isWarmup: boolean` became `kind: 'warmup' | 'working' | 'drop'`. */
export function upgradeSetKinds(doc: unknown): void {
  if (!isObj(doc) || !Array.isArray(doc.exercises)) return;
  for (const entry of doc.exercises) {
    if (!isObj(entry) || !Array.isArray(entry.sets)) continue;
    for (const set of entry.sets) {
      if (!isObj(set) || !('isWarmup' in set)) continue;
      set.kind = set.isWarmup === true ? 'warmup' : 'working';
      delete set.isWarmup;
    }
  }
}
