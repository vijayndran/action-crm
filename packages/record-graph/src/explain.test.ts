import type { FieldRecord } from "@engine/db";
import { describe, expect, it } from "vitest";
import { toFieldProvenance } from "./explain.js";

function makeField(
  id: string,
  supersedes: string | null,
  overrides: Partial<FieldRecord> = {},
): FieldRecord {
  return {
    id,
    tenantId: "t1",
    entityId: "e1",
    field: "email",
    value: "jane@acme.com",
    sourceId: "event:ev1",
    confidence: 1,
    model: "capture/normalizer",
    promptVersion: "v1",
    observedAt: "2026-01-05T09:00:00.000Z",
    supersedes,
    createdAt: "2026-01-05T09:00:00.000Z",
    ...overrides,
  };
}

describe("toFieldProvenance", () => {
  it("exposes source + confidence + lineage for the current field", () => {
    const history = [
      makeField("a", null, { value: "old@acme.com" }),
      makeField("b", "a"),
    ];
    const current = history[1] as FieldRecord;
    const view = toFieldProvenance(current, history);
    expect(view.sourceId).toBe("event:ev1");
    expect(view.confidence).toBe(1);
    expect(view.model).toBe("capture/normalizer");
    expect(view.lineage).toEqual(["a", "b"]);
    expect(view.supersedes).toBe("a");
    expect(view.fieldRecordId).toBe("b");
  });
});
