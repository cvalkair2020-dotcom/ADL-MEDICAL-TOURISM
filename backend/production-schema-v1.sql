-- ADL production operations schema v1
-- Apply only to a newly created private Cloudflare D1 database.
-- No medical records, passport data, or uploaded documents are stored here.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS staff_users (
  email TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('OWNER','OPERATIONS','FINANCE','PARTNERS','QUALITY','TECH')),
  active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0,1)),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS operational_tasks (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  owner_email TEXT,
  due_at TEXT,
  status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN','IN_PROGRESS','BLOCKED','DONE','CANCELLED')),
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (owner_email) REFERENCES staff_users(email),
  FOREIGN KEY (created_by) REFERENCES staff_users(email)
);
CREATE INDEX IF NOT EXISTS idx_tasks_status_due ON operational_tasks(status, due_at);

-- Extend the audit table created by the initial minimal schema.
-- These ALTER statements are intended to run once on a database that already
-- has backend/schema.sql applied.
ALTER TABLE audit_events ADD COLUMN resource_type TEXT NOT NULL DEFAULT 'LEGACY';
ALTER TABLE audit_events ADD COLUMN resource_id TEXT;

CREATE TABLE IF NOT EXISTS audit_events (
  id TEXT PRIMARY KEY,
  occurred_at TEXT NOT NULL,
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT,
  metadata_json TEXT NOT NULL DEFAULT '{}'
);
CREATE INDEX IF NOT EXISTS idx_audit_occurred ON audit_events(occurred_at DESC);

-- Expand enquiry statuses to match the operational workflow.
CREATE TABLE IF NOT EXISTS enquiries_v2 (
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
  status TEXT NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW','CLARIFY','CONSENT','PROVIDER','LOGISTICS','CONFIRMED','CLOSED','HOLD')),
  expires_at TEXT NOT NULL,
  assigned_to TEXT,
  FOREIGN KEY (assigned_to) REFERENCES staff_users(email)
);
CREATE INDEX IF NOT EXISTS idx_enquiries_v2_created ON enquiries_v2(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_enquiries_v2_status ON enquiries_v2(status);

-- One-time copy from the minimal intake table, if it exists.
INSERT OR IGNORE INTO enquiries_v2
(id,created_at,updated_at,full_name,email,phone,country,preferred_language,services_json,message,consent_version,status,expires_at)
SELECT id,created_at,updated_at,full_name,email,phone,country,preferred_language,services_json,message,consent_version,
CASE status WHEN 'REVIEW' THEN 'CLARIFY' WHEN 'CONTACTED' THEN 'PROVIDER' ELSE status END,
expires_at
FROM enquiries;
