import { eq, desc } from 'drizzle-orm';
import * as schema from '../schema';
import { moments, InsertMoment, SelectMoment } from '../schema';
import { DbInstance } from '../client';

// ─── UUID generation ──────────────────────────────────────────────────────────

function generateUUID(): string {
  // Use crypto.randomUUID() when available (available in Hermes via expo-crypto polyfill)
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  // Fallback UUID v4 pattern
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// ─── Create ──────────────────────────────────────────────────────────────────

export async function createMoment(
  db: DbInstance,
  input: { text: string; mood?: string; tags?: string }
): Promise<SelectMoment> {
  const now = Date.now();
  const id = generateUUID();
  const values: InsertMoment = {
    id,
    text: input.text,
    mood: input.mood ?? null,
    tags: input.tags ?? null,
    createdAt: now,
    updatedAt: now,
  };

  const result = await db.insert(moments).values(values).returning();

  // Keep standalone FTS5 in sync
  try {
    await db.$client.runAsync(
      `INSERT INTO moments_fts(text, id) VALUES (?, ?)`,
      [values.text, id]
    );
  } catch {
    // FTS5 not available — degraded gracefully
  }

  return result[0];
}

// ─── Read ─────────────────────────────────────────────────────────────────────

export async function getMoments(
  db: DbInstance,
  options: { limit?: number; offset?: number } = {}
): Promise<SelectMoment[]> {
  const { limit = 50, offset = 0 } = options;
  return db
    .select()
    .from(moments)
    .orderBy(desc(moments.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function getMomentById(
  db: DbInstance,
  id: string
): Promise<SelectMoment | undefined> {
  const result = await db.select().from(moments).where(eq(moments.id, id));
  return result[0];
}

// ─── Update ───────────────────────────────────────────────────────────────────

export async function updateMoment(
  db: DbInstance,
  id: string,
  input: { text?: string; mood?: string | null; tags?: string | null }
): Promise<SelectMoment | undefined> {
  const result = await db
    .update(moments)
    .set({ ...input, updatedAt: Date.now() })
    .where(eq(moments.id, id))
    .returning();

  // Keep standalone FTS5 in sync
  if (result[0] && input.text !== undefined) {
    try {
      await db.$client.runAsync(
        `DELETE FROM moments_fts WHERE id = ?`,
        [id]
      );
      await db.$client.runAsync(
        `INSERT INTO moments_fts(text, id) VALUES (?, ?)`,
        [result[0].text, id]
      );
    } catch {
      // FTS5 not available — degraded gracefully
    }
  }

  return result[0];
}

// ─── Delete ───────────────────────────────────────────────────────────────────

export async function deleteMoment(db: DbInstance, id: string): Promise<void> {
  await db.delete(moments).where(eq(moments.id, id));

  // Keep standalone FTS5 in sync
  try {
    await db.$client.runAsync(
      `DELETE FROM moments_fts WHERE id = ?`,
      [id]
    );
  } catch {
    // FTS5 not available — degraded gracefully
  }
}

// ─── Search (FTS5) ────────────────────────────────────────────────────────────

/**
 * Full-text search using the standalone FTS5 virtual table.
 *
 * Falls back to a standard date-ordered query when the search string is empty.
 * Uses prefix matching (trailing *) so results appear as the user types.
 *
 * FTS5 is standalone (not content-synced) — joins on moments.id = moments_fts.id.
 * Drizzle does not model FTS5 tables — raw SQL via db.$client is required.
 */
export async function searchMoments(
  db: DbInstance,
  query: string
): Promise<SelectMoment[]> {
  if (!query.trim()) {
    return getMoments(db);
  }

  const rawClient = db.$client;

  // Try FTS5 first, fall back to LIKE if FTS5 table doesn't exist
  try {
    const results = await rawClient.getAllAsync<SelectMoment>(
      `SELECT m.id, m.text, m.mood, m.tags, m.created_at AS createdAt, m.updated_at AS updatedAt
       FROM moments m
       JOIN moments_fts fts ON m.id = fts.id
       WHERE moments_fts MATCH ?
       ORDER BY rank`,
      [`${query.trim()}*`]
    );
    return results;
  } catch {
    // FTS5 not available — use LIKE fallback
    const results = await rawClient.getAllAsync<SelectMoment>(
      `SELECT id, text, mood, tags, created_at AS createdAt, updated_at AS updatedAt
       FROM moments
       WHERE text LIKE ?
       ORDER BY created_at DESC`,
      [`%${query.trim()}%`]
    );
    return results;
  }
}
