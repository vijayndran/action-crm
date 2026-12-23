import { describe, expect, it } from "vitest";
import { generateCandidates, RENEWAL_WATCH_DAYS } from "./rank.js";
import type { DealContext } from "./rank.js";

const base: DealContext = {
  stage: "proposal",
  amountUsd: 50_000,
  daysSinceReply: 1,
  competitorMentioned: false,
  hasChampion: true,
  quoteSent: true,
};

describe("renewal & churn-save candidates", () => {
  it("property: renewal_quote fires exactly within the 60-day window", () => {
    for (let days = 0; days <= 365; days += 5) {
      const types = generateCandidates({ ...base, renewalDaysUntil: days }).map((c) => c.type);
      if (days <= RENEWAL_WATCH_DAYS) expect(types, "day " + days).toContain("renewal_quote");
      else expect(types, "day " + days).not.toContain("renewal_quote");
    }
  });

  it("property: churn_save fires only for high churn risk", () => {
    for (const risk of ["low", "medium", "high", null, undefined]) {
      const types = generateCandidates({ ...base, churnRisk: risk }).map((c) => c.type);
      if (risk === "high") expect(types).toContain("churn_save");
      else expect(types).not.toContain("churn_save");
    }
  });

  it("property: closed deals never get renewal or churn-save nudges", () => {
    const types = generateCandidates({
      ...base,
      stage: "closed",
      renewalDaysUntil: 10,
      churnRisk: "high",
    }).map((c) => c.type);
    expect(types).not.toContain("renewal_quote");
    expect(types).not.toContain("churn_save");
  });

  it("past renewal dates do not fire", () => {
    const types = generateCandidates({ ...base, renewalDaysUntil: -5 }).map((c) => c.type);
    expect(types).not.toContain("renewal_quote");
  });
});
