import { eq, desc } from 'drizzle-orm';
import { reflections, InsertReflection, SelectReflection } from '../schema';
import { SelectMoment } from '../schema';
import { DbInstance } from '../client';
import { enqueueSync } from '../../services/sync/outbox';

// ─── UUID generation ──────────────────────────────────────────────────────────

function generateUUID(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// ─── Create ──────────────────────────────────────────────────────────────────

export async function createReflection(
  db: DbInstance,
  input: {
    date: string;
    q1Open?: string;
    q2Scale?: number;
    q3Choice?: string;
  },
  syncEnabled = false
): Promise<SelectReflection> {
  const now = Date.now();
  const id = generateUUID();

  const values: InsertReflection = {
    id,
    date: input.date,
    q1Open: input.q1Open ?? null,
    q2Scale: input.q2Scale ?? null,
    q3Choice: input.q3Choice ?? null,
    createdAt: now,
    updatedAt: now,
  };

  const result = await db.insert(reflections).values(values).returning();
  const created = result[0];
  console.log('[reflections] Created reflection:', created?.id);

  // Enqueue for sync if user has opted into cloud sync
  if (syncEnabled && created) {
    await enqueueSync(db, {
      entity: 'reflection',
      entityId: created.id,
      op: 'upsert',
      payload: JSON.stringify(created),
    });
  }

  return created;
}

// ─── Read ─────────────────────────────────────────────────────────────────────

export async function getReflectionByDate(
  db: DbInstance,
  date: string
): Promise<SelectReflection | undefined> {
  const result = await db
    .select()
    .from(reflections)
    .where(eq(reflections.date, date));
  return result[0];
}

export async function getRecentReflections(
  db: DbInstance,
  limit = 7
): Promise<SelectReflection[]> {
  return db
    .select()
    .from(reflections)
    .orderBy(desc(reflections.date))
    .limit(limit);
}

// ─── Today's moments (convenience) ───────────────────────────────────────────

/**
 * Returns all moments created today (local time).
 * Uses raw SQL for integer timestamp range comparison.
 */
export async function getTodaysMoments(db: DbInstance): Promise<SelectMoment[]> {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfTomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const startMs = startOfToday.getTime();
  const endMs = startOfTomorrow.getTime();

  const results = await db.$client.getAllAsync<{
    id: string;
    text: string;
    mood: string | null;
    tags: string | null;
    createdAt: number;
    updatedAt: number;
  }>(
    `SELECT id, text, mood, tags, created_at AS createdAt, updated_at AS updatedAt
     FROM moments
     WHERE created_at >= ? AND created_at < ?
     ORDER BY created_at DESC`,
    [startMs, endMs]
  );

  return results;
}
