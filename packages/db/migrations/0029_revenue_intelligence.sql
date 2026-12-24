-- 0029_revenue_intelligence.sql - explainable deal-health snapshots + risk signals (V2).

CREATE TABLE deal_health_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  deal_id uuid NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
  day date NOT NULL,
  score numeric(6,2) NOT NULL,
  risk_level text NOT NULL CHECK (risk_level IN ('low', 'medium', 'high', 'critical')),
  factors jsonb NOT NULL DEFAULT '[]'::jsonb,
  win_probability numeric(5,4),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT deal_health_snapshots_day_uniq UNIQUE (tenant_id, deal_id, day)
);
CREATE INDEX deal_health_snapshots_tenant_day_idx
  ON deal_health_snapshots (tenant_id, day, score);

ALTER TABLE deal_health_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE deal_health_snapshots FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON deal_health_snapshots
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

CREATE TABLE risk_signals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  deal_id uuid NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
  signal_type text NOT NULL,
  severity text NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  detail text,
  day date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX risk_signals_tenant_deal_day_idx
  ON risk_signals (tenant_id, deal_id, day);

ALTER TABLE risk_signals ENABLE ROW LEVEL SECURITY;
ALTER TABLE risk_signals FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON risk_signals
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
