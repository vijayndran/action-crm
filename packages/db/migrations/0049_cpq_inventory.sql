-- 0049_cpq_inventory.sql - CPQ configuration rules + inventory stock ledger.

CREATE TABLE cpq_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('bundle_discount', 'required_product', 'incompatible')),
  trigger_sku text NOT NULL,
  target_sku text NOT NULL,
  discount_pct numeric(6,2),
  message text,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX cpq_rules_tenant_idx ON cpq_rules (tenant_id, active);

ALTER TABLE cpq_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE cpq_rules FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON cpq_rules
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

ALTER TABLE products ADD COLUMN stock_quantity integer NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0);

CREATE TABLE inventory_movements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  change_qty integer NOT NULL,
  reason text NOT NULL CHECK (reason IN ('sale', 'purchase', 'adjustment', 'return')),
  reference_type text,
  reference_id uuid,
  note text,
  created_by text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX inventory_movements_product_idx
  ON inventory_movements (tenant_id, product_id, created_at DESC);

ALTER TABLE inventory_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_movements FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON inventory_movements
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
