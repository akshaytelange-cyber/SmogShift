CREATE TABLE IF NOT EXISTS source_cache (
  key TEXT PRIMARY KEY,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  payload TEXT NOT NULL CHECK(json_valid(payload))
);
CREATE INDEX IF NOT EXISTS source_cache_expiry ON source_cache(expires_at);
