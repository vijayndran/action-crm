import { describe, expect, it } from "vitest";
import {
  FORECAST_CATEGORIES,
  categorizeDeal,
  parseForecastCategory,
  summarizeByCategory,
  type CategorizableDeal,
} from "./forecastCategories.js";

function deal(stage: string, daysSinceReply = 0, amountUsd: number | null = 1000): CategorizableDeal {
  return { stage, amountUsd, daysSinceReply };
}

describe("categorizeDeal stage matrix", () => {
  it("maps early and unknown stages to pipeline", () => {
    expect(categorizeDeal(deal("discovery"))).toBe("pipeline");
    expect(categorizeDeal(deal("qualification"))).toBe("pipeline");
    expect(categorizeDeal(deal("evaluation"))).toBe("pipeline");
    expect(categorizeDeal(deal(""))).toBe("pipeline");
    expect(categorizeDeal(deal("unknown-stage"))).toBe("pipeline");
  });

  it("maps proposal to best_case regardless of recency", () => {
    expect(categorizeDeal(deal("proposal", 0))).toBe("best_case");
    expect(categorizeDeal(deal("proposal", 14))).toBe("best_case");
    expect(categorizeDeal(deal("proposal", 90))).toBe("best_case");
  });

  it("maps closed variants to closed", () => {
    expect(categorizeDeal(deal("closed"))).toBe("closed");
    expect(categorizeDeal(deal("won"))).toBe("closed");
    expect(categorizeDeal(deal("closed_won"))).toBe("closed");
  });

  it("maps lost variants to omitted", () => {
    expect(categorizeDeal(deal("lost"))).toBe("omitted");
    expect(categorizeDeal(deal("closed_lost"))).toBe("omitted");
  });

  it("is case-insensitive and trims stage whitespace", () => {
    expect(categorizeDeal(deal("  Discovery  "))).toBe("pipeline");
    expect(categorizeDeal(deal("PROPOSAL"))).toBe("best_case");
    expect(categorizeDeal(deal("Negotiation", 1))).toBe("commit");
    expect(categorizeDeal(deal(" Closed "))).toBe("closed");
    expect(categorizeDeal(deal("WON"))).toBe("closed");
    expect(categorizeDeal(deal(" Closed_Won ", 999))).toBe("closed");
    expect(categorizeDeal(deal("LOST"))).toBe("omitted");
    expect(categorizeDeal(deal(" Closed_Lost "))).toBe("omitted");
  });

  it("does not let amount affect categorization", () => {
    for (const amountUsd of [null, 0, 1, 1000, 1_000_000] as const) {
      expect(categorizeDeal(deal("proposal", 3, amountUsd))).toBe("best_case");
      expect(categorizeDeal(deal("negotiation", 3, amountUsd))).toBe("commit");
      expect(categorizeDeal(deal("discovery", 3, amountUsd))).toBe("pipeline");
      expect(categorizeDeal(deal("closed", 3, amountUsd))).toBe("closed");
    }
  });
});

describe("categorizeDeal commit boundary", () => {
  it("treats negotiation at 14 days as commit and 15 days as best_case by default", () => {
    expect(categorizeDeal(deal("negotiation", 14))).toBe("commit");
    expect(categorizeDeal(deal("negotiation", 15))).toBe("best_case");
    expect(categorizeDeal(deal("negotiation", 0))).toBe("commit");
  });

  it("honors a custom commitMaxDaysSinceReply", () => {
    const opts = { commitMaxDaysSinceReply: 7 };
    expect(categorizeDeal(deal("negotiation", 7), opts)).toBe("commit");
    expect(categorizeDeal(deal("negotiation", 8), opts)).toBe("best_case");

    const wider = { commitMaxDaysSinceReply: 30 };
    expect(categorizeDeal(deal("negotiation", 20), wider)).toBe("commit");
    expect(categorizeDeal(deal("negotiation", 31), wider)).toBe("best_case");
  });

  it("applies the default when opts is empty, and never promotes proposal to commit", () => {
    expect(categorizeDeal(deal("negotiation", 14), {})).toBe("commit");
    expect(categorizeDeal(deal("negotiation", 15), {})).toBe("best_case");
    expect(categorizeDeal(deal("proposal", 0), { commitMaxDaysSinceReply: 999 })).toBe("best_case");
  });
});

describe("parseForecastCategory", () => {
  it("accepts the exact category values, case-insensitively and trimmed", () => {
    expect(parseForecastCategory("pipeline")).toBe("pipeline");
    expect(parseForecastCategory("best_case")).toBe("best_case");
    expect(parseForecastCategory("commit")).toBe("commit");
    expect(parseForecastCategory("closed")).toBe("closed");
    expect(parseForecastCategory("omitted")).toBe("omitted");
    expect(parseForecastCategory("  Pipeline ")).toBe("pipeline");
    expect(parseForecastCategory("BEST_CASE")).toBe("best_case");
    expect(parseForecastCategory(" Commit")).toBe("commit");
    expect(parseForecastCategory("CLOSED")).toBe("closed");
    expect(parseForecastCategory("Omitted ")).toBe("omitted");
  });

  it("accepts the documented aliases", () => {
    expect(parseForecastCategory("best case")).toBe("best_case");
    expect(parseForecastCategory("bestcase")).toBe("best_case");
    expect(parseForecastCategory("best")).toBe("best_case");
    expect(parseForecastCategory(" Best Case ")).toBe("best_case");
    expect(parseForecastCategory("BESTCASE")).toBe("best_case");
    expect(parseForecastCategory("committed")).toBe("commit");
    expect(parseForecastCategory(" Committed ")).toBe("commit");
    expect(parseForecastCategory("closed won")).toBe("closed");
    expect(parseForecastCategory("won")).toBe("closed");
    expect(parseForecastCategory(" Won ")).toBe("closed");
    expect(parseForecastCategory("closed lost")).toBe("omitted");
    expect(parseForecastCategory(" CLOSED LOST ")).toBe("omitted");
  });

  it("returns null for invalid and non-string inputs", () => {
    expect(parseForecastCategory(null)).toBeNull();
    expect(parseForecastCategory(undefined)).toBeNull();
    expect(parseForecastCategory(42)).toBeNull();
    expect(parseForecastCategory(true)).toBeNull();
    expect(parseForecastCategory({})).toBeNull();
    expect(parseForecastCategory([])).toBeNull();
    expect(parseForecastCategory("")).toBeNull();
    expect(parseForecastCategory("   ")).toBeNull();
    expect(parseForecastCategory("banana")).toBeNull();
    expect(parseForecastCategory("forecast")).toBeNull();
    expect(parseForecastCategory("closed-won")).toBeNull();
  });
});

describe("summarizeByCategory", () => {
  it("returns all five categories with zero counts and totals on empty input", () => {
    const summary = summarizeByCategory([]);
    expect(Object.keys(summary)).toEqual([...FORECAST_CATEGORIES]);
    expect(summary).toEqual({
      pipeline: { count: 0, totalUsd: 0 },
      best_case: { count: 0, totalUsd: 0 },
      commit: { count: 0, totalUsd: 0 },
      closed: { count: 0, totalUsd: 0 },
      omitted: { count: 0, totalUsd: 0 },
    });
  });

  it("categorizes deals when no category override is provided", () => {
    const summary = summarizeByCategory([
      deal("discovery", 2, 100),
      deal("evaluation", 2, 50),
      deal("proposal", 2, 200),
      deal("negotiation", 2, 300),
      deal("closed", 2, 400),
      deal("lost", 2, 500),
    ]);
    expect(summary.pipeline).toEqual({ count: 2, totalUsd: 150 });
    expect(summary.best_case).toEqual({ count: 1, totalUsd: 200 });
    expect(summary.commit).toEqual({ count: 1, totalUsd: 300 });
    expect(summary.closed).toEqual({ count: 1, totalUsd: 400 });
    expect(summary.omitted).toEqual({ count: 1, totalUsd: 500 });
  });

  it("uses a non-null category override over the derived category", () => {
    const summary = summarizeByCategory([
      { ...deal("discovery", 2, 100), category: "commit" },
      { ...deal("closed", 2, 200), category: "omitted" },
      { ...deal("negotiation", 2, 300), category: "pipeline" },
    ]);
    expect(summary.commit).toEqual({ count: 1, totalUsd: 100 });
    expect(summary.omitted).toEqual({ count: 1, totalUsd: 200 });
    expect(summary.pipeline).toEqual({ count: 1, totalUsd: 300 });
    expect(summary.closed).toEqual({ count: 0, totalUsd: 0 });
    expect(summary.best_case).toEqual({ count: 0, totalUsd: 0 });
  });

  it("falls back to categorizeDeal when the override is null or absent", () => {
    const summary = summarizeByCategory([
      { ...deal("proposal", 2, 100), category: null },
      deal("negotiation", 2, 200),
    ]);
    expect(summary.best_case).toEqual({ count: 1, totalUsd: 100 });
    expect(summary.commit).toEqual({ count: 1, totalUsd: 200 });
  });

  it("counts null amounts without adding to totals, and rounds totals to 2dp", () => {
    const summary = summarizeByCategory([
      deal("discovery", 2, null),
      deal("discovery", 2, 10.1),
      deal("discovery", 2, 20.2),
      deal("proposal", 2, null),
      deal("closed", 2, 33.333),
      deal("closed", 2, 66.666),
    ]);
    expect(summary.pipeline).toEqual({ count: 3, totalUsd: 30.3 });
    expect(summary.best_case).toEqual({ count: 1, totalUsd: 0 });
    expect(summary.closed).toEqual({ count: 2, totalUsd: 100 });
  });
});
