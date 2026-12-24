-- 0042_collab_extended.sql - KB versions/ratings/attachments, chatter attachments, portal signatures/logs, record shares, territory hierarchy+quotas.

ALTER TABLE knowledge_articles ADD COLUMN attachments jsonb NOT NULL DEFAULT '[]'::jsonb;

CREATE TABLE kb_article_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  article_id uuid NOT NULL REFERENCES knowledge_articles(id) ON DELETE CASCADE,
  version integer NOT NULL,
  title text NOT NULL,
  content text NOT NULL,
  category text,
  tags text[] NOT NULL DEFAULT '{}',
  attachments jsonb NOT NULL DEFAULT '[]'::jsonb,
  edited_by text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX kb_versions_article_idx ON kb_article_versions (tenant_id, article_id, version DESC);

ALTER TABLE kb_article_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE kb_article_versions FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON kb_article_versions
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

CREATE TABLE kb_ratings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  article_id uuid NOT NULL REFERENCES knowledge_articles(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  helpful boolean NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT kb_ratings_user_uniq UNIQUE (tenant_id, article_id, user_id)
);

ALTER TABLE kb_ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE kb_ratings FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON kb_ratings
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

ALTER TABLE chatter_posts ADD COLUMN attachments jsonb NOT NULL DEFAULT '[]'::jsonb;

CREATE TABLE portal_signatures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  quote_id uuid NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
  email text NOT NULL,
  typed_name text NOT NULL,
  ip text,
  signed_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE portal_signatures ENABLE ROW LEVEL SECURITY;
ALTER TABLE portal_signatures FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON portal_signatures
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

CREATE TABLE portal_document_access_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  document_id uuid NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
  email text NOT NULL,
  ip text,
  accessed_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE portal_document_access_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE portal_document_access_log FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON portal_document_access_log
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

CREATE TABLE record_shares (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  entity_id uuid NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
  grantee_user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  granted_by text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT record_shares_uniq UNIQUE (tenant_id, entity_id, grantee_user_id)
);

ALTER TABLE record_shares ENABLE ROW LEVEL SECURITY;
ALTER TABLE record_shares FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON record_shares
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

ALTER TABLE territories ADD COLUMN parent_id uuid REFERENCES territories(id) ON DELETE SET NULL;

ALTER TABLE assignment_rules DROP CONSTRAINT assignment_rules_assignee_type_check;
ALTER TABLE assignment_rules ADD CONSTRAINT assignment_rules_assignee_type_check
  CHECK (assignee_type IN ('user', 'queue', 'round_robin', 'least_busy'));

CREATE TABLE territory_quotas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  territory_id uuid NOT NULL REFERENCES territories(id) ON DELETE CASCADE,
  period_type text NOT NULL CHECK (period_type IN ('month', 'quarter')),
  period_start date NOT NULL,
  quota_usd numeric(14,2) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT territory_quotas_period_uniq UNIQUE (tenant_id, territory_id, period_type, period_start)
);

ALTER TABLE territory_quotas ENABLE ROW LEVEL SECURITY;
ALTER TABLE territory_quotas FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON territory_quotas
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
