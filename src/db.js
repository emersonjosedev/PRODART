import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const defaultDatabasePath = path.join(root, 'data', 'prodart.sqlite');

export function openDatabase(databasePath = defaultDatabasePath) {
  fs.mkdirSync(path.dirname(databasePath), { recursive: true });
  const db = new DatabaseSync(databasePath);
  db.exec('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000;');
  db.exec(fs.readFileSync(path.join(root, 'data', 'schema.sql'), 'utf8'));
  if (db.prepare('SELECT COUNT(*) AS total FROM fairs').get().total === 0) {
    db.exec(fs.readFileSync(path.join(root, 'data', 'seed.sql'), 'utf8'));
  }
  return db;
}
