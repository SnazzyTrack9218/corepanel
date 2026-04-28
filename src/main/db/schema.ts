export const SCHEMA_SQL = `
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS settings (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL,
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS servers (
  id         TEXT PRIMARY KEY,
  label      TEXT NOT NULL,
  host       TEXT NOT NULL,
  port       INTEGER NOT NULL DEFAULT 22,
  username   TEXT,
  auth_type  TEXT CHECK(auth_type IN ('password','key','none')) DEFAULT 'none',
  auth_data  TEXT,
  notes      TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS ssh_commands (
  id         TEXT PRIMARY KEY,
  server_id  TEXT NOT NULL REFERENCES servers(id) ON DELETE CASCADE,
  label      TEXT NOT NULL,
  command    TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS file_operations (
  id          TEXT PRIMARY KEY,
  folder_path TEXT NOT NULL,
  status      TEXT CHECK(status IN ('completed','undone','partial')) DEFAULT 'completed',
  file_count  INTEGER NOT NULL,
  manifest    TEXT NOT NULL,
  created_at  TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS projects (
  id             TEXT PRIMARY KEY,
  name           TEXT NOT NULL,
  description    TEXT DEFAULT '',
  tech_stack     TEXT DEFAULT '[]',
  goals          TEXT DEFAULT '',
  rules          TEXT DEFAULT '',
  notes          TEXT DEFAULT '',
  file_structure TEXT DEFAULT '',
  created_at     TEXT DEFAULT (datetime('now')),
  updated_at     TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_ssh_commands_server ON ssh_commands(server_id);
CREATE INDEX IF NOT EXISTS idx_file_ops_status ON file_operations(status);
`
