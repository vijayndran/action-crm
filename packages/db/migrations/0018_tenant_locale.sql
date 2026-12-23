-- 0018_tenant_locale.sql - per-country localization (LIoN).

ALTER TABLE tenants ADD COLUMN locale text NOT NULL DEFAULT 'MY';
