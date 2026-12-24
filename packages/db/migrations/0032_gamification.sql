-- 0032_gamification.sql - points, quests, badges, territory contests (V1 spec, opt-in per tenant).

ALTER TABLE tenants ADD COLUMN gamification_enabled boolean NOT NULL DEFAULT false;
ALTER TABLE tenants ADD COLUMN gamification_leaderboard_reset text NOT NULL DEFAULT 'monthly'
  CHECK (gamification_leaderboard_reset IN ('monthly', 'lifetime'));
ALTER TABLE tenants ADD COLUMN gamification_deal_close_points integer NOT NULL DEFAULT 100;

CREATE TABLE point_awards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  points integer NOT NULL,
  reason text NOT NULL,
  source_type text NOT NULL,
  source_entity_id uuid,
  idempotency_key text,
  awarded_by text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT point_awards_idem_uniq UNIQUE (tenant_id, idempotency_key)
);
CREATE INDEX point_awards_tenant_user_idx
  ON point_awards (tenant_id, user_id, created_at DESC);

ALTER TABLE point_awards ENABLE ROW LEVEL SECURITY;
ALTER TABLE point_awards FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON point_awards
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

CREATE TABLE quests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  metric text NOT NULL CHECK (metric IN ('deals_closed', 'activities_logged', 'points_earned')),
  target integer NOT NULL CHECK (target > 0),
  reward_points integer NOT NULL DEFAULT 0,
  badge_name text,
  period_type text NOT NULL DEFAULT 'week' CHECK (period_type IN ('week', 'month', 'all_time')),
  active boolean NOT NULL DEFAULT true,
  created_by text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE quests ENABLE ROW LEVEL SECURITY;
ALTER TABLE quests FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON quests
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

CREATE TABLE quest_claims (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  quest_id uuid NOT NULL REFERENCES quests(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  progress_at_claim integer NOT NULL,
  completed_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT quest_claims_user_uniq UNIQUE (tenant_id, quest_id, user_id)
);

ALTER TABLE quest_claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE quest_claims FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON quest_claims
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

CREATE TABLE user_badges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  badge_key text NOT NULL,
  badge_name text NOT NULL,
  source text,
  awarded_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT user_badges_key_uniq UNIQUE (tenant_id, user_id, badge_key)
);
CREATE INDEX user_badges_tenant_user_idx ON user_badges (tenant_id, user_id);

ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_badges FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON user_badges
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

CREATE TABLE contests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name text NOT NULL,
  territory text NOT NULL,
  prize text,
  points_per_deal integer NOT NULL DEFAULT 10 CHECK (points_per_deal >= 0),
  starts_at date NOT NULL,
  ends_at date NOT NULL,
  created_by text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE contests ENABLE ROW LEVEL SECURITY;
ALTER TABLE contests FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON contests
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
