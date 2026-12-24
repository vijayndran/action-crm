-- 0038_partner_portal.sql - partners, sessions, deal registrations, MDF requests.

CREATE TABLE partners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  company_name text NOT NULL,
  contact_name text,
  email text NOT NULL,
  password_hash text NOT NULL,
  tier text NOT NULL DEFAULT 'bronze' CHECK (tier IN ('gold', 'silver', 'bronze')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('pending', 'active', 'suspended')),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT partners_tenant_email_uniq UNIQUE (tenant_id, email)
);

ALTER TABLE partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE partners FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON partners
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

CREATE TABLE partner_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  partner_id uuid NOT NULL REFERENCES partners(id) ON DELETE CASCADE,
  token_hash text NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX partner_sessions_token_idx ON partner_sessions (token_hash);

ALTER TABLE partner_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE partner_sessions FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON partner_sessions
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

CREATE TABLE partner_deals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  partner_id uuid NOT NULL REFERENCES partners(id) ON DELETE CASCADE,
  deal_name text NOT NULL,
  account_name text,
  expected_amount_usd numeric(14,2) NOT NULL DEFAULT 0,
  stage text,
  status text NOT NULL DEFAULT 'registered' CHECK (status IN ('registered', 'approved', 'rejected')),
  crm_deal_id uuid REFERENCES entities(id) ON DELETE SET NULL,
  registered_at timestamptz NOT NULL DEFAULT now(),
  decided_at timestamptz
);

ALTER TABLE partner_deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE partner_deals FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON partner_deals
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

CREATE TABLE partner_mdf (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  partner_id uuid NOT NULL REFERENCES partners(id) ON DELETE CASCADE,
  amount_usd numeric(14,2) NOT NULL,
  purpose text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'paid', 'rejected')),
  created_at timestamptz NOT NULL DEFAULT now(),
  decided_at timestamptz
);

ALTER TABLE partner_mdf ENABLE ROW LEVEL SECURITY;
ALTER TABLE partner_mdf FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON partner_mdf
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
