import { sql, gte, count } from 'drizzle-orm';
import { startOfDay, subDays } from 'date-fns';
import { moments } from '../schema';
import { DbInstance } from '../client';

// ─── Time Range ───────────────────────────────────────────────────────────────

export type TimeRange = 'week' | 'month' | 'all';

/**
 * Convert a TimeRange into a Unix millisecond boundary for SQL WHERE clauses.
 * 'week'  → start of day, 7 days ago
 * 'month' → start of day, 30 days ago
 * 'all'   → 0 (no lower bound)
 */
export function timeRangeToTimestamp(range: TimeRange): number {
  const now = new Date();
  if (range === 'week')  return startOfDay(subDays(now, 7)).getTime();
  if (range === 'month') return startOfDay(subDays(now, 30)).getTime();
  return 0;
}

// ─── Entry Count Gate ─────────────────────────────────────────────────────────

/**
 * Returns the total number of moments.
 * Used by useInsights to gate the <7 empty state.
 */
export async function getTotalMomentCount(db: DbInstance): Promise<number> {
  const rows = await db.select({ n: count() }).from(moments);
  return rows[0]?.n ?? 0;
}

// ─── Mood Trend ───────────────────────────────────────────────────────────────

/**
 * Group moments by calendar day bucket and mood, filtered to the given time range.
 * dayBucket is a Unix ms timestamp floored to the start of the day.
 * Used for the mood trend area chart.
 */
export async function getMoodTrend(db: DbInstance, since: number) {
  return db
    .select({
      dayBucket: sql<number>`(${moments.createdAt} / 86400000) * 86400000`,
      mood: moments.mood,
      count: count(),
    })
    .from(moments)
    .where(gte(moments.createdAt, since))
    .groupBy(
      sql`(${moments.createdAt} / 86400000) * 86400000`,
      moments.mood
    )
    .orderBy(sql`(${moments.createdAt} / 86400000) * 86400000`);
}

// ─── Tag Frequency ────────────────────────────────────────────────────────────

/**
 * Count how often each tag appears across all moments in the time range.
 * Uses SQLite's json_each() table-valued function to expand the JSON tag array.
 * Raw SQL required — Drizzle cannot express json_each virtual tables.
 */
export async function getTagFrequency(
  db: DbInstance,
  since: number
): Promise<Array<{ tagId: string; count: number }>> {
  return db.$client.getAllAsync<{ tagId: string; count: number }>(
    `SELECT
       json_each.value AS tagId,
       COUNT(*) AS count
     FROM moments, json_each(moments.tags)
     WHERE moments.created_at >= ?
       AND moments.tags IS NOT NULL
     GROUP BY json_each.value
     ORDER BY count DESC
     LIMIT 12`,
    [since]
  );
}

// ─── Tag Co-occurrence ────────────────────────────────────────────────────────

/**
 * Find which tag pairs appear together most frequently.
 * Self-join on json_each with a.value < b.value ensures each pair is counted once.
 * Raw SQL required — Drizzle cannot express self-joins on virtual tables.
 */
export async function getTagCoOccurrence(
  db: DbInstance,
  since: number
): Promise<Array<{ tagA: string; tagB: string; count: number }>> {
  return db.$client.getAllAsync<{ tagA: string; tagB: string; count: number }>(
    `SELECT
       a.value AS tagA,
       b.value AS tagB,
       COUNT(*) AS count
     FROM moments,
          json_each(moments.tags) AS a,
          json_each(moments.tags) AS b
     WHERE a.value < b.value
       AND moments.created_at >= ?
       AND moments.tags IS NOT NULL
     GROUP BY a.value, b.value
     ORDER BY count DESC
     LIMIT 10`,
    [since]
  );
}

// ─── Mood by Hour ─────────────────────────────────────────────────────────────

/**
 * Compute mood distribution by hour of day.
 * CRITICAL: created_at is stored as Unix ms — must divide by 1000 before strftime.
 * 'localtime' modifier converts UTC seconds to the device's local timezone.
 */
export async function getMoodByHour(
  db: DbInstance,
  since: number
): Promise<Array<{ hour: number; mood: string; count: number }>> {
  return db.$client.getAllAsync<{ hour: number; mood: string; count: number }>(
    `SELECT
       CAST(strftime('%H', datetime(created_at / 1000, 'unixepoch', 'localtime')) AS INTEGER) AS hour,
       mood,
       COUNT(*) AS count
     FROM moments
     WHERE created_at >= ?
       AND mood IS NOT NULL
     GROUP BY hour, mood
     ORDER BY hour`,
    [since]
  );
}
