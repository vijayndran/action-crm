-- 0050_completion_batch2.sql - segments, cadences, custom modules, omnichannel conversations, ML models.

CREATE TABLE segments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name text NOT NULL,
  entity_type text NOT NULL,
  conditions jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_by text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE segments ENABLE ROW LEVEL SECURITY;
ALTER TABLE segments FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON segments
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

CREATE TABLE cadences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name text NOT NULL,
  entity_type text NOT NULL,
  steps jsonb NOT NULL DEFAULT '[]'::jsonb,
  active boolean NOT NULL DEFAULT true,
  created_by text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE cadences ENABLE ROW LEVEL SECURITY;
ALTER TABLE cadences FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON cadences
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

CREATE TABLE cadence_enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  cadence_id uuid NOT NULL REFERENCES cadences(id) ON DELETE CASCADE,
  entity_id uuid NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
  current_step integer NOT NULL DEFAULT 0,
  next_due_at timestamptz NOT NULL DEFAULT now(),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'exited')),
  enrolled_by text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT cadence_enrollments_uniq UNIQUE (tenant_id, cadence_id, entity_id)
);
CREATE INDEX cadence_enrollments_due_idx
  ON cadence_enrollments (tenant_id, status, next_due_at);

ALTER TABLE cadence_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE cadence_enrollments FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON cadence_enrollments
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

CREATE TABLE custom_modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  key text NOT NULL,
  label text NOT NULL,
  plural_label text,
  layout jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT custom_modules_tenant_key_uniq UNIQUE (tenant_id, key)
);

ALTER TABLE custom_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE custom_modules FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON custom_modules
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

CREATE TABLE omnichannel_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  channel text NOT NULL CHECK (channel IN ('whatsapp', 'livechat')),
  external_id text NOT NULL,
  contact_email text,
  contact_name text,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT omnichannel_conversations_external_uniq UNIQUE (tenant_id, channel, external_id)
);

ALTER TABLE omnichannel_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE omnichannel_conversations FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON omnichannel_conversations
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

CREATE TABLE omnichannel_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  conversation_id uuid NOT NULL REFERENCES omnichannel_conversations(id) ON DELETE CASCADE,
  direction text NOT NULL CHECK (direction IN ('in', 'out')),
  body text NOT NULL,
  sender_label text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX omnichannel_messages_conv_idx
  ON omnichannel_messages (tenant_id, conversation_id, created_at ASC);

ALTER TABLE omnichannel_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE omnichannel_messages FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON omnichannel_messages
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

CREATE TABLE ai_models (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  entity_type text NOT NULL CHECK (entity_type IN ('deal', 'lead')),
  feature_names text[] NOT NULL DEFAULT '{}',
  weights jsonb NOT NULL DEFAULT '{}'::jsonb,
  metrics jsonb NOT NULL DEFAULT '{}'::jsonb,
  trained_by text,
  trained_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ai_models_tenant_type_idx ON ai_models (tenant_id, entity_type, trained_at DESC);

ALTER TABLE ai_models ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_models FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON ai_models
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
