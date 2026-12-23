import { describe, expect, it } from "vitest";
import { computeCredit } from "./attribution.js";
import { PromptRegistry, detectDrift } from "./drift.js";

describe("computeCredit (F11)", () => {
  it("ranks outcomes monotonically", () => {
    expect(computeCredit("won", 1)).toBeGreaterThan(computeCredit("booked", 1));
    expect(computeCredit("booked", 1)).toBeGreaterThan(computeCredit("replied", 1));
    expect(computeCredit("replied", 1)).toBeGreaterThan(computeCredit("no_reply", null));
    expect(computeCredit("won", 1)).toBe(1);
  });

  it("rewards faster outcomes", () => {
    expect(computeCredit("booked", 1)).toBeGreaterThan(computeCredit("booked", 50));
  });
});

describe("detectDrift", () => {
  it("fires on shifted distributions, not on identical ones", () => {
    const reference = [0.1, 0.12, 0.11, 0.13, 0.1, 0.12];
    const same = [...reference];
    const shifted = reference.map((v) => v + 0.5);
    expect(detectDrift(reference, same).drift).toBe(false);
    const report = detectDrift(reference, shifted);
    expect(report.drift).toBe(true);
    expect(report.ksStatistic).toBeGreaterThan(0.3);
  });
});

describe("PromptRegistry", () => {
  it("resolves latest and pinned versions", () => {
    const registry = new PromptRegistry();
    registry.register("extract", "v1", "template one");
    registry.register("extract", "v2", "template two");
    expect(registry.get("extract")?.version).toBe("v2");
    expect(registry.get("extract", "v1")?.template).toBe("template one");
    expect(registry.listVersions("extract")).toEqual(["v1", "v2"]);
    expect(registry.get("missing")).toBeNull();
  });
});
