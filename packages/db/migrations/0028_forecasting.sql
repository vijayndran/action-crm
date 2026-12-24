-- 0028_forecasting.sql - per-rep period quotas and pipeline forecast snapshots (V2).

CREATE TABLE quota_targets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  period_type text NOT NULL CHECK (period_type IN ('month', 'quarter')),
  period_start date NOT NULL,
  quota_usd numeric(14,2) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT quota_targets_period_uniq UNIQUE (tenant_id, user_id, period_type, period_start)
);
CREATE INDEX quota_targets_tenant_period_idx
  ON quota_targets (tenant_id, period_type, period_start);

ALTER TABLE quota_targets ENABLE ROW LEVEL SECURITY;
ALTER TABLE quota_targets FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON quota_targets
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

CREATE TABLE forecast_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  period_type text NOT NULL CHECK (period_type IN ('month', 'quarter')),
  period_start date NOT NULL,
  total_weighted_usd numeric(14,2) NOT NULL DEFAULT 0,
  total_pipeline_usd numeric(14,2) NOT NULL DEFAULT 0,
  breakdown jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_by text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX forecast_snapshots_tenant_period_idx
  ON forecast_snapshots (tenant_id, period_type, period_start, created_at DESC);

ALTER TABLE forecast_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE forecast_snapshots FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON forecast_snapshots
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
