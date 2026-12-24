-- 0035_omnichannel.sql - case queues, assignment rules, SLA records.

CREATE TABLE case_queues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name text NOT NULL,
  type text NOT NULL DEFAULT 'support' CHECK (type IN ('support', 'sales', 'billing')),
  is_default boolean NOT NULL DEFAULT false,
  first_response_hours integer NOT NULL DEFAULT 4 CHECK (first_response_hours > 0),
  resolution_hours integer NOT NULL DEFAULT 24 CHECK (resolution_hours > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE case_queues ENABLE ROW LEVEL SECURITY;
ALTER TABLE case_queues FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON case_queues
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

CREATE TABLE assignment_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  queue_id uuid NOT NULL REFERENCES case_queues(id) ON DELETE CASCADE,
  name text,
  condition_field text NOT NULL,
  condition_op text NOT NULL CHECK (condition_op IN ('equals', 'contains', 'gte', 'lte')),
  condition_value text NOT NULL,
  assignee_type text NOT NULL CHECK (assignee_type IN ('user', 'queue', 'round_robin')),
  assignee_user_id uuid REFERENCES users(id) ON DELETE SET NULL,
  round_robin_user_ids text[] NOT NULL DEFAULT '{}',
  round_robin_cursor integer NOT NULL DEFAULT 0,
  priority integer NOT NULL DEFAULT 100,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX assignment_rules_tenant_priority_idx
  ON assignment_rules (tenant_id, priority, created_at);

ALTER TABLE assignment_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE assignment_rules FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON assignment_rules
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

CREATE TABLE sla_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  case_id uuid NOT NULL UNIQUE REFERENCES entities(id) ON DELETE CASCADE,
  queue_id uuid REFERENCES case_queues(id) ON DELETE SET NULL,
  first_response_due timestamptz NOT NULL,
  resolution_due timestamptz NOT NULL,
  first_responded_at timestamptz,
  resolved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE sla_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE sla_records FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON sla_records
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
