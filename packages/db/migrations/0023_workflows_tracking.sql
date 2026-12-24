-- 0023_workflows_tracking.sql - tenant workflow rules and campaign engagement events.

CREATE TABLE workflow_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name text NOT NULL,
  field text NOT NULL,
  op text NOT NULL CHECK (op IN ('equals', 'within_days', 'gte', 'lte', 'missing')),
  value text,
  action_type text NOT NULL,
  reason text NOT NULL,
  enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE workflow_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE workflow_rules FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON workflow_rules
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

CREATE TABLE campaign_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  campaign_id uuid NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  contact_email text NOT NULL,
  event text NOT NULL CHECK (event IN ('sent', 'opened', 'clicked', 'replied', 'bounced')),
  occurred_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX campaign_events_campaign_idx
  ON campaign_events (tenant_id, campaign_id, occurred_at DESC);

ALTER TABLE campaign_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_events FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON campaign_events
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
