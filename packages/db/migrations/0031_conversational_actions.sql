-- 0031_conversational_actions.sql - external identity links + command audit (V2).

CREATE TABLE linked_identities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  provider text NOT NULL DEFAULT 'slack',
  external_user_id text NOT NULL,
  external_email text,
  team_id text,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT linked_identities_external_uniq UNIQUE (tenant_id, provider, external_user_id)
);
CREATE INDEX linked_identities_external_idx
  ON linked_identities (provider, external_user_id);

ALTER TABLE linked_identities ENABLE ROW LEVEL SECURITY;
ALTER TABLE linked_identities FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON linked_identities
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

CREATE TABLE command_audit (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  provider text NOT NULL DEFAULT 'slack',
  external_user_id text,
  user_id uuid REFERENCES users(id) ON DELETE SET NULL,
  command text NOT NULL,
  raw_text text,
  result text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX command_audit_tenant_created_idx
  ON command_audit (tenant_id, created_at DESC);

ALTER TABLE command_audit ENABLE ROW LEVEL SECURITY;
ALTER TABLE command_audit FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON command_audit
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
