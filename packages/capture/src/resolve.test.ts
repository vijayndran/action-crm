import type { RawContact } from "@engine/connectors";
import { describe, expect, it } from "vitest";
import { candidateSimilarity, clusterContacts } from "./resolve.js";

interface LabeledPair {
  a: RawContact;
  b: RawContact;
  same: boolean;
  label: string;
}

const PAIRS: LabeledPair[] = [
  {
    label: "exact duplicate",
    a: { name: "Jane Doe", address: "jane@acme.com" },
    b: { name: "Jane Doe", address: "jane@acme.com" },
    same: true,
  },
  {
    label: "reordered name, same domain",
    a: { name: "Jane Doe", address: "jane@acme.com" },
    b: { name: "Doe, Jane", address: "jane.doe@acme.com" },
    same: true,
  },
  {
    label: "plus-tag variant",
    a: { name: "John Smith", address: "john+news@acme.com" },
    b: { name: "John Smith", address: "john@acme.com" },
    same: true,
  },
  {
    label: "similar name, different domain",
    a: { name: "John Smith", address: "john@acme.com" },
    b: { name: "John Smyth", address: "john@other.com" },
    same: false,
  },
  {
    label: "identical name, different domain",
    a: { name: "Bob Jones", address: "bob@acme.com" },
    b: { name: "Bob Jones", address: "bob@globex.com" },
    same: false,
  },
  {
    label: "same surname, same domain, different first name",
    a: { name: "Ann Lee", address: "ann@acme.com" },
    b: { name: "Amy Lee", address: "amy@acme.com" },
    same: false,
  },
];

describe("entity resolution (F9)", () => {
  it("hits precision/recall gates on labeled pairs", () => {
    let tp = 0;
    let fp = 0;
    let fn = 0;
    for (const pair of PAIRS) {
      const predicted = candidateSimilarity(pair.a, pair.b) >= 0.9;
      if (predicted && pair.same) tp++;
      else if (predicted && !pair.same) fp++;
      else if (!predicted && pair.same) fn++;
    }
    const precision = tp / (tp + fp || 1);
    const recall = tp / (tp + fn || 1);
    expect(precision).toBe(1);
    expect(recall).toBeGreaterThanOrEqual(0.75);
  });

  it("clusters duplicates conservatively", () => {
    const clusters = clusterContacts([
      { name: "Jane Doe", address: "jane@acme.com" },
      { name: "Doe, Jane", address: "jane.doe@acme.com" },
      { name: "Bob Jones", address: "bob@acme.com" },
      { name: "Bob Jones", address: "bob@globex.com" },
    ]);
    expect(clusters).toHaveLength(3);
    const jane = clusters.find((c) =>
      c.members.some((m) => m.address === "jane@acme.com"),
    );
    expect(jane?.members).toHaveLength(2);
  });
});
