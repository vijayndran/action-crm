import { describe, expect, it } from "vitest";
import { parseMentionTokens, resolveMentionToken } from "./chatter.js";
import { caseConditionMatches, slaBreach, slaDueTimes } from "./omnichannel.js";
import { matchesCriteria, parseTerritoryCriteria } from "./territory.js";

describe("territory criteria", () => {
  const fields = new Map<string, unknown>([
    ["region", "North"],
    ["companySize", 250],
    ["industry", "Fintech"],
  ]);

  it("matches AND semantics case-insensitively", () => {
    expect(
      matchesCriteria(fields, [
        { field: "region", op: "equals", value: "north" },
        { field: "companySize", op: "gte", value: "100" },
      ]),
    ).toBe(true);
    expect(
      matchesCriteria(fields, [
        { field: "region", op: "equals", value: "north" },
        { field: "companySize", op: "gte", value: "500" },
      ]),
    ).toBe(false);
    expect(matchesCriteria(fields, [{ field: "industry", op: "contains", value: "tech" }])).toBe(true);
    expect(matchesCriteria(fields, [{ field: "missing", op: "equals", value: "x" }])).toBe(false);
  });

  it("validates criteria shapes", () => {
    expect(parseTerritoryCriteria([{ field: "region", op: "equals", value: "North" }])).toHaveLength(1);
    expect(parseTerritoryCriteria([])).toBeNull();
    expect(parseTerritoryCriteria([{ field: "region", op: "like", value: "N" }])).toBeNull();
    expect(parseTerritoryCriteria("nope")).toBeNull();
  });
});

describe("chatter mentions", () => {
  it("extracts emails and bare handles, deduped and lowercased", () => {
    const tokens = parseMentionTokens("hi @Jane.Doe@Example.com and @jane.doe, cc @bob!");
    expect(tokens).toEqual(["jane.doe@example.com", "jane.doe", "bob"]);
  });

  it("resolves tokens by exact email then local part", () => {
    const users = [
      { id: "u1", email: "jane.doe@example.com" },
      { id: "u2", email: "bob@example.com" },
    ];
    expect(resolveMentionToken("jane.doe@example.com", users)).toBe("u1");
    expect(resolveMentionToken("bob", users)).toBe("u2");
    expect(resolveMentionToken("nobody", users)).toBeNull();
  });
});

describe("omnichannel routing + SLA", () => {
  it("matches case conditions", () => {
    const fields = new Map<string, unknown>([
      ["priority", "urgent"],
      ["accountId", "acc-1"],
    ]);
    expect(caseConditionMatches(fields, { field: "priority", op: "equals", value: "URGENT" })).toBe(true);
    expect(caseConditionMatches(fields, { field: "priority", op: "equals", value: "low" })).toBe(false);
  });

  it("computes due times and breach flags", () => {
    const created = new Date("2026-05-17T12:00:00Z");
    const due = slaDueTimes(created, 4, 24);
    expect(due.firstResponseDue.toISOString()).toBe("2026-05-17T16:00:00.000Z");
    expect(due.resolutionDue.toISOString()).toBe("2026-05-18T12:00:00.000Z");

    const sla = {
      firstResponseDue: due.firstResponseDue.toISOString(),
      resolutionDue: due.resolutionDue.toISOString(),
      firstRespondedAt: null as string | null,
      resolvedAt: null as string | null,
    };
    expect(slaBreach(sla, new Date("2026-05-17T13:00:00Z")).breached).toBe(false);
    expect(slaBreach(sla, new Date("2026-05-17T17:00:00Z")).firstResponseBreached).toBe(true);
    sla.firstRespondedAt = "2026-05-17T15:00:00.000Z";
    const atResolve = slaBreach(sla, new Date("2026-05-18T13:00:00Z"));
    expect(atResolve.firstResponseBreached).toBe(false);
    expect(atResolve.resolutionBreached).toBe(true);
    sla.resolvedAt = "2026-05-18T11:00:00.000Z";
    expect(slaBreach(sla, new Date("2026-05-19T00:00:00Z")).breached).toBe(false);
  });
});
