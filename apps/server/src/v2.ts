import { createHmac, timingSafeEqual } from "node:crypto";
import {
  heuristicExtract,
  scoreDeal,
  splitSentences,
  type DealFeatures,
} from "@engine/intelligence";

/** Pure, DB-free logic for the V2 modules (forecasting, revenue intelligence,
 * auto-capture extraction, integration-hub signing/retry, Slack commands).
 * Unit-tested in v2.test.ts; routes in index.ts stay thin. */

const DAY_MS = 86_400_000;

function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

function round2(v: number): number {
  return Math.round(v * 100) / 100;
}

/* ------------------------------------------------------------------ */
/* Forecasting                                                         */
/* ------------------------------------------------------------------ */

export const STAGE_PROBABILITIES: Record<string, number> = {
  discovery: 0.1,
  evaluation: 0.25,
  proposal: 0.5,
  negotiation: 0.75,
  closed: 1,
  lost: 0,
};

export function stageProbability(stage: string): number {
  return STAGE_PROBABILITIES[stage] ?? 0.1;
}

export type ForecastPeriod = "month" | "quarter";

export interface PeriodWindow {
  period: ForecastPeriod;
  /** Inclusive start (UTC midnight). */
  start: Date;
  /** Exclusive end (UTC midnight). */
  endExclusive: Date;
  periodStart: string; // YYYY-MM-DD
  label: string;
}

export function parsePeriod(raw: unknown): ForecastPeriod {
  return raw === "quarter" ? "quarter" : "month";
}

/** Resolve a YYYY-MM-DD anchor (or now) to its month/quarter window (UTC). */
export function periodWindow(
  period: ForecastPeriod,
  anchor?: Date,
): PeriodWindow {
  const a = anchor ?? new Date();
  const y = a.getUTCFullYear();
  const m = a.getUTCMonth();
  let start: Date;
  let endExclusive: Date;
  let label: string;
  if (period === "quarter") {
    const qStartMonth = Math.floor(m / 3) * 3;
    start = new Date(Date.UTC(y, qStartMonth, 1));
    endExclusive = new Date(Date.UTC(y, qStartMonth + 3, 1));
    label = `${y}-Q${Math.floor(m / 3) + 1}`;
  } else {
    start = new Date(Date.UTC(y, m, 1));
    endExclusive = new Date(Date.UTC(y, m + 1, 1));
    label = `${y}-${String(m + 1).padStart(2, "0")}`;
  }
  return { period, start, endExclusive, periodStart: isoDate(start), label };
}

export function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export interface PipelineDealInput {
  stage: string;
  amountUsd: number;
  ownerId: string | null;
  closeDate: Date;
}

export interface StageRollup {
  stage: string;
  probability: number;
  count: number;
  pipelineUsd: number;
  weightedUsd: number;
}

export interface OwnerRollup {
  ownerId: string | null;
  count: number;
  pipelineUsd: number;
  weightedUsd: number;
}

export interface PipelineSummary {
  weightedUsd: number;
  pipelineUsd: number;
  dealCount: number;
  coverageRatio: number | null;
  byStage: StageRollup[];
  byOwner: OwnerRollup[];
  wonUsd: number;
  wonCount: number;
}

/**
 * Weighted-pipeline math over open deals closing inside the window.
 * Closed deals in-window count as won (excluded from open pipeline);
 * lost deals are ignored entirely.
 */
export function summarizePipeline(
  deals: PipelineDealInput[],
  window: PeriodWindow,
): PipelineSummary {
  const startMs = window.start.getTime();
  const endMs = window.endExclusive.getTime();
  const stageMap = new Map<string, StageRollup>();
  const ownerMap = new Map<string, OwnerRollup>();
  let weighted = 0;
  let pipeline = 0;
  let count = 0;
  let wonUsd = 0;
  let wonCount = 0;

  for (const deal of deals) {
    const closeMs = deal.closeDate.getTime();
    if (Number.isNaN(closeMs) || closeMs < startMs || closeMs >= endMs) continue;
    if (deal.stage === "lost") continue;
    if (deal.stage === "closed") {
      wonUsd += deal.amountUsd;
      wonCount += 1;
      continue;
    }
    const p = stageProbability(deal.stage);
    const w = deal.amountUsd * p;
    weighted += w;
    pipeline += deal.amountUsd;
    count += 1;

    const s =
      stageMap.get(deal.stage) ??
      ({ stage: deal.stage, probability: p, count: 0, pipelineUsd: 0, weightedUsd: 0 } as StageRollup);
    s.count += 1;
    s.pipelineUsd = round2(s.pipelineUsd + deal.amountUsd);
    s.weightedUsd = round2(s.weightedUsd + w);
    stageMap.set(deal.stage, s);

    const ownerKey = deal.ownerId ?? "";
    const o =
      ownerMap.get(ownerKey) ??
      ({ ownerId: deal.ownerId, count: 0, pipelineUsd: 0, weightedUsd: 0 } as OwnerRollup);
    o.count += 1;
    o.pipelineUsd = round2(o.pipelineUsd + deal.amountUsd);
    o.weightedUsd = round2(o.weightedUsd + w);
    ownerMap.set(ownerKey, o);
  }

  return {
    weightedUsd: round2(weighted),
    pipelineUsd: round2(pipeline),
    dealCount: count,
    coverageRatio: pipeline > 0 ? round2(weighted / pipeline) : null,
    byStage: [...stageMap.values()].sort((a, b) => b.weightedUsd - a.weightedUsd),
    byOwner: [...ownerMap.values()].sort((a, b) => b.weightedUsd - a.weightedUsd),
    wonUsd: round2(wonUsd),
    wonCount,
  };
}

/* ------------------------------------------------------------------ */
/* Auto-capture extraction (heuristic, review-before-apply)            */
/* ------------------------------------------------------------------ */

export interface CaptureProposal {
  field: string;
  value: unknown;
  confidence: number;
  evidence: string;
}

function parseAmount(raw: string): number | null {
  const cleaned = raw.replace(/[$,]/g, "").trim();
  const m = cleaned.match(/^([\d.]+)\s*([kKmM])?/);
  if (!m) return null;
  let n = Number(m[1]);
  if (!Number.isFinite(n)) return null;
  const suffix = (m[2] ?? "").toLowerCase();
  if (suffix === "k") n *= 1_000;
  if (suffix === "m") n *= 1_000_000;
  return n > 0 ? Math.round(n * 100) / 100 : null;
}

function sentenceContaining(text: string, re: RegExp): string | null {
  for (const sentence of splitSentences(text)) {
    if (re.test(sentence)) return sentence;
  }
  return null;
}

function truncate(s: string, max = 240): string {
  return s.length > max ? s.slice(0, max - 1) + "…" : s;
}

const WEEKDAYS: Record<string, number> = {
  sunday: 0,
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
};

/** Resolve relative date hints ("tomorrow", "next week", weekday) to a date. */
export function resolveDateHint(hint: string, now: Date): Date | null {
  const h = hint.trim().toLowerCase();
  const base = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const iso = h.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (iso) {
    const d = new Date(Date.UTC(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3])));
    return Number.isNaN(d.getTime()) ? null : d;
  }
  if (h === "today" || h === "eod" || h === "this week") {
    return h === "today" || h === "eod" ? base : new Date(base.getTime() + 3 * DAY_MS);
  }
  if (h === "tomorrow") return new Date(base.getTime() + DAY_MS);
  if (h === "next week") return new Date(base.getTime() + 7 * DAY_MS);
  const inDays = h.match(/^in (\d+) days?$/);
  if (inDays) return new Date(base.getTime() + Number(inDays[1]) * DAY_MS);
  if (h in WEEKDAYS) {
    const target = WEEKDAYS[h]!;
    let delta = (target - base.getUTCDay() + 7) % 7;
    if (delta === 0) delta = 7;
    return new Date(base.getTime() + delta * DAY_MS);
  }
  return null;
}

const STAGE_HINTS: { stage: string; re: RegExp; confidence: number }[] = [
  { stage: "closed", re: /\b(contract signed|agreement signed|closed won|they signed)\b/i, confidence: 0.55 },
  { stage: "negotiation", re: /\b(legal review|final review|redline|contract review|in negotiation)\b/i, confidence: 0.55 },
  { stage: "proposal", re: /\b(proposal sent|quote sent|sent (the |a )?(proposal|quote))\b/i, confidence: 0.6 },
  { stage: "evaluation", re: /\b(evaluating|evaluation|pilot|trial|proof of concept)\b/i, confidence: 0.55 },
];

/**
 * Deterministic capture proposals from free text. Every proposal carries an
 * evidence sentence + confidence; nothing is applied without human review.
 */
export function extractCaptureProposals(
  text: string,
  sourceType: "email" | "call" | "meeting",
  now: Date = new Date(),
): CaptureProposal[] {
  const proposals: CaptureProposal[] = [];
  const facts = heuristicExtract(text);

  if (facts.amounts.length > 0) {
    const amount = parseAmount(facts.amounts[0]!);
    if (amount !== null) {
      const sentence = sentenceContaining(text, /\$|usd|dollars/i) ?? facts.amounts[0]!;
      proposals.push({
        field: "amountUsd",
        value: amount,
        confidence: 0.7,
        evidence: truncate(sentence),
      });
    }
  }

  const isoDateMatch = text.match(/\b\d{4}-\d{2}-\d{2}\b/);
  const dueHint = facts.commitments.find((c) => c.dueHint)?.dueHint ?? null;
  const closeDate =
    (isoDateMatch ? resolveDateHint(isoDateMatch[0], now) : null) ??
    (dueHint ? resolveDateHint(dueHint, now) : null);
  if (closeDate) {
    const evidence =
      (isoDateMatch ? sentenceContaining(text, /\d{4}-\d{2}-\d{2}/) : null) ??
      (dueHint ? sentenceContaining(text, new RegExp(dueHint.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i")) : null) ??
      text.slice(0, 240);
    proposals.push({
      field: "expectedCloseDate",
      value: isoDate(closeDate),
      confidence: isoDateMatch ? 0.65 : 0.5,
      evidence: truncate(evidence),
    });
  }

  for (const hint of STAGE_HINTS) {
    const sentence = sentenceContaining(text, hint.re);
    if (sentence) {
      proposals.push({
        field: "stage",
        value: hint.stage,
        confidence: hint.confidence,
        evidence: truncate(sentence),
      });
      break;
    }
  }

  if (facts.commitments.length > 0) {
    proposals.push({
      field: "nextStep",
      value: truncate(facts.commitments[0]!.text, 200),
      confidence: 0.6,
      evidence: truncate(facts.commitments[0]!.text),
    });
  }

  const competitorSentence = sentenceContaining(text, /\b(competitor|already using|incumbent)\b/i);
  if (competitorSentence) {
    proposals.push({
      field: "competitorMentioned",
      value: true,
      confidence: 0.75,
      evidence: truncate(competitorSentence),
    });
  }

  const championSentence = sentenceContaining(text, /\bchampion\b/i);
  if (championSentence) {
    proposals.push({
      field: "hasChampion",
      value: true,
      confidence: 0.7,
      evidence: truncate(championSentence),
    });
  }

  const churnSentence = sentenceContaining(text, /\b(churn|at risk of churning|will cancel|cancelling|canceling)\b/i);
  if (churnSentence) {
    proposals.push({
      field: "churnRisk",
      value: "high",
      confidence: 0.6,
      evidence: truncate(churnSentence),
    });
  }

  if (sourceType === "email") {
    proposals.push({
      field: "daysSinceReply",
      value: 0,
      confidence: 0.9,
      evidence: "Email received",
    });
  }

  return proposals;
}

export function captureIdempotencyKey(
  tenantId: string,
  sourceType: string,
  sourceId: string,
  field: string,
): string {
  return `capture:${tenantId}:${sourceType}:${sourceId}:${field}`;
}

/* ------------------------------------------------------------------ */
/* Revenue intelligence: explainable deal health                       */
/* ------------------------------------------------------------------ */

export interface DealHealthInput {
  stage: string;
  amountUsd?: number | null;
  daysSinceActivity: number;
  activitiesLast14d: number;
  hasChampion: boolean;
  competitorMentioned: boolean;
  ageDays: number;
  stageAgeDays: number;
  stageCycleDays: number;
  /** Raw expectedCloseDate field (ISO string) when present. */
  closeDateISO?: string | null;
  now: Date;
}

export interface HealthFactor {
  key: string;
  label: string;
  penalty: number;
  detail: string;
}

export type RiskLevel = "low" | "medium" | "high" | "critical";

export interface DealHealth {
  score: number;
  riskLevel: RiskLevel;
  factors: HealthFactor[];
  winProbability: number;
}

export function riskLevelForScore(score: number): RiskLevel {
  if (score >= 70) return "low";
  if (score >= 50) return "medium";
  if (score >= 30) return "high";
  return "critical";
}

/**
 * Deterministic, explainable health score (0-100, higher is healthier).
 * Base = intelligence win probability; every deduction is a named factor.
 */
export function computeDealHealth(input: DealHealthInput): DealHealth {
  if (input.stage === "closed") {
    return { score: 100, riskLevel: "low", factors: [], winProbability: 1 };
  }
  const features: DealFeatures = {
    stage: input.stage,
    amountUsd: input.amountUsd ?? null,
    daysSinceActivity: input.daysSinceActivity,
    activitiesLast14d: input.activitiesLast14d,
    hasChampion: input.hasChampion,
    competitorMentioned: input.competitorMentioned,
    replies: 0,
  };
  const winProbability = scoreDeal(features).winProbability;
  const factors: HealthFactor[] = [];

  if (!input.hasChampion) {
    factors.push({
      key: "missing_champion",
      label: "No champion identified",
      penalty: 12,
      detail: "hasChampion is not set on this deal",
    });
  }
  if (input.competitorMentioned) {
    factors.push({
      key: "competitor_mentioned",
      label: "Competitor mentioned",
      penalty: 15,
      detail: "A competitor was mentioned in captured activity",
    });
  }
  if (input.daysSinceActivity > 30) {
    factors.push({
      key: "no_recent_activity",
      label: "No recent activity",
      penalty: 25,
      detail: `${input.daysSinceActivity} days since last activity`,
    });
  } else if (input.daysSinceActivity > 14) {
    factors.push({
      key: "no_recent_activity",
      label: "No recent activity",
      penalty: 15,
      detail: `${input.daysSinceActivity} days since last activity`,
    });
  } else if (input.daysSinceActivity > 7) {
    factors.push({
      key: "no_recent_activity",
      label: "Quiet period",
      penalty: 8,
      detail: `${input.daysSinceActivity} days since last activity`,
    });
  }
  if (input.activitiesLast14d === 0) {
    factors.push({
      key: "low_engagement",
      label: "Low engagement",
      penalty: 10,
      detail: "No captured activity in the last 14 days",
    });
  } else if (input.activitiesLast14d === 1) {
    factors.push({
      key: "low_engagement",
      label: "Low engagement",
      penalty: 5,
      detail: "Only 1 captured activity in the last 14 days",
    });
  }
  if (input.stageAgeDays > input.stageCycleDays * 1.5) {
    factors.push({
      key: "stage_age",
      label: "Stuck in stage",
      penalty: 15,
      detail: `In ${input.stage} for ${input.stageAgeDays}d (typical cycle ${input.stageCycleDays}d)`,
    });
  } else if (input.stageAgeDays > input.stageCycleDays) {
    factors.push({
      key: "stage_age",
      label: "Slow-moving stage",
      penalty: 8,
      detail: `In ${input.stage} for ${input.stageAgeDays}d (typical cycle ${input.stageCycleDays}d)`,
    });
  }
  if (input.closeDateISO) {
    const close = new Date(input.closeDateISO);
    if (!Number.isNaN(close.getTime()) && close.getTime() < input.now.getTime()) {
      factors.push({
        key: "close_date_slip",
        label: "Close date slipped",
        penalty: 20,
        detail: `Expected close ${isoDate(close)} has passed`,
      });
    }
  }

  const penaltyTotal = factors.reduce((sum, f) => sum + f.penalty, 0);
  const score = clamp(Math.round(winProbability * 100 - penaltyTotal), 0, 100);
  return { score, riskLevel: riskLevelForScore(score), factors, winProbability };
}

/* ------------------------------------------------------------------ */
/* Integration hub: signing, formatting, retry policy                  */
/* ------------------------------------------------------------------ */

export function signWebhookPayload(secret: string, rawBody: string): string {
  return createHmac("sha256", secret).update(rawBody).digest("hex");
}

export function verifyWebhookSignature(
  secret: string,
  rawBody: string,
  signatureHex: string,
): boolean {
  const expected = signWebhookPayload(secret, rawBody);
  const given = Buffer.from(signatureHex);
  const want = Buffer.from(expected);
  if (given.length !== want.length) return false;
  return timingSafeEqual(given, want);
}

export function retryDelayMs(attempt: number, baseMs = 250): number {
  return Math.min(baseMs * 2 ** Math.max(0, attempt - 1), 30_000);
}

export function isDeadLetter(attempts: number, maxAttempts: number): boolean {
  return attempts >= maxAttempts;
}

export function slackMessageForEvent(
  eventType: string,
  payload: Record<string, unknown>,
): string {
  const str = (v: unknown) => (typeof v === "string" && v ? v : "");
  switch (eventType) {
    case "action.approval_requested":
      return `Approval needed: ${str(payload.actionType) || "action"}${payload.actionId ? ` (${String(payload.actionId)})` : ""}`;
    case "deal.stage_changed":
      return `Deal ${str(payload.dealName) || str(payload.dealId) || "deal"} moved to ${str(payload.stage) || "a new stage"}`;
    case "quote.accepted":
      return `Quote accepted${payload.quoteId ? `: ${String(payload.quoteId)}` : ""}`;
    case "invoice.overdue":
      return `Invoice overdue${payload.invoiceId ? `: ${String(payload.invoiceId)}` : ""}`;
    default: {
      const json = JSON.stringify(payload);
      return `${eventType}: ${json.length > 200 ? json.slice(0, 200) + "…" : json}`;
    }
  }
}

/* ------------------------------------------------------------------ */
/* Conversational actions: Slack signature + command grammar           */
/* ------------------------------------------------------------------ */

export function verifySlackSignature(input: {
  secret: string;
  timestamp: string;
  rawBody: string;
  signature: string;
  nowSeconds?: number;
  toleranceSeconds?: number;
}): boolean {
  const ts = Number(input.timestamp);
  if (!Number.isFinite(ts)) return false;
  const now = input.nowSeconds ?? Math.floor(Date.now() / 1000);
  const tolerance = input.toleranceSeconds ?? 300;
  if (Math.abs(now - ts) > tolerance) return false;
  const expected =
    "v0=" +
    createHmac("sha256", input.secret)
      .update(`v0:${input.timestamp}:${input.rawBody}`)
      .digest("hex");
  const given = Buffer.from(input.signature);
  const want = Buffer.from(expected);
  if (given.length !== want.length) return false;
  return timingSafeEqual(given, want);
}

export type SlackCommand =
  | { command: "summary"; dealRef: string }
  | { command: "followup"; dealRef: string; when: string }
  | { command: "log"; dealRef: string; note: string }
  | { command: "approve"; id: string }
  | { command: "reject"; id: string }
  | { command: "help" }
  | { command: "unknown"; raw: string };

const SLACK_COMMANDS = new Set([
  "summary",
  "followup",
  "log",
  "approve",
  "reject",
  "help",
]);

/**
 * Deterministic command grammar (no free-form destructive actions):
 *   summary <deal> | followup <deal> <when> | log <deal> <note…>
 *   approve <actionId> | reject <actionId> | help
 * A leading slash-command word (e.g. "/crm summary …") is tolerated.
 */
export function parseSlackCommand(text: string): SlackCommand {
  const trimmed = text.trim().replace(/\s+/g, " ");
  if (!trimmed) return { command: "help" };
  const tokens = trimmed.split(" ");
  let rest = tokens;
  if (tokens[0]!.startsWith("/")) {
    rest = tokens.slice(1);
    if (rest.length === 0) return { command: "help" };
  }
  const head = rest[0]!.toLowerCase();
  const args = rest.slice(1);
  if (!SLACK_COMMANDS.has(head)) return { command: "unknown", raw: trimmed };

  switch (head) {
    case "help":
      return { command: "help" };
    case "summary":
      return { command: "summary", dealRef: args.join(" ") };
    case "approve":
      return { command: "approve", id: args[0] ?? "" };
    case "reject":
      return { command: "reject", id: args[0] ?? "" };
    case "log": {
      const dealRef = args[0] ?? "";
      return { command: "log", dealRef, note: args.slice(1).join(" ") };
    }
    case "followup": {
      if (args.length >= 3 && args[args.length - 2] === "next" && args[args.length - 1] === "week") {
        return {
          command: "followup",
          dealRef: args.slice(0, -2).join(" "),
          when: "next week",
        };
      }
      const when = args[args.length - 1] ?? "";
      return { command: "followup", dealRef: args.slice(0, -1).join(" "), when };
    }
    default:
      return { command: "unknown", raw: trimmed };
  }
}

export function normalizeWhen(
  when: string,
  now: Date = new Date(),
): { dateISO: string; label: string } | null {
  const resolved = resolveDateHint(when, now);
  if (!resolved) return null;
  return { dateISO: isoDate(resolved), label: when.trim().toLowerCase() };
}

export const SLACK_HELP_TEXT = [
  "Action CRM commands:",
  "• summary <deal> — deal summary",
  "• followup <deal> <when> — create a follow-up (e.g. tomorrow, 2026-01-15, next week)",
  "• log <deal> <note> — log a note on a deal",
  "• approve <actionId> / reject <actionId> — decide a pending approval (approvers only)",
].join("\n");
