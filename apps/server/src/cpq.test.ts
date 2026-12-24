import { describe, expect, it } from "vitest";
import { evaluateConfiguration } from "./cpq.js";

describe("cpq configuration", () => {
  const prices = new Map([
    ["LAPTOP", 1000],
    ["DOCK", 200],
    ["MOUSE", 50],
  ]);
  const rules = [
    { id: "r1", kind: "required_product" as const, triggerSku: "LAPTOP", targetSku: "DOCK", discountPct: null, message: null },
    { id: "r2", kind: "bundle_discount" as const, triggerSku: "LAPTOP", targetSku: "MOUSE", discountPct: 10, message: null },
    { id: "r3", kind: "incompatible" as const, triggerSku: "LAPTOP", targetSku: "MOUSE", discountPct: null, message: "No mouse with laptop" },
  ];

  it("adds required products and applies bundle discount", () => {
    const result = evaluateConfiguration(
      [
        { sku: "LAPTOP", qty: 2 },
        { sku: "MOUSE", qty: 1 },
      ],
      rules,
      prices,
    );
    expect(result.lines.map((l) => l.sku)).toEqual(["LAPTOP", "MOUSE", "DOCK"]);
    expect(result.lines[2]?.qty).toBe(2);
    expect(result.discountPct).toBe(10);
    expect(result.subtotalUsd).toBe(2450);
    expect(result.totalUsd).toBe(2205);
    expect(result.warnings).toHaveLength(1);
    expect(result.warnings[0]?.message).toContain("No mouse");
  });

  it("does not duplicate required products already present", () => {
    const result = evaluateConfiguration(
      [
        { sku: "LAPTOP", qty: 1 },
        { sku: "DOCK", qty: 1 },
      ],
      rules,
      prices,
    );
    expect(result.lines).toHaveLength(2);
    expect(result.appliedRules.some((r) => r.ruleId === "r1")).toBe(false);
  });

  it("warns when a required product has no catalog price", () => {
    const result = evaluateConfiguration([{ sku: "LAPTOP", qty: 1 }], rules, new Map([["LAPTOP", 1000]]));
    expect(result.warnings.some((w) => w.message.includes("no catalog price"))).toBe(true);
  });
});
