import { db, type KeyValueRows } from './database';

export async function getValue<K extends keyof KeyValueRows>(
  key: K,
): Promise<KeyValueRows[K] | undefined> {
  const row = await db.kv.get(key);
  // Safe: rows under `key` are only ever written through setValue with the matching type.
  return row?.value as KeyValueRows[K] | undefined;
}

/** Stores the value, or removes it when `null`. */
export async function setValue<K extends keyof KeyValueRows>(
  key: K,
  value: KeyValueRows[K] | null,
): Promise<void> {
  if (value === null) await db.kv.delete(key);
  else await db.kv.put({ key, value });
}
