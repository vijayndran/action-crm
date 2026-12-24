-- 0040_cpq.sql - external CPQ integration config per tenant (secret never returned by API).

CREATE TABLE cpq_configs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL UNIQUE REFERENCES tenants(id) ON DELETE CASCADE,
  endpoint_url text,
  api_key text,
  field_mappings jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE cpq_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE cpq_configs FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON cpq_configs
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
