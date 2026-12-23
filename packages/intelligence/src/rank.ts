export type ActionType =
  | "follow_up"
  | "send_proposal"
  | "multi_thread"
  | "book_meeting"
  | "share_pricing"
  | "escalate_risk"
  | "renewal_quote"
  | "churn_save";

export interface DealContext {
  stage: string;
  amountUsd?: number | null;
  daysSinceReply: number;
  competitorMentioned: boolean;
  hasChampion: boolean;
  quoteSent: boolean;
  renewalDaysUntil?: number | null;
  churnRisk?: string | null;
  renewalWatchDays?: number | null;
  churnSaveEnabled?: boolean | null;
}

export interface CandidateAction {
  type: ActionType;
  reason: string;
}

export interface RankedAction extends CandidateAction {
  score: number;
}

/** Rule-based candidate generation (F6). */
export function generateCandidates(ctx: DealContext): CandidateAction[] {
  const out: CandidateAction[] = [];
  if (ctx.stage !== "closed" && ctx.daysSinceReply >= 3) {
    out.push({
      type: "follow_up",
      reason: `No reply in ${ctx.daysSinceReply} days`,
    });
  }
  if (ctx.competitorMentioned && !ctx.hasChampion) {
    out.push({
      type: "multi_thread",
      reason: "Competitor mentioned and no champion identified",
    });
  }
  if (
    (ctx.stage === "evaluation" || ctx.stage === "proposal") &&
    !ctx.quoteSent
  ) {
    out.push({
      type: "send_proposal",
      reason: "In evaluation/proposal with no quote sent",
    });
  }
  if (
    (ctx.stage === "discovery" || ctx.stage === "evaluation") &&
    !ctx.hasChampion
  ) {
    out.push({
      type: "book_meeting",
      reason: "No champion identified yet",
    });
  }
  if (ctx.stage === "proposal" && ctx.quoteSent && ctx.daysSinceReply >= 3) {
    out.push({
      type: "share_pricing",
      reason: "Proposal sent with no response",
    });
  }
  if (
    typeof ctx.renewalDaysUntil === "number" &&
    ctx.renewalDaysUntil >= 0 &&
    ctx.renewalDaysUntil <= (ctx.renewalWatchDays ?? RENEWAL_WATCH_DAYS) &&
    ctx.stage !== "closed"
  ) {
    out.push({
      type: "renewal_quote",
      reason: `Renewal due in ${ctx.renewalDaysUntil} days`,
    });
  }
  if (ctx.churnRisk === "high" && ctx.stage !== "closed" && ctx.churnSaveEnabled !== false) {
    out.push({
      type: "churn_save",
      reason: "High churn risk flagged on this account",
    });
  }
  if (ctx.daysSinceReply >= 14 && ctx.stage !== "closed") {
    out.push({
      type: "escalate_risk",
      reason: `${ctx.daysSinceReply} days since reply`,
    });
  }
  return out;
}

const BASE_SCORE: Record<ActionType, number> = {
  follow_up: 0.55,
  send_proposal: 0.7,
  multi_thread: 0.65,
  book_meeting: 0.5,
  share_pricing: 0.6,
  escalate_risk: 0.45,
  renewal_quote: 0.75,
  churn_save: 0.8,
};

/** How much deal amount amplifies each action type (0..1 sensitivity). */
const AMOUNT_SENSITIVITY: Record<ActionType, number> = {
  follow_up: 0.3,
  send_proposal: 0.8,
  multi_thread: 1.0,
  book_meeting: 0.5,
  share_pricing: 0.5,
  escalate_risk: 0.5,
  renewal_quote: 0.9,
  churn_save: 0.7,
};

function amountBoost(amountUsd?: number | null): number {
  if (amountUsd == null || amountUsd <= 0) return 0;
  return Math.min(Math.max(Math.log10(amountUsd) - 4, 0), 1.5) * 0.25;
}

/** Weighted ranking (F7): base x amount sensitivity x staleness. */
export const RENEWAL_WATCH_DAYS = 60;

export function rankActions(ctx: DealContext): RankedAction[] {
  const boost = amountBoost(ctx.amountUsd);
  const staleness =
    1 + Math.min(ctx.daysSinceReply / 30, 1) * 0.5;
  return generateCandidates(ctx)
    .map((c) => {
      let score = BASE_SCORE[c.type] * (1 + boost * AMOUNT_SENSITIVITY[c.type]);
      if (c.type === "follow_up" || c.type === "escalate_risk") {
        score *= staleness;
      }
      return { ...c, score: Math.round(score * 10000) / 10000 };
    })
    .sort(
      (a, b) => b.score - a.score || a.type.localeCompare(b.type),
    );
}

const STATIC_ORDER: ActionType[] = [
  "follow_up",
  "book_meeting",
  "send_proposal",
  "share_pricing",
  "multi_thread",
  "escalate_risk",
  "renewal_quote",
  "churn_save",
];

/** Static-rules baseline: fixed priority order, no amount/staleness weighting. */
export function staticBaseline(ctx: DealContext): RankedAction[] {
  return generateCandidates(ctx)
    .map((c) => ({
      ...c,
      score: 1 - STATIC_ORDER.indexOf(c.type) * 0.1,
    }))
    .sort((a, b) => b.score - a.score);
}
