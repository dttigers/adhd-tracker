import { eq, desc } from 'drizzle-orm';
import * as schema from '../schema';
import { moments, InsertMoment, SelectMoment } from '../schema';
import { DbInstance } from '../client';

// ─── Create ──────────────────────────────────────────────────────────────────

export async function createMoment(
  db: DbInstance,
  input: { text: string; mood?: string; tags?: string }
): Promise<SelectMoment> {
  const now = Date.now();
  const values: InsertMoment = {
    text: input.text,
    mood: input.mood ?? null,
    tags: input.tags ?? null,
    createdAt: now,
    updatedAt: now,
  };

  const result = await db.insert(moments).values(values).returning();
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
  id: number
): Promise<SelectMoment | undefined> {
  const result = await db.select().from(moments).where(eq(moments.id, id));
  return result[0];
}

// ─── Update ───────────────────────────────────────────────────────────────────

export async function updateMoment(
  db: DbInstance,
  id: number,
  input: { text?: string; mood?: string | null; tags?: string | null }
): Promise<SelectMoment | undefined> {
  const result = await db
    .update(moments)
    .set({ ...input, updatedAt: Date.now() })
    .where(eq(moments.id, id))
    .returning();
  return result[0];
}

// ─── Delete ───────────────────────────────────────────────────────────────────

export async function deleteMoment(db: DbInstance, id: number): Promise<void> {
  await db.delete(moments).where(eq(moments.id, id));
}

// ─── Search (FTS5) ────────────────────────────────────────────────────────────

/**
 * Full-text search using the FTS5 virtual table.
 *
 * Falls back to a standard date-ordered query when the search string is empty.
 * Uses prefix matching (trailing *) so results appear as the user types.
 *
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
       JOIN moments_fts fts ON m.id = fts.rowid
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
