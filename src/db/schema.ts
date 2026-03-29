import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const moments = sqliteTable('moments', {
  id: text('id').primaryKey(),
  text: text('text').notNull(),
  mood: text('mood'), // single emoji string, nullable
  tags: text('tags'), // JSON-stringified array of tag IDs, nullable
  createdAt: integer('created_at').notNull(), // Unix timestamp ms
  updatedAt: integer('updated_at').notNull(), // Unix timestamp ms
});

// FTS5 virtual table is defined in the raw SQL migration (client.ts),
// NOT in the Drizzle schema — Drizzle does not support CREATE VIRTUAL TABLE.

export type InsertMoment = typeof moments.$inferInsert;
export type SelectMoment = typeof moments.$inferSelect;

// ─── Sync Queue ───────────────────────────────────────────────────────────────

export const syncQueue = sqliteTable('sync_queue', {
  id: text('id').primaryKey(),
  entity: text('entity').notNull(),            // 'moment' | 'reflection'
  entityId: text('entity_id').notNull(),
  op: text('op').notNull(),                    // 'upsert' | 'delete'
  payload: text('payload').notNull(),          // JSON string
  idempotencyKey: text('idempotency_key').notNull(),
  status: text('status').notNull().default('pending'),
  attempts: integer('attempts').notNull().default(0),
  nextAttemptAt: integer('next_attempt_at').notNull().default(0),
  createdAt: integer('created_at').notNull(),
});

export type InsertSyncQueue = typeof syncQueue.$inferInsert;
export type SelectSyncQueue = typeof syncQueue.$inferSelect;

// ─── Reflections ──────────────────────────────────────────────────────────────

export const reflections = sqliteTable('reflections', {
  id: text('id').primaryKey(),
  date: text('date').notNull(),                // YYYY-MM-DD
  q1Open: text('q1_open'),
  q2Scale: integer('q2_scale'),
  q3Choice: text('q3_choice'),
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
});

export type InsertReflection = typeof reflections.$inferInsert;
export type SelectReflection = typeof reflections.$inferSelect;
