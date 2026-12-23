-- 0017_password_reset_no_rls.sql - reset tokens are used before sign-in,
-- so this table is service-role only (like login_attempts), not tenant-scoped.

ALTER TABLE password_reset_tokens NO FORCE ROW LEVEL SECURITY;
ALTER TABLE password_reset_tokens DISABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation ON password_reset_tokens;
