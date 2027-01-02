-- ADL Medical Tourism: minimal administrative enquiries only.
-- Do not add health records, passport data, or document blobs here.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS enquiries (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  country TEXT NOT NULL,
  preferred_language TEXT NOT NULL CHECK (preferred_language IN ('ar','fr','en')),
  services_json TEXT NOT NULL,
  message TEXT,
  consent_version TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW','REVIEW','CONTACTED','CLOSED')),
  expires_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_enquiries_created_at ON enquiries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_enquiries_status ON enquiries(status);

CREATE TABLE IF NOT EXISTS request_limits (
  ip_hash TEXT NOT NULL,
  window_start TEXT NOT NULL,
  request_count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (ip_hash, window_start)
);

CREATE TABLE IF NOT EXISTS audit_events (
  id TEXT PRIMARY KEY,
  occurred_at TEXT NOT NULL,
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  enquiry_id TEXT,
  metadata_json TEXT NOT NULL DEFAULT '{}'
);
