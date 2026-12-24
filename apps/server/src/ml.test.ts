import { describe, expect, it } from "vitest";
import {
  DEAL_FEATURE_NAMES,
  LEAD_FEATURE_NAMES,
  predictLogistic,
  trainLogistic,
  type TrainRow,
} from "./ml.js";

describe("logistic regression training", () => {
  it("reaches at least 90% accuracy on a separable synthetic dataset", () => {
    const rows: TrainRow[] = [];
    for (let i = 0; i < 20; i++) {
      rows.push({ x: [0.75 + (i % 5) * 0.04, 0.65 + (i % 3) * 0.1], y: 1 });
      rows.push({ x: [0.05 + (i % 5) * 0.04, 0.1 + (i % 3) * 0.1], y: 0 });
    }
    const model = trainLogistic(rows);
    expect(model.accuracy).toBeGreaterThanOrEqual(0.9);
    expect(model.coefficients).toHaveLength(2);
    expect(model.iterations).toBe(1000);
  });

  it("throws on single-class data", () => {
    expect(() =>
      trainLogistic([
        { x: [0.1], y: 1 },
        { x: [0.2], y: 1 },
      ]),
    ).toThrow("insufficient training data");
    expect(() =>
      trainLogistic([
        { x: [0.1], y: 0 },
        { x: [0.2], y: 0 },
      ]),
    ).toThrow("insufficient training data");
  });

  it("throws on empty or mismatched-feature data", () => {
    expect(() => trainLogistic([])).toThrow("insufficient training data");
    expect(() =>
      trainLogistic([
        { x: [0.1, 0.2], y: 1 },
        { x: [0.3], y: 0 },
      ]),
    ).toThrow("insufficient training data");
  });
});

describe("logistic regression prediction", () => {
  it("returns values in [0, 1] monotonic with a known coefficient", () => {
    const model = { bias: 0, coefficients: [3, 0] };
    const pNeg = predictLogistic(model, [-1, 0]);
    const p0 = predictLogistic(model, [0, 0]);
    const pPos = predictLogistic(model, [1, 0]);
    expect(p0).toBeCloseTo(0.5);
    expect(pNeg).toBeLessThan(p0);
    expect(pPos).toBeGreaterThan(p0);
    for (const p of [pNeg, p0, pPos]) {
      expect(p).toBeGreaterThanOrEqual(0);
      expect(p).toBeLessThanOrEqual(1);
    }
    expect(predictLogistic(model, [1000, 0])).toBe(1);
    expect(predictLogistic(model, [-1000, 0])).toBe(0);
  });

  it("exposes the deal and lead feature names", () => {
    expect(DEAL_FEATURE_NAMES).toEqual([
      "logAmount",
      "hasChampion",
      "competitorMentioned",
      "daysSinceReplyCapped",
      "activitiesCapped",
      "stageOrdinal",
    ]);
    expect(LEAD_FEATURE_NAMES).toEqual([
      "logCompanySize",
      "hasBusinessEmail",
      "sourceIntent",
      "daysSinceReplyCapped",
      "activitiesCapped",
      "hasChampion",
    ]);
  });
});
