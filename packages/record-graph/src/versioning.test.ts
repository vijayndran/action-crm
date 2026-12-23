import type { FieldRecord } from "@engine/db";
import { describe, expect, it } from "vitest";
import { validateLineage, currentFromHistory } from "./versioning.js";

function makeField(id: string, supersedes: string | null): FieldRecord {
  return {
    id,
    tenantId: "t1",
    entityId: "e1",
    field: "stage",
    value: id,
    sourceId: "src",
    confidence: 0.9,
    model: "m",
    promptVersion: "v1",
    observedAt: "2026-01-01T00:00:00.000Z",
    supersedes,
    createdAt: "2026-01-01T00:00:00.000Z",
  };
}

describe("validateLineage", () => {
  it("accepts a clean chain and returns the current row", () => {
    const history = [makeField("a", null), makeField("b", "a"), makeField("c", "b")];
    expect(validateLineage(history).valid).toBe(true);
    expect(currentFromHistory(history)?.id).toBe("c");
  });

  it("rejects a gap in the chain", () => {
    const history = [makeField("a", null), makeField("c", "a")];
    // remove middle expectation: c supersedes a but we claim history is [a,c] is fine;
    // a true gap: row supersedes an id not present as predecessor
    const gapped = [makeField("a", null), makeField("c", "missing")];
    expect(validateLineage(gapped).valid).toBe(false);
    expect(validateLineage(history).valid).toBe(true);
  });

  it("rejects branches and non-null roots", () => {
    const branched = [makeField("a", null), makeField("b", "a"), makeField("c", "a")];
    expect(validateLineage(branched).valid).toBe(false);
    expect(validateLineage([makeField("a", "x")]).valid).toBe(false);
    expect(validateLineage([]).valid).toBe(false);
  });
});
