-- 0027_auto_capture.sql - auto-captured field suggestions with review/apply flow (V2).
-- Spec numbering said 0052; sequential numbering keeps the migration harness honest.

CREATE TABLE capture_suggestions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  entity_id uuid NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
  activity_entity_id uuid REFERENCES entities(id) ON DELETE SET NULL,
  source_type text NOT NULL CHECK (source_type IN ('email', 'call', 'meeting')),
  source_id text NOT NULL,
  field text NOT NULL,
  proposed_value jsonb NOT NULL,
  confidence numeric(5,4),
  evidence text,
  model text,
  prompt_version text,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'applied', 'rejected')),
  idempotency_key text NOT NULL,
  applied_field_id uuid REFERENCES entity_fields(id) ON DELETE SET NULL,
  decided_by text,
  decided_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT capture_suggestions_idem_uniq UNIQUE (tenant_id, idempotency_key)
);
CREATE INDEX capture_suggestions_tenant_status_idx
  ON capture_suggestions (tenant_id, status, created_at DESC);
CREATE INDEX capture_suggestions_tenant_entity_idx
  ON capture_suggestions (tenant_id, entity_id);

ALTER TABLE capture_suggestions ENABLE ROW LEVEL SECURITY;
ALTER TABLE capture_suggestions FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON capture_suggestions
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

CREATE TABLE capture_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  suggestion_id uuid NOT NULL UNIQUE REFERENCES capture_suggestions(id) ON DELETE CASCADE,
  entity_id uuid NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
  field text NOT NULL,
  field_record_id uuid REFERENCES entity_fields(id) ON DELETE SET NULL,
  applied_by text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE capture_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE capture_applications FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON capture_applications
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
