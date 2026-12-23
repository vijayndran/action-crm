export interface DealFeatures {
  stage: string;
  amountUsd?: number | null;
  daysSinceActivity: number;
  activitiesLast14d: number;
  hasChampion?: boolean;
  competitorMentioned?: boolean;
  replies?: number;
}

export interface DealScore {
  winProbability: number;
  risk: number;
  engagementDecay: number;
  confidence: number;
}

const STAGE_LOGIT: Record<string, number> = {
  discovery: -1.6,
  evaluation: -0.9,
  proposal: -0.2,
  negotiation: 0.7,
  closed: 2.2,
};

function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

function round4(v: number): number {
  return Math.round(v * 10000) / 10000;
}

/**
 * V1 prior scoring model (hand-weighted logistic; replaced by a trained
 * model once learning-phase data exists). Transparent and deterministic.
 */
export function scoreDeal(f: DealFeatures): DealScore {
  let logit = 0.1 + (STAGE_LOGIT[f.stage] ?? -1.6);
  logit += f.hasChampion ? 0.8 : -0.3;
  logit -= f.competitorMentioned ? 0.7 : 0;
  if (f.amountUsd != null) {
    logit += clamp(Math.log10(f.amountUsd + 1) - 3, -0.5, 2) * 0.25;
  }
  logit += clamp((f.activitiesLast14d - 2) * 0.25, -1, 1.5);
  logit -= clamp(f.daysSinceActivity * 0.06, 0, 1.8);
  logit += clamp((f.replies ?? 0) * 0.2, 0, 0.8);

  const p = 1 / (1 + Math.exp(-logit));
  const risk = clamp(
    1 -
      p +
      (f.competitorMentioned ? 0.15 : 0) +
      (f.daysSinceActivity > 14 ? 0.2 : 0),
    0,
    1,
  );
  const engagementDecay = clamp(
    f.daysSinceActivity / 30 + (f.activitiesLast14d === 0 ? 0.3 : 0),
    0,
    1,
  );
  const confidence = 0.55 + 0.4 * Math.abs(p - 0.5) * 2;
  return {
    winProbability: round4(p),
    risk: round4(risk),
    engagementDecay: round4(engagementDecay),
    confidence: round4(clamp(confidence, 0.5, 0.95)),
  };
}
