import { describe, expect, it } from "vitest";
import {
  findDuplicateClusters,
  normalizeName,
  pairSimilarity,
  type DedupeRecord,
} from "./dedupe.js";

function rec(
  id: string,
  entityType: string,
  name: string | null,
  fields: Record<string, unknown> = {},
): DedupeRecord {
  return { id, entityType, name, fields: new Map(Object.entries(fields)) };
}

describe("normalizeName", () => {
  it("lowercases, strips punctuation, collapses whitespace, and trims", () => {
    expect(normalizeName("  Acme,   Inc.  ")).toBe("acme inc");
    expect(normalizeName("Smith & Sons")).toBe("smith sons");
    expect(normalizeName("JOHN\t  DOE")).toBe("john doe");
    expect(normalizeName("Hello-World!")).toBe("hello world");
  });

  it("returns empty string for empty or punctuation-only input", () => {
    expect(normalizeName("")).toBe("");
    expect(normalizeName("   ")).toBe("");
    expect(normalizeName("!!!")).toBe("");
  });
});

describe("pairSimilarity", () => {
  it("scores a shared email (case/whitespace-insensitive, cross-field) 1.0", () => {
    const a = rec("a", "contact", "Alice One", { email: "  Alice@Example.com " });
    const b = rec("b", "contact", "Different Name", { contactEmail: "alice@example.com" });
    expect(pairSimilarity(a, b)).toBe(1.0);
  });

  it("does not match on empty emails", () => {
    const a = rec("a", "contact", "Alice One", { email: "  " });
    const b = rec("b", "contact", "Bob Two", { email: "" });
    expect(pairSimilarity(a, b)).toBe(0);
  });

  it("scores a shared phone (digits only) 0.95 above the 7-digit floor", () => {
    const a = rec("a", "contact", "Alice One", { phone: "+1 (555) 123-4567" });
    const b = rec("b", "contact", "Bob Two", { mobilePhone: "15551234567" });
    expect(pairSimilarity(a, b)).toBe(0.95);
  });

  it("ignores shared phones shorter than 7 digits", () => {
    const a = rec("a", "contact", "Alice One", { phone: "12345" });
    const b = rec("b", "contact", "Bob Two", { phone: "12345" });
    expect(pairSimilarity(a, b)).toBe(0);
  });

  it("prefers email over phone when both match", () => {
    const a = rec("a", "contact", "Alice", {
      email: "alice@example.com",
      phone: "5551234567",
    });
    const b = rec("b", "contact", "Alice", {
      email: "alice@example.com",
      phone: "5551234567",
    });
    expect(pairSimilarity(a, b)).toBe(1.0);
  });

  it("scores exact normalized names 0.9 and partial token overlap by Jaccard", () => {
    const a = rec("a", "company", "Acme Inc.");
    const b = rec("b", "company", "acme   inc");
    expect(pairSimilarity(a, b)).toBe(0.9);

    const c = rec("c", "company", "Alice Smith");
    const d = rec("d", "company", "Alice Jones");
    // {alice, smith} vs {alice, jones}: 1 / 3
    expect(pairSimilarity(c, d)).toBeCloseTo(1 / 3);
  });

  it("scores null or empty names 0 on the name rule", () => {
    expect(pairSimilarity(rec("a", "lead", null), rec("b", "lead", null))).toBe(0);
    expect(pairSimilarity(rec("a", "lead", ""), rec("b", "lead", ""))).toBe(0);
  });
});

describe("findDuplicateClusters", () => {
  it("clusters a shared email at score 1.0 with reason email", () => {
    const clusters = findDuplicateClusters([
      rec("b", "contact", "Bob Two", { email: "shared@example.com" }),
      rec("a", "contact", "Alice One", { email: "SHARED@example.com" }),
      rec("c", "contact", "Carol Three", { email: "other@example.com" }),
    ]);
    expect(clusters).toEqual([
      { entityIds: ["a", "b"], entityType: "contact", score: 1.0, reason: "email" },
    ]);
  });

  it("clusters a shared phone at score 0.95 with reason phone", () => {
    const clusters = findDuplicateClusters([
      rec("a", "contact", "Alice One", { phone: "(555) 123-4567" }),
      rec("b", "contact", "Bob Two", { phone: "5551234567" }),
    ]);
    expect(clusters).toEqual([
      { entityIds: ["a", "b"], entityType: "contact", score: 0.95, reason: "phone" },
    ]);
  });

  it("clusters exact normalized names at score 0.9 with reason name", () => {
    const clusters = findDuplicateClusters([
      rec("b", "company", "ACME, Inc."),
      rec("a", "company", "Acme Inc"),
    ]);
    expect(clusters).toEqual([
      { entityIds: ["a", "b"], entityType: "company", score: 0.9, reason: "name" },
    ]);
  });

  it("excludes below-threshold pairs and singletons by default", () => {
    const records = [
      rec("a", "contact", "Alice Smith"),
      rec("b", "contact", "Alice Jones"),
      rec("c", "contact", "Unrelated Person"),
    ];
    expect(findDuplicateClusters(records)).toEqual([]);
    // The same pair clusters once the threshold drops to its Jaccard score.
    expect(findDuplicateClusters(records, { threshold: 0.3 })).toEqual([
      { entityIds: ["a", "b"], entityType: "contact", score: expect.closeTo(1 / 3), reason: "name" },
    ]);
  });

  it("never clusters records of different entityTypes", () => {
    const clusters = findDuplicateClusters([
      rec("a", "contact", "Alice One", { email: "shared@example.com" }),
      rec("b", "company", "Alice One", { email: "shared@example.com" }),
    ]);
    expect(clusters).toEqual([]);
  });

  it("clusters transitively: A~B and B~C form one cluster scored by the best pair", () => {
    const clusters = findDuplicateClusters([
      rec("a", "contact", "Alice One", { email: "shared@example.com" }),
      rec("b", "contact", "Bob Two", { email: "shared@example.com" }),
      rec("c", "contact", "Bob Two"),
      rec("d", "contact", "Dana Four"),
    ]);
    // a~b by email (1.0), b~c by exact name (0.9); a~c itself is below
    // threshold, yet all three land in one cluster.
    expect(clusters).toEqual([
      { entityIds: ["a", "b", "c"], entityType: "contact", score: 1.0, reason: "email" },
    ]);
  });

  it("excludes dismissed pairs from clustering", () => {
    const records = [
      rec("a", "contact", "Alice One", { email: "shared@example.com" }),
      rec("b", "contact", "Bob Two", { email: "shared@example.com" }),
    ];
    expect(findDuplicateClusters(records)).toHaveLength(1);
    expect(
      findDuplicateClusters(records, { dismissedPairs: new Set(["a|b"]) }),
    ).toEqual([]);
    // Unordered input pair still matches the normalized dismissed key.
    expect(
      findDuplicateClusters([records[1]!, records[0]!], { dismissedPairs: new Set(["a|b"]) }),
    ).toEqual([]);
  });

  it("sorts clusters by score descending", () => {
    const clusters = findDuplicateClusters([
      rec("a", "company", "Acme Inc"),
      rec("b", "company", "Acme Inc"),
      rec("c", "contact", "Carol One", { email: "carol@example.com" }),
      rec("d", "contact", "Carol Two", { email: "carol@example.com" }),
    ]);
    expect(clusters.map((cluster) => cluster.score)).toEqual([1.0, 0.9]);
    expect(clusters.map((cluster) => cluster.entityType)).toEqual(["contact", "company"]);
  });
});
