import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const moments = sqliteTable('moments', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  text: text('text').notNull(),
  mood: text('mood'), // single emoji string, nullable
  tags: text('tags'), // JSON-stringified array of tag IDs, nullable
  createdAt: integer('created_at').notNull(), // Unix timestamp ms
  updatedAt: integer('updated_at').notNull(), // Unix timestamp ms
});

// FTS5 virtual table is defined in the raw SQL migration (0000_init.sql),
// NOT in the Drizzle schema — Drizzle does not support CREATE VIRTUAL TABLE.

export type InsertMoment = typeof moments.$inferInsert;
export type SelectMoment = typeof moments.$inferSelect;
