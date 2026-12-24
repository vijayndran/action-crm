-- 0048_completion_batch.sql - KB portal ratings, alert escalation chain config, document folders.

ALTER TABLE kb_ratings ALTER COLUMN user_id DROP NOT NULL;
ALTER TABLE kb_ratings DROP CONSTRAINT IF EXISTS kb_ratings_user_uniq;
ALTER TABLE kb_ratings ADD COLUMN portal_user_id uuid REFERENCES portal_users(id) ON DELETE CASCADE;
ALTER TABLE kb_ratings ADD COLUMN rater_key text;
CREATE UNIQUE INDEX kb_ratings_user_uniq_idx
  ON kb_ratings (tenant_id, article_id, user_id) WHERE user_id IS NOT NULL;
CREATE UNIQUE INDEX kb_ratings_portal_user_uniq_idx
  ON kb_ratings (tenant_id, article_id, portal_user_id) WHERE portal_user_id IS NOT NULL;
CREATE UNIQUE INDEX kb_ratings_key_uniq_idx
  ON kb_ratings (tenant_id, article_id, rater_key) WHERE rater_key IS NOT NULL;

ALTER TABLE workflow_rules ADD COLUMN escalation_delay_hours integer CHECK (escalation_delay_hours > 0);
ALTER TABLE workflow_rules ADD COLUMN escalation_action_type text NOT NULL DEFAULT 'escalate_risk';
ALTER TABLE workflow_rules ADD COLUMN escalation_user_id uuid REFERENCES users(id) ON DELETE SET NULL;

CREATE TABLE document_folders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name text NOT NULL,
  parent_id uuid REFERENCES document_folders(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT document_folders_tenant_name_uniq UNIQUE (tenant_id, name)
);

ALTER TABLE document_folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_folders FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON document_folders
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
