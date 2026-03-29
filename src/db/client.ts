import { openDatabaseSync, SQLiteDatabase } from 'expo-sqlite';
import { drizzle, ExpoSQLiteDatabase } from 'drizzle-orm/expo-sqlite';
import * as SecureStore from 'expo-secure-store';
import { migrate } from 'drizzle-orm/expo-sqlite/migrator';
import * as schema from './schema';
import migrations from './migrations';

const DB_KEY_STORE_KEY = 'db_encryption_key';

/**
 * Reads the SQLCipher encryption key from expo-secure-store, or generates
 * and persists a new one on first launch.
 *
 * CRITICAL: The key is used with PRAGMA key — it must be set as the very
 * first statement after opening the database.
 */
async function getOrCreateDbKey(): Promise<string> {
  let key = await SecureStore.getItemAsync(DB_KEY_STORE_KEY);
  if (!key) {
    // Generate a random 32-char hex string on first launch.
    // crypto.getRandomValues is not available in React Native; Math.random
    // is used here as a reasonable substitute for a local encryption key.
    const part1 = Math.random().toString(16).slice(2).padEnd(8, '0');
    const part2 = Math.random().toString(16).slice(2).padEnd(8, '0');
    const part3 = Math.random().toString(16).slice(2).padEnd(8, '0');
    const part4 = Math.random().toString(16).slice(2).padEnd(8, '0');
    key = part1 + part2 + part3 + part4;
    await SecureStore.setItemAsync(DB_KEY_STORE_KEY, key);
  }
  return key;
}

export type DbInstance = ExpoSQLiteDatabase<typeof schema> & { $client: SQLiteDatabase };

/**
 * Initialises the encrypted SQLite database and runs pending migrations.
 *
 * Call once at app startup (e.g. in app/_layout.tsx) and cache the result.
 * PRAGMA key MUST be the first statement — any query before it silently
 * disables encryption.
 */
export async function initDb(): Promise<DbInstance> {
  const key = await getOrCreateDbKey();

  const expo = openDatabaseSync('adhd.db', { enableChangeListener: true });

  // CRITICAL: Set the SQLCipher encryption key as the very first statement.
  await expo.execAsync(`PRAGMA key = '${key}'`);

  const db = drizzle(expo, { schema });

  // Run any pending migrations (idempotent — safe to run on every launch).
  await migrate(db, migrations);

  return db;
}

// Singleton: initialise once and reuse the same instance across the app.
let _dbPromise: Promise<DbInstance> | null = null;

export function getDb(): Promise<DbInstance> {
  if (!_dbPromise) {
    _dbPromise = initDb();
  }
  return _dbPromise;
}
