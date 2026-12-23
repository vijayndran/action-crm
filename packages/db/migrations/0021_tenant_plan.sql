-- 0021_tenant_plan.sql - commercial plan per tenant (enforced by future billing).

ALTER TABLE tenants ADD COLUMN plan text NOT NULL DEFAULT 'trial';
