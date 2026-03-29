import { DbInstance } from '../../db/client';

// ─── UUID generation ──────────────────────────────────────────────────────────

export function generateUUID(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// ─── Types ────────────────────────────────────────────────────────────────────

export type SyncEntry = {
  entity: 'moment' | 'reflection';
  entityId: string;
  op: 'upsert' | 'delete';
  payload: string; // JSON.stringify'd row data
};

export type SyncQueueRow = {
  id: string;
  entity: string;
  entity_id: string;
  op: string;
  payload: string;
  idempotency_key: string;
  status: string;
  attempts: number;
  next_attempt_at: number;
  created_at: number;
};

// ─── Enqueue ──────────────────────────────────────────────────────────────────

/**
 * Inserts a sync_queue entry using INSERT OR IGNORE keyed on idempotency_key.
 * Safe to call inside or outside a transaction.
 */
export async function enqueueSync(db: DbInstance, entry: SyncEntry): Promise<void> {
  const id = generateUUID();
  const idempotencyKey = `${entry.entity}:${entry.op}:${entry.entityId}:${Date.now()}`;
  const now = Date.now();

  await db.$client.runAsync(
    `INSERT OR IGNORE INTO sync_queue
       (id, entity, entity_id, op, payload, idempotency_key, status, attempts, next_attempt_at, created_at)
     VALUES (?, ?, ?, ?, ?, ?, 'pending', 0, 0, ?)`,
    [id, entry.entity, entry.entityId, entry.op, entry.payload, idempotencyKey, now]
  );
}

// ─── Query helpers ────────────────────────────────────────────────────────────

/**
 * Returns pending sync_queue rows that are ready to attempt
 * (status='pending' AND next_attempt_at <= now), oldest first.
 */
export async function getPendingItems(
  db: DbInstance,
  limit = 20
): Promise<SyncQueueRow[]> {
  return db.$client.getAllAsync<SyncQueueRow>(
    `SELECT * FROM sync_queue
     WHERE status = 'pending' AND next_attempt_at <= ?
     ORDER BY created_at ASC
     LIMIT ?`,
    [Date.now(), limit]
  );
}

/**
 * Marks a sync_queue entry as successfully synced.
 */
export async function markDone(db: DbInstance, id: string): Promise<void> {
  await db.$client.runAsync(
    `UPDATE sync_queue SET status = 'done' WHERE id = ?`,
    [id]
  );
}

/**
 * Marks a sync_queue entry for retry with exponential backoff.
 * After 10 attempts, marks as 'dead' (stops retrying).
 */
export async function markRetry(db: DbInstance, id: string, attempts: number): Promise<void> {
  const newAttempts = attempts + 1;

  if (newAttempts >= 10) {
    await db.$client.runAsync(
      `UPDATE sync_queue SET status = 'dead', attempts = ? WHERE id = ?`,
      [newAttempts, id]
    );
    return;
  }

  // Exponential backoff: 2^attempts seconds, capped at 15 minutes
  const nextAttemptAt = Date.now() + Math.min(15 * 60_000, Math.pow(2, newAttempts) * 1000);

  await db.$client.runAsync(
    `UPDATE sync_queue SET attempts = ?, next_attempt_at = ?, status = 'pending' WHERE id = ?`,
    [newAttempts, nextAttemptAt, id]
  );
}

/**
 * Returns the count of pending (not yet synced or dead) entries.
 */
export async function getPendingCount(db: DbInstance): Promise<number> {
  const result = await db.$client.getFirstAsync<{ count: number }>(
    `SELECT COUNT(*) AS count FROM sync_queue WHERE status = 'pending'`
  );
  return result?.count ?? 0;
}

/**
 * Returns true if any entries have been permanently marked dead (10 failed attempts).
 */
export async function hasDeadItems(db: DbInstance): Promise<boolean> {
  const result = await db.$client.getFirstAsync<{ count: number }>(
    `SELECT COUNT(*) AS count FROM sync_queue WHERE status = 'dead'`
  );
  return (result?.count ?? 0) > 0;
}
