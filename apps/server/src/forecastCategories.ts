/**
 * Pure forecast categorization for deals.
 *
 * Stage vocabulary matches the scoring layer (`scoreDeal` in
 * `@engine/intelligence`, surfaced via `einstein.ts`): discovery,
 * qualification, evaluation, proposal, negotiation, closed, plus the
 * won/lost variants (`won`, `closed_won`, `lost`, `closed_lost`).
 * No DB imports — callers pass plain deal-shaped objects.
 */

export const FORECAST_CATEGORIES = ["pipeline", "best_case", "commit", "closed", "omitted"] as const;

export type ForecastCategory = (typeof FORECAST_CATEGORIES)[number];

export interface CategorizableDeal {
  stage: string;
  amountUsd: number | null;
  daysSinceReply: number;
}

/**
 * Categorize a deal by stage (lowercased/trimmed) and recency.
 *
 * Note: amount (amountUsd) does not affect categorization — only stage
 * and daysSinceReply do. Amount is carried on the deal solely so
 * {@link summarizeByCategory} can total it per category.
 */
export function categorizeDeal(
  deal: CategorizableDeal,
  opts?: { commitMaxDaysSinceReply?: number },
): ForecastCategory {
  const stage = deal.stage.toLowerCase().trim();
  const commitMaxDaysSinceReply = opts?.commitMaxDaysSinceReply ?? 14;

  if (stage === "closed" || stage === "won" || stage === "closed_won") {
    return "closed";
  }
  if (stage === "lost" || stage === "closed_lost") {
    return "omitted";
  }
  if (stage === "negotiation" && deal.daysSinceReply <= commitMaxDaysSinceReply) {
    return "commit";
  }
  if (stage === "proposal" || stage === "negotiation") {
    return "best_case";
  }
  return "pipeline";
}

/**
 * Parse an unknown value into a forecast category.
 * Case-insensitive and trimmed. Accepts the exact category values plus
 * aliases; returns null for anything else (including non-strings).
 */
export function parseForecastCategory(v: unknown): ForecastCategory | null {
  if (typeof v !== "string") {
    return null;
  }
  const normalized = v.trim().toLowerCase();
  switch (normalized) {
    case "pipeline":
      return "pipeline";
    case "best_case":
    case "best case":
    case "bestcase":
    case "best":
      return "best_case";
    case "commit":
    case "committed":
      return "commit";
    case "closed":
    case "closed won":
    case "won":
      return "closed";
    case "omitted":
    case "closed lost":
      return "omitted";
    default:
      return null;
  }
}

/**
 * Totals per forecast category. A non-null `category` override on a deal
 * wins; otherwise the category is derived via {@link categorizeDeal}.
 * All five categories are always present; `totalUsd` sums
 * `amountUsd ?? 0` and is rounded to 2 decimal places.
 */
export function summarizeByCategory(
  deals: Array<CategorizableDeal & { category?: ForecastCategory | null }>,
): Record<ForecastCategory, { count: number; totalUsd: number }> {
  const summary: Record<ForecastCategory, { count: number; totalUsd: number }> = {
    pipeline: { count: 0, totalUsd: 0 },
    best_case: { count: 0, totalUsd: 0 },
    commit: { count: 0, totalUsd: 0 },
    closed: { count: 0, totalUsd: 0 },
    omitted: { count: 0, totalUsd: 0 },
  };

  for (const deal of deals) {
    const category = deal.category ?? categorizeDeal(deal);
    summary[category].count += 1;
    summary[category].totalUsd += deal.amountUsd ?? 0;
  }

  for (const category of FORECAST_CATEGORIES) {
    summary[category].totalUsd = Math.round(summary[category].totalUsd * 100) / 100;
  }

  return summary;
}
