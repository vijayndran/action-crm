import { rankActions, type CandidateAction } from "@engine/intelligence";

/** Pure heuristic scoring for the Einstein layer (explainable factors). */

export interface ScoreFactor {
  key: string;
  label: string;
  points: number;
  detail: string;
}

export interface LeadScoreInput {
  company?: string | null;
  companySize?: number | null;
  headcount?: number | null;
  annualRevenueUsd?: number | null;
  industry?: string | null;
  source?: string | null;
  email?: string | null;
  hasWebsiteEmail?: boolean;
  daysSinceReply?: number | null;
  activitiesLast14d?: number | null;
  hasChampion?: boolean;
}

const GOOD_SOURCES = ["partner", "referral", "webinar", "event", "website", "demo"];
const TARGET_INDUSTRIES = ["saas", "software", "fintech", "technology", "tech", "insurance", "agency"];

function clampScore(v: number): number {
  return Math.min(100, Math.max(0, Math.round(v)));
}

/** Heuristic lead score 0-100 with per-factor points (positive and negative). */
export function scoreLead(input: LeadScoreInput): { score: number; factors: ScoreFactor[] } {
  const factors: ScoreFactor[] = [];
  let score = 20;
  const add = (key: string, label: string, points: number, detail: string) => {
    score += points;
    factors.push({ key, label, points, detail });
  };

  const size = input.companySize ?? input.headcount ?? null;
  if (size !== null && Number.isFinite(size)) {
    if (size >= 1000) add("company_size", "Enterprise company size", 25, `${size} employees`);
    else if (size >= 200) add("company_size", "Large company size", 18, `${size} employees`);
    else if (size >= 50) add("company_size", "Mid-size company", 10, `${size} employees`);
    else if (size > 0) add("company_size", "Small company", 2, `${size} employees`);
  }

  if (input.annualRevenueUsd !== null && input.annualRevenueUsd !== undefined && Number.isFinite(input.annualRevenueUsd)) {
    const rev = Number(input.annualRevenueUsd);
    if (rev >= 10_000_000) add("revenue", "High annual revenue", 10, `$${rev.toLocaleString("en-US")}`);
    else if (rev >= 1_000_000) add("revenue", "Solid annual revenue", 5, `$${rev.toLocaleString("en-US")}`);
  }

  const industry = (input.industry ?? "").toLowerCase();
  if (industry && TARGET_INDUSTRIES.some((t) => industry.includes(t))) {
    add("industry", "Target industry", 10, input.industry ?? "");
  }

  const source = (input.source ?? "").toLowerCase();
  if (source && GOOD_SOURCES.some((s) => source.includes(s))) {
    add("source", "High-intent source", 10, input.source ?? "");
  } else if (source === "cold" || source === "list" || source === "purchased") {
    add("source", "Low-intent source", -8, input.source ?? "");
  }

  const hasEmailDomain = input.hasWebsiteEmail ?? (input.email ? !/gmail|yahoo|hotmail|outlook/i.test(input.email) : false);
  if (hasEmailDomain) add("email_domain", "Business email domain", 5, input.email ?? "business domain");
  else if (input.email) add("email_domain", "Free email domain", -5, input.email);

  if (typeof input.activitiesLast14d === "number") {
    if (input.activitiesLast14d >= 3) add("engagement", "Active engagement", 12, `${input.activitiesLast14d} activities in 14 days`);
    else if (input.activitiesLast14d >= 1) add("engagement", "Some engagement", 5, `${input.activitiesLast14d} activities in 14 days`);
    else add("engagement", "No recent engagement", -8, "0 activities in 14 days");
  }

  if (typeof input.daysSinceReply === "number") {
    if (input.daysSinceReply >= 30) add("recency", "Stale lead", -12, `${input.daysSinceReply} days since reply`);
    else if (input.daysSinceReply >= 14) add("recency", "Cooling lead", -6, `${input.daysSinceReply} days since reply`);
    else if (input.daysSinceReply <= 2) add("recency", "Fresh lead", 5, "replied within 2 days");
  }

  if (input.hasChampion === true) {
    add("champion", "Champion identified", 8, "hasChampion is set");
  }

  return { score: clampScore(score), factors };
}

export interface NextBestActionResult {
  actionType: string;
  reason: string;
  score: number;
  candidates: { type: string; reason: string; score: number }[];
}

/** Map intelligence NBA candidates onto the Einstein score shape (0-100). */
export function nextBestActionFromCandidates(candidates: CandidateAction[]): NextBestActionResult | null {
  if (candidates.length === 0) return null;
  const ranked = candidates
    .map((c) => ({ type: c.type, reason: c.reason }))
    .slice(0, 3);
  const top = ranked[0]!;
  return {
    actionType: top.type,
    reason: top.reason,
    score: 80,
    candidates: ranked.map((c, i) => ({ ...c, score: 80 - i * 10 })),
  };
}

export function rankNextBestAction(
  ctx: Parameters<typeof rankActions>[0],
): NextBestActionResult | null {
  const ranked = rankActions(ctx);
  if (ranked.length === 0) return null;
  const top = ranked[0]!;
  const toScore = (s: number) => Math.min(100, Math.max(0, Math.round(s * 100)));
  return {
    actionType: top.type,
    reason: top.reason,
    score: toScore(top.score),
    candidates: ranked.slice(0, 3).map((c) => ({ type: c.type, reason: c.reason, score: toScore(c.score) })),
  };
}
