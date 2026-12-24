-- 0024_email_optouts.sql - unsubscribe/opt-out list and richer campaign events.

CREATE TABLE email_optouts (
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  email text NOT NULL,
  reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, email)
);

ALTER TABLE email_optouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_optouts FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON email_optouts
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

ALTER TABLE campaign_events DROP CONSTRAINT campaign_events_event_check;
ALTER TABLE campaign_events ADD CONSTRAINT campaign_events_event_check
  CHECK (event IN ('sent', 'opened', 'clicked', 'replied', 'bounced', 'unsubscribed'));
