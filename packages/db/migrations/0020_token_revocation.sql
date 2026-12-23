-- 0020_token_revocation.sql - token version for revoking issued JWTs.

ALTER TABLE users ADD COLUMN token_version integer NOT NULL DEFAULT 0;
