import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";

let database: DatabaseSync | undefined;

export function adminDatabase() {
  if (database) return database;
  const directory = resolve(process.env.ADMIN_DATA_DIR || ".edit-data");
  mkdirSync(directory, { recursive: true });
  const db = new DatabaseSync(resolve(directory, "store.sqlite"));
  try {
    db.exec(`
      PRAGMA busy_timeout = 5000;
      PRAGMA journal_mode = WAL;
      PRAGMA foreign_keys = ON;
      CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY, slug TEXT NOT NULL UNIQUE, data TEXT NOT NULL,
        status TEXT NOT NULL CHECK (status IN ('draft', 'published', 'archived')),
        version INTEGER NOT NULL
      ) STRICT;
      CREATE TABLE IF NOT EXISTS photos (
        id TEXT PRIMARY KEY, product_id TEXT NOT NULL REFERENCES products(id),
        data BLOB NOT NULL
      ) STRICT;
      CREATE INDEX IF NOT EXISTS photos_by_product ON photos(product_id);
      CREATE TABLE IF NOT EXISTS catalog_content (
        kind TEXT NOT NULL, slug TEXT NOT NULL, data TEXT NOT NULL, sort_order INTEGER NOT NULL,
        PRIMARY KEY (kind, slug)
      ) STRICT;
      CREATE TABLE IF NOT EXISTS content_photos (
        id TEXT PRIMARY KEY, data BLOB NOT NULL
      ) STRICT;
      CREATE TABLE IF NOT EXISTS admin_sessions (
        hash TEXT PRIMARY KEY, expires INTEGER NOT NULL, credential TEXT NOT NULL
      ) STRICT;
      CREATE TABLE IF NOT EXISTS admin_attempts (
        id INTEGER PRIMARY KEY CHECK (id = 1), attempts INTEGER NOT NULL, expires INTEGER NOT NULL
      ) STRICT;
    `);
  } catch (error) {
    db.close();
    throw error;
  }
  database = db;
  return db;
}
