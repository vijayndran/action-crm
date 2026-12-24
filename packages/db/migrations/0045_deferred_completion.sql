-- 0045_deferred_completion.sql - capture auto-apply policy, user skills, KB approval status,
-- chatter groups/hashtags, parts inventory, portal quote counter-offers, skill routing.

ALTER TABLE tenants ADD COLUMN capture_auto_apply_fields text[] NOT NULL DEFAULT '{}';
ALTER TABLE tenants ADD COLUMN capture_auto_apply_min_confidence numeric(5,4) NOT NULL DEFAULT 0.9;

ALTER TABLE users ADD COLUMN skills text[] NOT NULL DEFAULT '{}';

ALTER TABLE knowledge_articles DROP CONSTRAINT IF EXISTS knowledge_articles_status_check;
ALTER TABLE knowledge_articles ADD CONSTRAINT knowledge_articles_status_check
  CHECK (status IN ('draft', 'pending_review', 'published', 'archived'));

ALTER TABLE chatter_posts ADD COLUMN tags text[] NOT NULL DEFAULT '{}';
ALTER TABLE chatter_posts DROP CONSTRAINT IF EXISTS chatter_posts_record_id_fkey;

CREATE TABLE chatter_groups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name text NOT NULL,
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE chatter_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE chatter_groups FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON chatter_groups
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

CREATE TABLE chatter_group_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  group_id uuid NOT NULL REFERENCES chatter_groups(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chatter_group_members_uniq UNIQUE (tenant_id, group_id, user_id)
);

ALTER TABLE chatter_group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE chatter_group_members FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON chatter_group_members
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

CREATE TABLE parts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  sku text NOT NULL,
  name text NOT NULL,
  quantity integer NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  unit_price_usd numeric(14,2) NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT parts_tenant_sku_uniq UNIQUE (tenant_id, sku)
);

ALTER TABLE parts ENABLE ROW LEVEL SECURITY;
ALTER TABLE parts FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON parts
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

CREATE TABLE work_order_parts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  work_order_id uuid NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
  part_id uuid NOT NULL REFERENCES parts(id) ON DELETE CASCADE,
  quantity integer NOT NULL CHECK (quantity > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT work_order_parts_uniq UNIQUE (tenant_id, work_order_id, part_id)
);

ALTER TABLE work_order_parts ENABLE ROW LEVEL SECURITY;
ALTER TABLE work_order_parts FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON work_order_parts
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

CREATE TABLE portal_quote_counters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  quote_id uuid NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
  email text NOT NULL,
  message text NOT NULL,
  proposed_total_usd numeric(14,2),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  decided_by text,
  decided_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX portal_quote_counters_tenant_status_idx
  ON portal_quote_counters (tenant_id, status, created_at DESC);

ALTER TABLE portal_quote_counters ENABLE ROW LEVEL SECURITY;
ALTER TABLE portal_quote_counters FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON portal_quote_counters
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

ALTER TABLE assignment_rules DROP CONSTRAINT IF EXISTS assignment_rules_assignee_type_check;
ALTER TABLE assignment_rules ADD CONSTRAINT assignment_rules_assignee_type_check
  CHECK (assignee_type IN ('user', 'queue', 'round_robin', 'least_busy', 'skill'));
