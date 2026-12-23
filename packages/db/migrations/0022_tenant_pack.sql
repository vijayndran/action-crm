-- 0022_tenant_pack.sql - which vertical pack is installed for a tenant.

ALTER TABLE tenants ADD COLUMN pack_id text NOT NULL DEFAULT 'b2b-saas';
