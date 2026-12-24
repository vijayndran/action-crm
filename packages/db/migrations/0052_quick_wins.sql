-- 0052_quick_wins.sql - recycle bin (soft delete), price books, duplicate dismissals.

ALTER TABLE entities ADD COLUMN deleted_at timestamptz;

CREATE TABLE price_books (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name text NOT NULL,
  currency text NOT NULL DEFAULT 'USD',
  active boolean NOT NULL DEFAULT true,
  created_by text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE price_books ENABLE ROW LEVEL SECURITY;
ALTER TABLE price_books FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON price_books
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

CREATE TABLE price_book_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  price_book_id uuid NOT NULL REFERENCES price_books(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  unit_price_usd numeric(14,2) NOT NULL CHECK (unit_price_usd >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT price_book_entries_book_product_uniq UNIQUE (price_book_id, product_id)
);

ALTER TABLE price_book_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE price_book_entries FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON price_book_entries
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

CREATE TABLE duplicate_dismissals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  entity_a uuid NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
  entity_b uuid NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
  dismissed_by text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT duplicate_dismissals_pair_uniq UNIQUE (tenant_id, entity_a, entity_b),
  CONSTRAINT duplicate_dismissals_pair_order CHECK (entity_a < entity_b)
);

ALTER TABLE duplicate_dismissals ENABLE ROW LEVEL SECURITY;
ALTER TABLE duplicate_dismissals FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON duplicate_dismissals
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
