import 'fake-indexeddb/auto';
import { afterEach, beforeEach } from 'vitest';
import { db } from './database';

// Fresh, freshly-seeded database for every test.
beforeEach(async () => {
  await db.open();
});
afterEach(async () => {
  await db.delete();
});
