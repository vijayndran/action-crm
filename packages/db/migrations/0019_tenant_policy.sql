-- 0019_tenant_policy.sql - per-tenant renewal watch and churn-save policy.

ALTER TABLE tenants ADD COLUMN renewal_watch_days integer NOT NULL DEFAULT 60;
ALTER TABLE tenants ADD COLUMN churn_save_enabled boolean NOT NULL DEFAULT true;
