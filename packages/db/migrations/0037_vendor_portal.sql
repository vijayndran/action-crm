-- 0037_vendor_portal.sql - vendor users/sessions, vendor catalog, vendor invoices, purchase orders.

CREATE TABLE vendor_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  email text NOT NULL,
  password_hash text NOT NULL,
  company_name text NOT NULL,
  contact_name text,
  role text NOT NULL DEFAULT 'vendor',
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('pending', 'active', 'suspended')),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT vendor_users_tenant_email_uniq UNIQUE (tenant_id, email)
);

ALTER TABLE vendor_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendor_users FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON vendor_users
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

CREATE TABLE vendor_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  vendor_user_id uuid NOT NULL REFERENCES vendor_users(id) ON DELETE CASCADE,
  token_hash text NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX vendor_sessions_token_idx ON vendor_sessions (token_hash);

ALTER TABLE vendor_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendor_sessions FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON vendor_sessions
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

CREATE TABLE vendor_catalog_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  vendor_user_id uuid NOT NULL REFERENCES vendor_users(id) ON DELETE CASCADE,
  sku text NOT NULL,
  name text NOT NULL,
  description text,
  price_usd numeric(14,2) NOT NULL DEFAULT 0,
  cost_usd numeric(14,2) NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'USD',
  active boolean NOT NULL DEFAULT true,
  inventory_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT vendor_catalog_tenant_sku_uniq UNIQUE (tenant_id, sku)
);

ALTER TABLE vendor_catalog_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendor_catalog_products FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON vendor_catalog_products
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

CREATE TABLE vendor_invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  vendor_user_id uuid NOT NULL REFERENCES vendor_users(id) ON DELETE CASCADE,
  invoice_number text NOT NULL,
  amount_usd numeric(14,2) NOT NULL,
  status text NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'approved', 'paid', 'rejected')),
  due_date date,
  pdf_url text,
  notes text,
  submitted_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT vendor_invoices_number_uniq UNIQUE (tenant_id, vendor_user_id, invoice_number)
);

ALTER TABLE vendor_invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendor_invoices FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON vendor_invoices
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

CREATE TABLE purchase_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  vendor_user_id uuid REFERENCES vendor_users(id) ON DELETE SET NULL,
  vendor_email text NOT NULL,
  po_number text NOT NULL,
  lines jsonb NOT NULL DEFAULT '[]'::jsonb,
  total_usd numeric(14,2) NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'sent' CHECK (status IN ('sent', 'acknowledged', 'shipped', 'invoiced', 'cancelled')),
  tracking_number text,
  created_by text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT purchase_orders_number_uniq UNIQUE (tenant_id, po_number)
);

ALTER TABLE purchase_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_orders FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON purchase_orders
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
