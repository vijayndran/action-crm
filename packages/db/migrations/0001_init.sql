-- 0001_init.sql — core engine schema (shared schema + tenant_id; RLS policies added in tenancy task)

CREATE TABLE tenants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Append-only event log: source of truth for all state.
CREATE TABLE events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  type text NOT NULL,
  version integer NOT NULL DEFAULT 1,
  payload jsonb NOT NULL,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  recorded_at timestamptz NOT NULL DEFAULT now(),
  source text,
  trace_id text,
  idempotency_key text,
  CONSTRAINT events_tenant_idempotency_key UNIQUE (tenant_id, idempotency_key)
);
CREATE INDEX events_tenant_recorded_idx ON events (tenant_id, recorded_at);
CREATE INDEX events_tenant_type_idx ON events (tenant_id, type);

CREATE TABLE entities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  entity_type text NOT NULL,
  name text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX entities_tenant_type_idx ON entities (tenant_id, entity_type);

-- Append-only per-field provenance chain (event-sourced).
-- current field = row not superseded by any newer row (`supersedes` is unique => no branching).
-- Custom fields are stored here too with field = 'custom.<key>' (validated against custom_field_defs).
CREATE TABLE entity_fields (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  entity_id uuid NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
  field text NOT NULL,
  value jsonb NOT NULL,
  source_id text,
  confidence numeric(5,4),
  model text,
  prompt_version text,
  observed_at timestamptz NOT NULL DEFAULT now(),
  supersedes uuid REFERENCES entity_fields(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT entity_fields_supersedes_uniq UNIQUE (supersedes)
);
CREATE INDEX entity_fields_entity_idx ON entity_fields (tenant_id, entity_id, field);

CREATE TABLE custom_field_defs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  entity_type text NOT NULL,
  key text NOT NULL,
  type text NOT NULL CHECK (type IN ('text','number','date','bool','enum','currency','reference')),
  validation jsonb NOT NULL DEFAULT '{}'::jsonb,
  required boolean NOT NULL DEFAULT false,
  visibility jsonb NOT NULL DEFAULT '{}'::jsonb,
  version integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT custom_field_defs_key_uniq UNIQUE (tenant_id, entity_type, key)
);

CREATE TABLE actions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  type text NOT NULL,
  target_entity_id uuid REFERENCES entities(id),
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'proposed'
    CHECK (status IN ('proposed','approved','rejected','executed','rolled_back','failed')),
  approval jsonb,
  idempotency_key text,
  executed_at timestamptz,
  reversible boolean NOT NULL DEFAULT true,
  rollback_ref jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT actions_tenant_idempotency_key UNIQUE (tenant_id, idempotency_key)
);
CREATE INDEX actions_tenant_status_idx ON actions (tenant_id, status);

CREATE TABLE outcomes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  action_id uuid NOT NULL REFERENCES actions(id) ON DELETE CASCADE,
  result text NOT NULL,
  signal jsonb NOT NULL DEFAULT '{}'::jsonb,
  attributed_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE model_calls (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) ON DELETE CASCADE,
  function text NOT NULL,
  model text NOT NULL,
  prompt_version text,
  params jsonb NOT NULL DEFAULT '{}'::jsonb,
  cost_usd numeric(12,6),
  latency_ms integer,
  trace_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX model_calls_tenant_created_idx ON model_calls (tenant_id, created_at);
