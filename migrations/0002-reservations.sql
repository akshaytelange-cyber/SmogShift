CREATE TABLE IF NOT EXISTS reservations (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL,
  action TEXT NOT NULL,
  submission_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  ip_bucket TEXT,
  charges TEXT NOT NULL CHECK (json_valid(charges)),
  UNIQUE(session_id, action, submission_id)
);
CREATE INDEX IF NOT EXISTS reservations_time ON reservations(created_at);
CREATE INDEX IF NOT EXISTS reservations_expiry ON reservations(expires_at);
