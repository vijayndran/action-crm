import type { Queryable } from "../client.js";

export type LeaderboardReset = "monthly" | "lifetime";
export type QuestMetric = "deals_closed" | "activities_logged" | "points_earned";
export type QuestPeriod = "week" | "month" | "all_time";

export interface GamificationSettings {
  enabled: boolean;
  leaderboardReset: LeaderboardReset;
  dealClosePoints: number;
}

interface SettingsRow {
  gamification_enabled: boolean;
  gamification_leaderboard_reset: LeaderboardReset;
  gamification_deal_close_points: number;
}

export async function getGamificationSettings(
  db: Queryable,
  tenantId: string,
): Promise<GamificationSettings> {
  const res = await db.query<SettingsRow>(
    `SELECT gamification_enabled, gamification_leaderboard_reset, gamification_deal_close_points
     FROM tenants WHERE id = $1`,
    [tenantId],
  );
  const row = res.rows[0];
  return {
    enabled: row?.gamification_enabled ?? false,
    leaderboardReset: row?.gamification_leaderboard_reset ?? "monthly",
    dealClosePoints: row?.gamification_deal_close_points ?? 100,
  };
}

export async function updateGamificationSettings(
  db: Queryable,
  tenantId: string,
  patch: Partial<GamificationSettings>,
): Promise<GamificationSettings> {
  const res = await db.query<SettingsRow>(
    `UPDATE tenants SET
       gamification_enabled = COALESCE($2, gamification_enabled),
       gamification_leaderboard_reset = COALESCE($3, gamification_leaderboard_reset),
       gamification_deal_close_points = COALESCE($4, gamification_deal_close_points)
     WHERE id = $1
     RETURNING gamification_enabled, gamification_leaderboard_reset, gamification_deal_close_points`,
    [
      tenantId,
      patch.enabled ?? null,
      patch.leaderboardReset ?? null,
      patch.dealClosePoints ?? null,
    ],
  );
  const row = res.rows[0];
  return {
    enabled: row?.gamification_enabled ?? false,
    leaderboardReset: row?.gamification_leaderboard_reset ?? "monthly",
    dealClosePoints: row?.gamification_deal_close_points ?? 100,
  };
}

export interface PointAwardRecord {
  id: string;
  tenantId: string;
  userId: string;
  points: number;
  reason: string;
  sourceType: string;
  sourceEntityId: string | null;
  idempotencyKey: string | null;
  awardedBy: string | null;
  createdAt: string;
}

interface AwardRow {
  id: string;
  tenant_id: string;
  user_id: string;
  points: number;
  reason: string;
  source_type: string;
  source_entity_id: string | null;
  idempotency_key: string | null;
  awarded_by: string | null;
  created_at: Date;
}

function mapAward(row: AwardRow): PointAwardRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    userId: row.user_id,
    points: row.points,
    reason: row.reason,
    sourceType: row.source_type,
    sourceEntityId: row.source_entity_id,
    idempotencyKey: row.idempotency_key,
    awardedBy: row.awarded_by,
    createdAt: row.created_at.toISOString(),
  };
}

const AWARD_COLUMNS =
  "id, tenant_id, user_id, points, reason, source_type, source_entity_id, idempotency_key, awarded_by, created_at";

/** Idempotent award: duplicate idempotency keys create nothing. */
export async function awardPoints(
  db: Queryable,
  input: {
    tenantId: string;
    userId: string;
    points: number;
    reason: string;
    sourceType: string;
    sourceEntityId?: string | null;
    idempotencyKey?: string | null;
    awardedBy?: string | null;
  },
): Promise<{ award: PointAwardRecord | null; created: boolean }> {
  const res = await db.query<AwardRow>(
    `INSERT INTO point_awards
       (tenant_id, user_id, points, reason, source_type, source_entity_id, idempotency_key, awarded_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     ON CONFLICT (tenant_id, idempotency_key) DO NOTHING
     RETURNING ${AWARD_COLUMNS}`,
    [
      input.tenantId,
      input.userId,
      input.points,
      input.reason,
      input.sourceType,
      input.sourceEntityId ?? null,
      input.idempotencyKey ?? null,
      input.awardedBy ?? null,
    ],
  );
  const row = res.rows[0];
  return { award: row ? mapAward(row) : null, created: Boolean(row) };
}

export async function sumUserPoints(
  db: Queryable,
  tenantId: string,
  userId: string,
  options: { since?: Date | null; until?: Date | null; sourceType?: string; excludeSourceType?: string } = {},
): Promise<number> {
  const params: unknown[] = [tenantId, userId];
  let where = "tenant_id = $1 AND user_id = $2";
  if (options.since) {
    params.push(options.since.toISOString());
    where += ` AND created_at >= $${params.length}::timestamptz`;
  }
  if (options.until) {
    params.push(options.until.toISOString());
    where += ` AND created_at < $${params.length}::timestamptz`;
  }
  if (options.sourceType) {
    params.push(options.sourceType);
    where += ` AND source_type = $${params.length}`;
  }
  if (options.excludeSourceType) {
    params.push(options.excludeSourceType);
    where += ` AND source_type <> $${params.length}`;
  }
  const res = await db.query<{ total: string }>(
    `SELECT COALESCE(sum(points), 0)::text AS total FROM point_awards WHERE ${where}`,
    params,
  );
  return Number(res.rows[0]?.total ?? 0);
}

export async function countUserAwardsBySource(
  db: Queryable,
  tenantId: string,
  userId: string,
  sourceType: string,
): Promise<number> {
  const res = await db.query<{ n: string }>(
    `SELECT count(*)::text AS n FROM point_awards
     WHERE tenant_id = $1 AND user_id = $2 AND source_type = $3`,
    [tenantId, userId, sourceType],
  );
  return Number(res.rows[0]?.n ?? 0);
}

export async function listUserAwards(
  db: Queryable,
  tenantId: string,
  userId: string,
  limit = 10,
): Promise<PointAwardRecord[]> {
  const res = await db.query<AwardRow>(
    `SELECT ${AWARD_COLUMNS} FROM point_awards
     WHERE tenant_id = $1 AND user_id = $2
     ORDER BY created_at DESC LIMIT $3::int`,
    [tenantId, userId, limit],
  );
  return res.rows.map(mapAward);
}

export interface LeaderboardAwardRow {
  userId: string;
  email: string;
  points: number;
  sourceEntityId: string | null;
  sourceType: string;
}

export async function listLeaderboardAwards(
  db: Queryable,
  tenantId: string,
  since: Date | null,
  limit = 5000,
): Promise<LeaderboardAwardRow[]> {
  const res = since
    ? await db.query<{ user_id: string; email: string; points: number; source_entity_id: string | null; source_type: string }>(
        `SELECT pa.user_id, u.email, pa.points, pa.source_entity_id, pa.source_type
         FROM point_awards pa JOIN users u ON u.id = pa.user_id
         WHERE pa.tenant_id = $1 AND pa.created_at >= $2::timestamptz
         ORDER BY pa.created_at DESC LIMIT $3::int`,
        [tenantId, since.toISOString(), limit],
      )
    : await db.query<{ user_id: string; email: string; points: number; source_entity_id: string | null; source_type: string }>(
        `SELECT pa.user_id, u.email, pa.points, pa.source_entity_id, pa.source_type
         FROM point_awards pa JOIN users u ON u.id = pa.user_id
         WHERE pa.tenant_id = $1
         ORDER BY pa.created_at DESC LIMIT $2::int`,
        [tenantId, limit],
      );
  return res.rows.map((r) => ({
    userId: r.user_id,
    email: r.email,
    points: r.points,
    sourceEntityId: r.source_entity_id,
    sourceType: r.source_type,
  }));
}

export interface QuestRecord {
  id: string;
  tenantId: string;
  name: string;
  description: string | null;
  metric: QuestMetric;
  target: number;
  rewardPoints: number;
  badgeName: string | null;
  periodType: QuestPeriod;
  active: boolean;
  createdBy: string | null;
  createdAt: string;
}

interface QuestRow {
  id: string;
  tenant_id: string;
  name: string;
  description: string | null;
  metric: QuestMetric;
  target: number;
  reward_points: number;
  badge_name: string | null;
  period_type: QuestPeriod;
  active: boolean;
  created_by: string | null;
  created_at: Date;
}

function mapQuest(row: QuestRow): QuestRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    name: row.name,
    description: row.description,
    metric: row.metric,
    target: row.target,
    rewardPoints: row.reward_points,
    badgeName: row.badge_name,
    periodType: row.period_type,
    active: row.active,
    createdBy: row.created_by,
    createdAt: row.created_at.toISOString(),
  };
}

const QUEST_COLUMNS =
  "id, tenant_id, name, description, metric, target, reward_points, badge_name, period_type, active, created_by, created_at";

export async function createQuest(
  db: Queryable,
  input: {
    tenantId: string;
    name: string;
    description?: string | null;
    metric: QuestMetric;
    target: number;
    rewardPoints?: number;
    badgeName?: string | null;
    periodType?: QuestPeriod;
    createdBy?: string | null;
  },
): Promise<QuestRecord> {
  const res = await db.query<QuestRow>(
    `INSERT INTO quests
       (tenant_id, name, description, metric, target, reward_points, badge_name, period_type, created_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING ${QUEST_COLUMNS}`,
    [
      input.tenantId,
      input.name,
      input.description ?? null,
      input.metric,
      input.target,
      input.rewardPoints ?? 0,
      input.badgeName ?? null,
      input.periodType ?? "week",
      input.createdBy ?? null,
    ],
  );
  const row = res.rows[0];
  if (!row) throw new Error("createQuest: no row returned");
  return mapQuest(row);
}

export async function listQuests(
  db: Queryable,
  tenantId: string,
  activeOnly = true,
): Promise<QuestRecord[]> {
  const res = await db.query<QuestRow>(
    `SELECT ${QUEST_COLUMNS} FROM quests
     WHERE tenant_id = $1 ${activeOnly ? "AND active = true" : ""}
     ORDER BY created_at DESC`,
    [tenantId],
  );
  return res.rows.map(mapQuest);
}

export async function getQuest(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<QuestRecord | null> {
  const res = await db.query<QuestRow>(
    `SELECT ${QUEST_COLUMNS} FROM quests WHERE tenant_id = $1 AND id = $2`,
    [tenantId, id],
  );
  const row = res.rows[0];
  return row ? mapQuest(row) : null;
}

export interface QuestClaimRecord {
  id: string;
  tenantId: string;
  questId: string;
  userId: string;
  progressAtClaim: number;
  completedAt: string;
}

export async function createQuestClaim(
  db: Queryable,
  input: { tenantId: string; questId: string; userId: string; progress: number },
): Promise<QuestClaimRecord | null> {
  const res = await db.query<{
    id: string;
    tenant_id: string;
    quest_id: string;
    user_id: string;
    progress_at_claim: number;
    completed_at: Date;
  }>(
    `INSERT INTO quest_claims (tenant_id, quest_id, user_id, progress_at_claim)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (tenant_id, quest_id, user_id) DO NOTHING
     RETURNING id, tenant_id, quest_id, user_id, progress_at_claim, completed_at`,
    [input.tenantId, input.questId, input.userId, input.progress],
  );
  const row = res.rows[0];
  if (!row) return null;
  return {
    id: row.id,
    tenantId: row.tenant_id,
    questId: row.quest_id,
    userId: row.user_id,
    progressAtClaim: row.progress_at_claim,
    completedAt: row.completed_at.toISOString(),
  };
}

export async function getQuestClaim(
  db: Queryable,
  tenantId: string,
  questId: string,
  userId: string,
): Promise<QuestClaimRecord | null> {
  const res = await db.query<{
    id: string;
    tenant_id: string;
    quest_id: string;
    user_id: string;
    progress_at_claim: number;
    completed_at: Date;
  }>(
    `SELECT id, tenant_id, quest_id, user_id, progress_at_claim, completed_at
     FROM quest_claims WHERE tenant_id = $1 AND quest_id = $2 AND user_id = $3`,
    [tenantId, questId, userId],
  );
  const row = res.rows[0];
  if (!row) return null;
  return {
    id: row.id,
    tenantId: row.tenant_id,
    questId: row.quest_id,
    userId: row.user_id,
    progressAtClaim: row.progress_at_claim,
    completedAt: row.completed_at.toISOString(),
  };
}

export interface UserBadgeRecord {
  id: string;
  tenantId: string;
  userId: string;
  badgeKey: string;
  badgeName: string;
  source: string | null;
  awardedAt: string;
}

/** Idempotent badge award: each (user, badgeKey) is granted at most once. */
export async function awardBadge(
  db: Queryable,
  input: {
    tenantId: string;
    userId: string;
    badgeKey: string;
    badgeName: string;
    source?: string | null;
  },
): Promise<{ badge: UserBadgeRecord | null; created: boolean }> {
  const res = await db.query<{
    id: string;
    tenant_id: string;
    user_id: string;
    badge_key: string;
    badge_name: string;
    source: string | null;
    awarded_at: Date;
  }>(
    `INSERT INTO user_badges (tenant_id, user_id, badge_key, badge_name, source)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (tenant_id, user_id, badge_key) DO NOTHING
     RETURNING id, tenant_id, user_id, badge_key, badge_name, source, awarded_at`,
    [input.tenantId, input.userId, input.badgeKey, input.badgeName, input.source ?? null],
  );
  const row = res.rows[0];
  if (!row) return { badge: null, created: false };
  return {
    badge: {
      id: row.id,
      tenantId: row.tenant_id,
      userId: row.user_id,
      badgeKey: row.badge_key,
      badgeName: row.badge_name,
      source: row.source,
      awardedAt: row.awarded_at.toISOString(),
    },
    created: true,
  };
}

export async function listUserBadges(
  db: Queryable,
  tenantId: string,
  userId: string,
): Promise<UserBadgeRecord[]> {
  const res = await db.query<{
    id: string;
    tenant_id: string;
    user_id: string;
    badge_key: string;
    badge_name: string;
    source: string | null;
    awarded_at: Date;
  }>(
    `SELECT id, tenant_id, user_id, badge_key, badge_name, source, awarded_at
     FROM user_badges WHERE tenant_id = $1 AND user_id = $2 ORDER BY awarded_at DESC`,
    [tenantId, userId],
  );
  return res.rows.map((r) => ({
    id: r.id,
    tenantId: r.tenant_id,
    userId: r.user_id,
    badgeKey: r.badge_key,
    badgeName: r.badge_name,
    source: r.source,
    awardedAt: r.awarded_at.toISOString(),
  }));
}

export interface ContestRecord {
  id: string;
  tenantId: string;
  name: string;
  territory: string;
  prize: string | null;
  pointsPerDeal: number;
  startsAt: string;
  endsAt: string;
  createdBy: string | null;
  createdAt: string;
}

interface ContestRow {
  id: string;
  tenant_id: string;
  name: string;
  territory: string;
  prize: string | null;
  points_per_deal: number;
  starts_at: Date;
  ends_at: Date;
  created_by: string | null;
  created_at: Date;
}

function mapContest(row: ContestRow): ContestRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    name: row.name,
    territory: row.territory,
    prize: row.prize,
    pointsPerDeal: row.points_per_deal,
    startsAt: row.starts_at.toISOString().slice(0, 10),
    endsAt: row.ends_at.toISOString().slice(0, 10),
    createdBy: row.created_by,
    createdAt: row.created_at.toISOString(),
  };
}

const CONTEST_COLUMNS =
  "id, tenant_id, name, territory, prize, points_per_deal, starts_at, ends_at, created_by, created_at";

export async function createContest(
  db: Queryable,
  input: {
    tenantId: string;
    name: string;
    territory: string;
    prize?: string | null;
    pointsPerDeal?: number;
    startsAt: string;
    endsAt: string;
    createdBy?: string | null;
  },
): Promise<ContestRecord> {
  const res = await db.query<ContestRow>(
    `INSERT INTO contests
       (tenant_id, name, territory, prize, points_per_deal, starts_at, ends_at, created_by)
     VALUES ($1, $2, $3, $4, $5, $6::date, $7::date, $8)
     RETURNING ${CONTEST_COLUMNS}`,
    [
      input.tenantId,
      input.name,
      input.territory,
      input.prize ?? null,
      input.pointsPerDeal ?? 10,
      input.startsAt,
      input.endsAt,
      input.createdBy ?? null,
    ],
  );
  const row = res.rows[0];
  if (!row) throw new Error("createContest: no row returned");
  return mapContest(row);
}

export async function listContests(
  db: Queryable,
  tenantId: string,
): Promise<ContestRecord[]> {
  const res = await db.query<ContestRow>(
    `SELECT ${CONTEST_COLUMNS} FROM contests
     WHERE tenant_id = $1 ORDER BY starts_at DESC, created_at DESC`,
    [tenantId],
  );
  return res.rows.map(mapContest);
}

export async function getContest(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<ContestRecord | null> {
  const res = await db.query<ContestRow>(
    `SELECT ${CONTEST_COLUMNS} FROM contests WHERE tenant_id = $1 AND id = $2`,
    [tenantId, id],
  );
  const row = res.rows[0];
  return row ? mapContest(row) : null;
}
