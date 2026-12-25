CREATE TABLE IF NOT EXISTS rent_presets (
  id TEXT PRIMARY KEY,
  owner_user_id TEXT NOT NULL,
  label TEXT NOT NULL,
  doors INTEGER NOT NULL,
  str_units INTEGER NOT NULL,
  hoa_units INTEGER NOT NULL,
  cycle TEXT NOT NULL CHECK (cycle IN ('annual', 'monthly')),
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_rent_presets_owner_created
  ON rent_presets (owner_user_id, created_at DESC);
