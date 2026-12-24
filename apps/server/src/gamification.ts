/** Pure gamification logic: quest windows, badge keys, leaderboard ranking.
 * DB-touching routes live in index.ts; everything here is unit-tested. */

export const ACTIVITY_POINTS = 5;

export type QuestPeriodType = "week" | "month" | "all_time";

export interface QuestWindowInput {
  periodType: QuestPeriodType;
  /** Quest creation timestamp (ISO). */
  createdAt: string;
}

export interface QuestWindow {
  since: Date;
  until: Date;
}

const DAY_MS = 86_400_000;

function startOfUtcDay(d: Date): Date {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

/**
 * Quest window: starts at the quest's creation day (UTC midnight).
 * week/month end exclusively after 7/30 days; all_time is open-ended.
 * The window never extends beyond tomorrow so progress freezes after expiry.
 */
export function questWindow(input: QuestWindowInput, now: Date = new Date()): QuestWindow {
  const created = new Date(input.createdAt);
  const since = Number.isNaN(created.getTime()) ? startOfUtcDay(now) : startOfUtcDay(created);
  let end = startOfUtcDay(now).getTime() + DAY_MS; // all_time: through tomorrow
  if (input.periodType === "week") end = since.getTime() + 7 * DAY_MS;
  if (input.periodType === "month") end = since.getTime() + 30 * DAY_MS;
  return { since, until: new Date(end) };
}

export function slugBadgeKey(name: string): string {
  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "badge";
}

export interface LeaderboardEntryInput {
  userId: string;
  email: string;
  points: number;
  dealsClosed: number;
  activitiesLogged: number;
}

export interface LeaderboardEntry extends LeaderboardEntryInput {
  rank: number;
}

/** Sort by points (then deals closed, then email) with competition ranking. */
export function rankLeaderboard(rows: LeaderboardEntryInput[]): LeaderboardEntry[] {
  const sorted = [...rows].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.dealsClosed !== a.dealsClosed) return b.dealsClosed - a.dealsClosed;
    return a.email.localeCompare(b.email);
  });
  const out: LeaderboardEntry[] = [];
  sorted.forEach((row, idx) => {
    const prev = out[idx - 1];
    const tied =
      prev !== undefined &&
      prev.points === row.points &&
      prev.dealsClosed === row.dealsClosed;
    out.push({ ...row, rank: tied ? prev.rank : idx + 1 });
  });
  return out;
}

export interface ContestStandingInput {
  userId: string;
  email: string;
  dealsClosedInTerritory: number;
}

export interface ContestStanding extends ContestStandingInput {
  points: number;
  rank: number;
}

/** Contest standings: points = territory deals × points-per-deal; winner is
 * the unique rank-1 holder, null on a tie (leaders listed instead). */
export function rankContestStandings(
  rows: ContestStandingInput[],
  pointsPerDeal: number,
): { standings: ContestStanding[]; winner: ContestStanding | null; leaders: ContestStanding[] } {
  const withPoints = rows.map((r) => ({
    ...r,
    points: r.dealsClosedInTerritory * pointsPerDeal,
  }));
  const ranked = rankLeaderboard(
    withPoints.map((r) => ({
      userId: r.userId,
      email: r.email,
      points: r.points,
      dealsClosed: r.dealsClosedInTerritory,
      activitiesLogged: 0,
    })),
  ).map((r) => ({
    userId: r.userId,
    email: r.email,
    dealsClosedInTerritory: r.dealsClosed,
    points: r.points,
    rank: r.rank,
  }));
  const leaders = ranked.filter((r) => r.rank === 1);
  return {
    standings: ranked,
    winner: leaders.length === 1 ? leaders[0]! : null,
    leaders,
  };
}
