-- 0039_einstein_ai.sql - heuristic AI scores per entity (lead score, win probability, next best action).

CREATE TABLE ai_scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  entity_type text NOT NULL,
  entity_id uuid NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
  score_type text NOT NULL CHECK (score_type IN ('lead_score', 'win_probability', 'next_best_action')),
  score numeric(6,2) NOT NULL,
  factors jsonb NOT NULL DEFAULT '{}'::jsonb,
  computed_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ai_scores_tenant_entity_idx
  ON ai_scores (tenant_id, entity_type, entity_id, computed_at DESC);

ALTER TABLE ai_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_scores FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON ai_scores
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
