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

  // ─── UUID migration ────────────────────────────────────────────────────────
  // If moments table exists with INTEGER id, migrate to TEXT UUID.
  // Preserves existing data by CAST-ing the old integer id to text.
  try {
    const tableInfo = await expo.getAllAsync<{ name: string; type: string }>(
      `PRAGMA table_info(moments)`
    );
    const idColumn = tableInfo.find((col) => col.name === 'id');
    if (idColumn && idColumn.type === 'INTEGER') {
      console.log('[DB] Migrating moments.id from INTEGER to TEXT UUID...');
      await expo.execAsync(
        `CREATE TABLE IF NOT EXISTS moments_new (
          id TEXT PRIMARY KEY,
          text TEXT NOT NULL,
          mood TEXT,
          tags TEXT,
          created_at INTEGER NOT NULL,
          updated_at INTEGER NOT NULL
        );`
      );
      await expo.execAsync(
        `INSERT OR IGNORE INTO moments_new (id, text, mood, tags, created_at, updated_at)
          SELECT CAST(id AS TEXT), text, mood, tags, created_at, updated_at FROM moments;`
      );
      await expo.execAsync(`DROP TABLE moments;`);
      await expo.execAsync(`ALTER TABLE moments_new RENAME TO moments;`);
      console.log('[DB] moments.id migration to TEXT UUID complete');
    }
  } catch (err) {
    console.warn('[DB] UUID migration failed (may already be migrated):', err);
  }

  // ─── moments table ────────────────────────────────────────────────────────
  // Create fresh if it doesn't exist yet (new installs after migration).
  try {
    await expo.execAsync(
      `CREATE TABLE IF NOT EXISTS moments (
        id TEXT PRIMARY KEY,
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

  // ─── sync_queue table ─────────────────────────────────────────────────────
  try {
    await expo.execAsync(
      `CREATE TABLE IF NOT EXISTS sync_queue (
        id TEXT PRIMARY KEY,
        entity TEXT NOT NULL,
        entity_id TEXT NOT NULL,
        op TEXT NOT NULL,
        payload TEXT NOT NULL,
        idempotency_key TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        attempts INTEGER NOT NULL DEFAULT 0,
        next_attempt_at INTEGER NOT NULL DEFAULT 0,
        created_at INTEGER NOT NULL
      );
      CREATE UNIQUE INDEX IF NOT EXISTS sync_queue_idem_idx ON sync_queue(idempotency_key);
      CREATE INDEX IF NOT EXISTS sync_queue_status_idx ON sync_queue(status, next_attempt_at);`
    );
    console.log('[DB] sync_queue table ready');
  } catch (err) {
    console.error('[DB] Failed to create sync_queue table:', err);
    throw err;
  }

  // ─── reflections table ────────────────────────────────────────────────────
  try {
    await expo.execAsync(
      `CREATE TABLE IF NOT EXISTS reflections (
        id TEXT PRIMARY KEY,
        date TEXT NOT NULL,
        q1_open TEXT,
        q2_scale INTEGER,
        q3_choice TEXT,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      );`
    );
    console.log('[DB] reflections table ready');
  } catch (err) {
    console.error('[DB] Failed to create reflections table:', err);
    throw err;
  }

  // ─── FTS5 (standalone, no content sync — TEXT id incompatible with rowid) ─
  // Drop old content-synced FTS5 setup (triggers used integer rowid).
  // Recreate as standalone table with manual sync via queries.
  try {
    await expo.execAsync(`DROP TABLE IF EXISTS moments_fts;`);
    await expo.execAsync(`DROP TRIGGER IF EXISTS moments_ai;`);
    await expo.execAsync(`DROP TRIGGER IF EXISTS moments_ad;`);
    await expo.execAsync(`DROP TRIGGER IF EXISTS moments_au;`);
    await expo.execAsync(
      `CREATE VIRTUAL TABLE IF NOT EXISTS moments_fts USING fts5(text, id);`
    );
    // Repopulate from current moments (handles migration case)
    await expo.execAsync(
      `INSERT INTO moments_fts(text, id) SELECT text, id FROM moments;`
    );
    console.log('[DB] FTS5 ready (standalone)');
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
