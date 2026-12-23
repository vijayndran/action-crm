-- 0010_inbox_suggestions.sql — materialized next-best-action suggestions.

CREATE TABLE inbox_suggestions (
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  deal_id uuid NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
  action_type text NOT NULL,
  reason text NOT NULL,
  score numeric(10,4) NOT NULL,
  stage text NOT NULL,
  amount_usd numeric(12,2),
  contact_email text,
  computed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, deal_id, action_type)
);

CREATE INDEX inbox_suggestions_tenant_score_idx
  ON inbox_suggestions (tenant_id, score DESC);
CREATE INDEX inbox_suggestions_tenant_at_idx
  ON inbox_suggestions (tenant_id, computed_at DESC);

ALTER TABLE inbox_suggestions ENABLE ROW LEVEL SECURITY;
ALTER TABLE inbox_suggestions FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON inbox_suggestions
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
