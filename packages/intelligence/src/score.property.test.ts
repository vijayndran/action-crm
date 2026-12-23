import { describe, expect, it } from "vitest";
import { scoreDeal, type DealFeatures } from "./score.js";

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rnd = mulberry32(17);
const stages = ["discovery", "evaluation", "proposal", "negotiation", "closed", "unknown"];
function randomFeatures(): DealFeatures {
  return {
    stage: stages[Math.floor(rnd() * stages.length)] ?? "discovery",
    amountUsd: rnd() > 0.2 ? Math.floor(rnd() * 500_000) : null,
    daysSinceActivity: Math.floor(rnd() * 90),
    activitiesLast14d: Math.floor(rnd() * 20),
    hasChampion: rnd() > 0.5,
    competitorMentioned: rnd() > 0.5,
    replies: Math.floor(rnd() * 5),
  };
}

describe("scoreDeal properties", () => {
  it("property: all scores stay within [0, 1]", () => {
    for (let round = 0; round < 200; round++) {
      const score = scoreDeal(randomFeatures());
      expect(score.winProbability).toBeGreaterThanOrEqual(0);
      expect(score.winProbability).toBeLessThanOrEqual(1);
      expect(score.risk).toBeGreaterThanOrEqual(0);
      expect(score.risk).toBeLessThanOrEqual(1);
      expect(score.engagementDecay).toBeGreaterThanOrEqual(0);
      expect(score.engagementDecay).toBeLessThanOrEqual(1);
      expect(score.confidence).toBeGreaterThanOrEqual(0.5);
      expect(score.confidence).toBeLessThanOrEqual(0.95);
    }
  });

  it("property: staleness never increases win probability", () => {
    for (let round = 0; round < 60; round++) {
      const base = randomFeatures();
      const fresher = scoreDeal({ ...base, daysSinceActivity: 1 });
      const staler = scoreDeal({ ...base, daysSinceActivity: 60 });
      expect(staler.winProbability).toBeLessThanOrEqual(fresher.winProbability);
    }
  });

  it("property: more recent activity never decreases win probability", () => {
    for (let round = 0; round < 60; round++) {
      const base = randomFeatures();
      const quiet = scoreDeal({ ...base, activitiesLast14d: 0 });
      const busy = scoreDeal({ ...base, activitiesLast14d: 10 });
      expect(busy.winProbability).toBeGreaterThanOrEqual(quiet.winProbability);
    }
  });

  it("property: a mentioned competitor never increases win probability", () => {
    for (let round = 0; round < 60; round++) {
      const base = randomFeatures();
      const without = scoreDeal({ ...base, competitorMentioned: false });
      const withCompetitor = scoreDeal({ ...base, competitorMentioned: true });
      expect(withCompetitor.winProbability).toBeLessThanOrEqual(without.winProbability);
    }
  });

  it("property: scoring is deterministic", () => {
    for (let round = 0; round < 40; round++) {
      const features = randomFeatures();
      expect(scoreDeal(features)).toEqual(scoreDeal(features));
    }
  });
});
