import { describe, expect, it } from "vitest";
import { B2B_SAAS_PACK, FIELD_SERVICE_PACK, approverForDiscount, evaluatePackRules, getPack, listPacks } from "./b2bSaas.js";

describe("vertical packs (H1)", () => {
  it("resolves the B2B SaaS reference pack", () => {
    expect(getPack("b2b-saas").id).toBe("b2b-saas");
    expect(listPacks().map((p) => p.id)).toContain("b2b-saas");
    expect(B2B_SAAS_PACK.stagePipeline).toEqual([
      "discovery",
      "evaluation",
      "proposal",
      "negotiation",
      "closed",
    ]);
    const dealStage = B2B_SAAS_PACK.fields.find(
      (f) => f.entityType === "deal" && f.key === "stage",
    );
    expect(dealStage?.options).toEqual(B2B_SAAS_PACK.stagePipeline);
  });

  it("property: the discount matrix escalates monotonically and is total", () => {
    const matrix = B2B_SAAS_PACK.discountMatrix ?? [];
    expect(matrix.length).toBeGreaterThan(0);
    const sorted = [...matrix].sort((a, b) => a.maxDiscountPct - b.maxDiscountPct);
    expect(sorted[sorted.length - 1]?.maxDiscountPct).toBeGreaterThanOrEqual(100);
    for (let i = 1; i < sorted.length; i++) {
      expect(sorted[i]!.maxDiscountPct).toBeGreaterThan(sorted[i - 1]!.maxDiscountPct);
      expect(sorted[i]!.approver).not.toBe(sorted[i - 1]!.approver);
    }
    let previousRank = -1;
    const rank = ["seller", "approver", "admin"];
    for (let pct = 0; pct <= 120; pct += 2.5) {
      const approver = approverForDiscount(B2B_SAAS_PACK, pct);
      expect(approver).not.toBeNull();
      const r = rank.indexOf(approver as string);
      expect(r).toBeGreaterThanOrEqual(previousRank);
      previousRank = r;
    }
  });

  it("resolves the field-service pack with terminology", () => {
    expect(getPack("field-service").name).toBe("Field Service & Assets");
    expect(FIELD_SERVICE_PACK.terminology?.deal).toBe("Job");
  });

  it("property: pack rules fire exactly inside their day windows", () => {
    const now = Date.parse("2026-06-01T00:00:00Z");
    const rules = FIELD_SERVICE_PACK.suggestionRules ?? [];
    for (let days = 0; days <= 60; days += 3) {
      const at = new Date(now + days * 86_400_000).toISOString();
      const hits = evaluatePackRules(new Map([["nextServiceDate", at]]), rules, now);
      const maintenance = hits.filter((h) => h.type === "maintenance_ticket");
      if (days <= 14) {
        expect(maintenance.length, "day " + days).toBe(1);
        expect(maintenance[0]!.reason).toContain(String(days));
      } else {
        expect(maintenance.length, "day " + days).toBe(0);
      }
    }
  });

  it("property: pack rules never fire on missing or invalid values", () => {
    const rules = FIELD_SERVICE_PACK.suggestionRules ?? [];
    expect(evaluatePackRules(new Map(), rules)).toEqual([]);
    expect(evaluatePackRules(new Map([["nextServiceDate", "not-a-date"]]), rules)).toEqual([]);
    expect(evaluatePackRules(new Map([["warrantyEndDate", new Date(Date.now() - 5 * 86_400_000).toISOString()]]), rules).filter((h) => h.type === "warranty_follow_up")).toEqual([]);
  });

  it("property: equals rules are exact and case-sensitive", () => {
    const rules = FIELD_SERVICE_PACK.suggestionRules ?? [];
    const inspection = evaluatePackRules({ serviceType: "inspection" }, rules);
    expect(inspection.filter((h) => h.type === "quote_from_inspection").length).toBe(1);
    expect(evaluatePackRules({ serviceType: "Inspection" }, rules).filter((h) => h.type === "quote_from_inspection").length).toBe(0);
  });

  it("rejects unknown packs", () => {
    expect(() => getPack("nope")).toThrow(/unknown vertical pack/);
  });

  it("resolves the Agency & Professional Services pack", () => {
    const pack = getPack("agency-services");
    expect(pack.id).toBe("agency-services");
    expect(pack.name).toBe("Agency & Professional Services");
    expect(listPacks().map((p) => p.id)).toContain("agency-services");
  });

  it("resolves the Fintech & Insurance Broker pack", () => {
    const pack = getPack("fintech-broker");
    expect(pack.id).toBe("fintech-broker");
    expect(pack.name).toBe("Fintech & Insurance Broker");
    expect(listPacks().map((p) => p.id)).toContain("fintech-broker");
  });

  it("property: every pack has unique fields and a well-formed configuration", () => {
    for (const pack of listPacks()) {
      const fieldKeys = new Set<string>();
      for (const field of pack.fields) {
        const composite = `${field.entityType}.${field.key}`;
        expect(fieldKeys.has(composite)).toBe(false);
        fieldKeys.add(composite);
        if (field.type === "enum") {
          expect(field.options?.length ?? 0).toBeGreaterThan(0);
        }
      }

      expect(pack.actionTypes.length).toBeGreaterThan(0);

      if (pack.discountMatrix) {
        const matrix = pack.discountMatrix;
        for (let i = 1; i < matrix.length; i++) {
          expect(matrix[i]!.maxDiscountPct).toBeGreaterThan(matrix[i - 1]!.maxDiscountPct);
        }
        expect(matrix[matrix.length - 1]!.maxDiscountPct).toBeGreaterThanOrEqual(100);
      }
    }
  });
});
