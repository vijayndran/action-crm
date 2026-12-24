import { describe, expect, it } from "vitest";
import {
  matchesSegment,
  nextDueAt,
  parseCadenceSteps,
  parseSegmentConditions,
} from "./cadences.js";

describe("segment conditions", () => {
  const fields = new Map<string, unknown>([
    ["industry", "Fintech"],
    ["companySize", 250],
    ["region", "North"],
  ]);

  it("matches AND semantics case-insensitively", () => {
    expect(
      matchesSegment(fields, [
        { field: "region", op: "equals", value: "north" },
        { field: "companySize", op: "gte", value: "100" },
      ]),
    ).toBe(true);
    expect(
      matchesSegment(fields, [
        { field: "region", op: "equals", value: "north" },
        { field: "companySize", op: "gte", value: "500" },
      ]),
    ).toBe(false);
    expect(matchesSegment(fields, [{ field: "industry", op: "contains", value: "TECH" }])).toBe(true);
    expect(matchesSegment(fields, [{ field: "companySize", op: "lte", value: "250" }])).toBe(true);
    expect(matchesSegment(fields, [{ field: "companySize", op: "lte", value: "249" }])).toBe(false);
  });

  it("never matches on a missing field", () => {
    expect(matchesSegment(fields, [{ field: "missing", op: "equals", value: "x" }])).toBe(false);
    expect(matchesSegment(fields, [{ field: "missing", op: "gte", value: "0" }])).toBe(false);
    expect(
      matchesSegment(new Map<string, unknown>([["region", ""]]), [
        { field: "region", op: "equals", value: "" },
      ]),
    ).toBe(false);
    expect(
      matchesSegment(new Map<string, unknown>([["region", null]]), [
        { field: "region", op: "equals", value: "null" },
      ]),
    ).toBe(false);
  });

  it("validates condition shapes", () => {
    expect(parseSegmentConditions([{ field: "region", op: "equals", value: "North" }])).toEqual([
      { field: "region", op: "equals", value: "North" },
    ]);
    expect(parseSegmentConditions([])).toBeNull();
    expect(parseSegmentConditions("nope")).toBeNull();
    expect(parseSegmentConditions(null)).toBeNull();
    expect(parseSegmentConditions([{ field: "region", op: "like", value: "N" }])).toBeNull();
    expect(parseSegmentConditions([{ field: "", op: "equals", value: "N" }])).toBeNull();
    expect(parseSegmentConditions([{ field: "region", op: "equals", value: 42 }])).toBeNull();
    expect(parseSegmentConditions([{ op: "equals", value: "N" }])).toBeNull();
  });
});

describe("cadence steps", () => {
  it("parses valid steps", () => {
    expect(
      parseCadenceSteps([
        { delayDays: 0, channel: "email", subject: "Hi", body: "Hello" },
        { delayDays: 3, channel: "call" },
        { delayDays: 7, channel: "task", actionType: "follow_up" },
      ]),
    ).toEqual([
      { delayDays: 0, channel: "email", subject: "Hi", body: "Hello" },
      { delayDays: 3, channel: "call" },
      { delayDays: 7, channel: "task", actionType: "follow_up" },
    ]);
  });

  it("rejects invalid steps", () => {
    expect(parseCadenceSteps([])).toBeNull();
    expect(parseCadenceSteps("nope")).toBeNull();
    expect(parseCadenceSteps(null)).toBeNull();
    expect(parseCadenceSteps([{ delayDays: -1, channel: "email" }])).toBeNull();
    expect(parseCadenceSteps([{ delayDays: 1.5, channel: "email" }])).toBeNull();
    expect(parseCadenceSteps([{ delayDays: "3", channel: "email" }])).toBeNull();
    expect(parseCadenceSteps([{ channel: "email" }])).toBeNull();
    expect(parseCadenceSteps([{ delayDays: 1, channel: "sms" }])).toBeNull();
    expect(parseCadenceSteps([{ delayDays: 1 }])).toBeNull();
    expect(parseCadenceSteps([{ delayDays: 1, channel: "email", subject: 42 }])).toBeNull();
  });
});

describe("nextDueAt", () => {
  it("adds delayDays without mutating the input", () => {
    const from = new Date("2026-05-17T12:00:00Z");
    expect(nextDueAt(from, 0).toISOString()).toBe("2026-05-17T12:00:00.000Z");
    expect(nextDueAt(from, 3).toISOString()).toBe("2026-05-20T12:00:00.000Z");
    expect(nextDueAt(from, 30).toISOString()).toBe("2026-06-16T12:00:00.000Z");
    expect(nextDueAt(new Date("2026-12-31T00:00:00Z"), 1).toISOString()).toBe(
      "2027-01-01T00:00:00.000Z",
    );
    expect(from.toISOString()).toBe("2026-05-17T12:00:00.000Z");
    expect(nextDueAt(from, 1)).not.toBe(from);
  });
});
