PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS artisans (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL CHECK (length(name) BETWEEN 3 AND 80),
  craft TEXT NOT NULL CHECK (craft IN ('Cerâmica','Têxtil','Madeira','Joalheria')),
  neighborhood TEXT NOT NULL,
  story TEXT NOT NULL,
  products_json TEXT NOT NULL CHECK (json_valid(products_json)),
  initials TEXT NOT NULL,
  color TEXT NOT NULL,
  participations INTEGER NOT NULL DEFAULT 0 CHECK (participations >= 0),
  last_participation TEXT,
  registered_at TEXT NOT NULL DEFAULT (datetime('now')),
  consent_public INTEGER NOT NULL DEFAULT 0 CHECK (consent_public IN (0,1)),
  access_code_hash TEXT NOT NULL UNIQUE,
  is_demo INTEGER NOT NULL DEFAULT 0 CHECK (is_demo IN (0,1))
);

CREATE TABLE IF NOT EXISTS fairs (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  neighborhood TEXT NOT NULL,
  place TEXT NOT NULL,
  starts_on TEXT NOT NULL,
  ends_on TEXT NOT NULL,
  schedule TEXT NOT NULL,
  spots INTEGER NOT NULL CHECK (spots > 0),
  deadline TEXT NOT NULL,
  map_x INTEGER NOT NULL CHECK (map_x BETWEEN 0 AND 100),
  map_y INTEGER NOT NULL CHECK (map_y BETWEEN 0 AND 100),
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft','published','cancelled')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS fair_categories (
  fair_id TEXT NOT NULL REFERENCES fairs(id) ON DELETE CASCADE,
  craft TEXT NOT NULL CHECK (craft IN ('Cerâmica','Têxtil','Madeira','Joalheria')),
  PRIMARY KEY (fair_id, craft)
);

CREATE TABLE IF NOT EXISTS fair_participants (
  fair_id TEXT NOT NULL REFERENCES fairs(id) ON DELETE CASCADE,
  artisan_id TEXT NOT NULL REFERENCES artisans(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'expected' CHECK (status IN ('expected','confirmed')),
  PRIMARY KEY (fair_id, artisan_id)
);

CREATE TABLE IF NOT EXISTS edicts (
  id TEXT PRIMARY KEY,
  fair_id TEXT NOT NULL UNIQUE REFERENCES fairs(id) ON DELETE CASCADE,
  version INTEGER NOT NULL CHECK (version > 0),
  criteria_json TEXT NOT NULL CHECK (json_valid(criteria_json)),
  published_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- O edital demonstrativo publicado é imutável. Uma nova edição exige novo ID de feira.
CREATE TRIGGER IF NOT EXISTS edicts_no_update BEFORE UPDATE ON edicts
BEGIN SELECT RAISE(ABORT, 'Edital publicado nao pode ser alterado'); END;
CREATE TRIGGER IF NOT EXISTS edicts_no_delete BEFORE DELETE ON edicts
BEGIN SELECT RAISE(ABORT, 'Edital publicado nao pode ser excluido'); END;

CREATE TABLE IF NOT EXISTS applications (
  id TEXT PRIMARY KEY,
  protocol TEXT NOT NULL UNIQUE,
  artisan_id TEXT NOT NULL REFERENCES artisans(id),
  fair_id TEXT NOT NULL REFERENCES fairs(id),
  edict_id TEXT NOT NULL REFERENCES edicts(id),
  edict_version INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'received' CHECK (status IN ('received','under_review','approved','rejected','withdrawn')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (artisan_id, fair_id)
);

CREATE TABLE IF NOT EXISTS audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  entity TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  action TEXT NOT NULL,
  details_json TEXT NOT NULL CHECK (json_valid(details_json)),
  occurred_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_applications_artisan ON applications(artisan_id, created_at);
CREATE INDEX IF NOT EXISTS idx_fairs_date ON fairs(starts_on, status);
