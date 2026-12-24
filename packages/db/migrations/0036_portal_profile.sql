-- 0036_portal_profile.sql - pending customer profile change requests (review-before-apply).

CREATE TABLE portal_profile_changes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  person_id uuid NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
  requester_email text NOT NULL,
  field text NOT NULL,
  current_value text,
  requested_value text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'applied', 'rejected')),
  decided_by text,
  decided_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX portal_profile_changes_tenant_status_idx
  ON portal_profile_changes (tenant_id, status, created_at DESC);

ALTER TABLE portal_profile_changes ENABLE ROW LEVEL SECURITY;
ALTER TABLE portal_profile_changes FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON portal_profile_changes
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
