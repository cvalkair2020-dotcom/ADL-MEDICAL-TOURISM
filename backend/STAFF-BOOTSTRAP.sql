-- Run only after applying schema.sql and production-schema-v1.sql.
-- Replace example values before executing. Never commit real staff details.
-- First row must be the owner whose email is verified by Cloudflare Access.
INSERT INTO staff_users(email,display_name,role,active,created_at,updated_at)
VALUES('owner@example.com','Account Owner','OWNER',1,datetime('now'),datetime('now'));
