-- 0006_user_dashboards.sql — per-user customizable dashboard layouts.

CREATE TABLE user_dashboards (
  user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  layout jsonb NOT NULL DEFAULT '{"applets":[]}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX user_dashboards_tenant_idx ON user_dashboards (tenant_id);

ALTER TABLE user_dashboards ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_dashboards FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON user_dashboards
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
