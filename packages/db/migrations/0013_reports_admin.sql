-- 0013_reports_admin.sql - rep quotas and scheduled report digests.

ALTER TABLE users ADD COLUMN quota_usd numeric(14,2);

CREATE TABLE digest_schedules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  frequency text NOT NULL CHECK (frequency IN ('daily', 'weekly')),
  last_sent_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, user_id)
);

ALTER TABLE digest_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE digest_schedules FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON digest_schedules
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
