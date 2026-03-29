import { openDatabaseSync, SQLiteDatabase } from 'expo-sqlite';
import { drizzle, ExpoSQLiteDatabase } from 'drizzle-orm/expo-sqlite';
import * as SecureStore from 'expo-secure-store';
import * as schema from './schema';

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

  // Try SQLCipher encryption — silently skipped in Expo Go where SQLCipher isn't compiled in.
  try {
    await expo.execAsync(`PRAGMA key = '${key}'`);
    console.log('[DB] SQLCipher key set');
  } catch (err) {
    console.warn('[DB] PRAGMA key failed (expected in Expo Go):', err);
  }

  // Run schema creation directly — more reliable than drizzle migrate with
  // babel-plugin-inline-import which can fail to bundle .sql files.
  try {
    await expo.execAsync(
      `CREATE TABLE IF NOT EXISTS moments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        text TEXT NOT NULL,
        mood TEXT,
        tags TEXT,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      );`
    );
    console.log('[DB] moments table ready');
  } catch (err) {
    console.error('[DB] Failed to create moments table:', err);
    throw err;
  }

  // FTS5 may not be available in Expo Go — wrap in try-catch
  try {
    await expo.execAsync(
      `CREATE VIRTUAL TABLE IF NOT EXISTS moments_fts USING fts5(
        text, content='moments', content_rowid='id'
      );`
    );
    await expo.execAsync(
      `CREATE TRIGGER IF NOT EXISTS moments_ai AFTER INSERT ON moments BEGIN
        INSERT INTO moments_fts(rowid, text) VALUES (new.id, new.text);
      END;`
    );
    await expo.execAsync(
      `CREATE TRIGGER IF NOT EXISTS moments_ad AFTER DELETE ON moments BEGIN
        INSERT INTO moments_fts(moments_fts, rowid, text) VALUES ('delete', old.id, old.text);
      END;`
    );
    await expo.execAsync(
      `CREATE TRIGGER IF NOT EXISTS moments_au AFTER UPDATE ON moments BEGIN
        INSERT INTO moments_fts(moments_fts, rowid, text) VALUES ('delete', old.id, old.text);
        INSERT INTO moments_fts(rowid, text) VALUES (new.id, new.text);
      END;`
    );
    console.log('[DB] FTS5 ready');
  } catch (err) {
    console.warn('[DB] FTS5 setup failed (search will use LIKE fallback):', err);
  }

  console.log('[DB] Schema ready');

  const db = drizzle(expo, { schema });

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
