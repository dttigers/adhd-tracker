CREATE TABLE IF NOT EXISTS moments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  text TEXT NOT NULL,
  mood TEXT,
  tags TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

-- FTS5 virtual table — content table mirrors `moments`
-- Drizzle does not support CREATE VIRTUAL TABLE; defined here in raw SQL only.
CREATE VIRTUAL TABLE IF NOT EXISTS moments_fts USING fts5(
  text,
  content='moments',
  content_rowid='id'
);

-- Triggers to keep FTS5 index in sync with the moments table
CREATE TRIGGER IF NOT EXISTS moments_ai AFTER INSERT ON moments BEGIN
  INSERT INTO moments_fts(rowid, text) VALUES (new.id, new.text);
END;

CREATE TRIGGER IF NOT EXISTS moments_ad AFTER DELETE ON moments BEGIN
  INSERT INTO moments_fts(moments_fts, rowid, text) VALUES ('delete', old.id, old.text);
END;

CREATE TRIGGER IF NOT EXISTS moments_au AFTER UPDATE ON moments BEGIN
  INSERT INTO moments_fts(moments_fts, rowid, text) VALUES ('delete', old.id, old.text);
  INSERT INTO moments_fts(rowid, text) VALUES (new.id, new.text);
END;
