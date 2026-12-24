/** Pure CPQ configuration evaluation: bundle discounts, required products,
 * incompatibility warnings. Deterministic and unit-tested. */

export type CpqRuleKindValue = "bundle_discount" | "required_product" | "incompatible";

export interface CpqRuleLike {
  id: string;
  kind: CpqRuleKindValue;
  triggerSku: string;
  targetSku: string;
  discountPct: number | null;
  message: string | null;
}

export interface ConfigureLineInput {
  sku: string;
  qty: number;
}

export interface ConfiguredLine {
  sku: string;
  qty: number;
  unitPriceUsd: number;
  lineTotalUsd: number;
  addedByRuleId?: string;
}

export interface ConfigureResult {
  lines: ConfiguredLine[];
  warnings: Array<{ ruleId: string; message: string }>;
  appliedRules: Array<{ ruleId: string; kind: CpqRuleKindValue; detail: string }>;
  subtotalUsd: number;
  discountPct: number;
  totalUsd: number;
}

function round2(v: number): number {
  return Math.round(v * 100) / 100;
}

/**
 * Evaluate configurator rules over cart lines.
 * - required_product: trigger present, target absent → append target at trigger qty (price from priceBySku; unknown price = 0 with warning).
 * - bundle_discount: both present → discountPct candidate (max wins).
 * - incompatible: both present → warning.
 */
export function evaluateConfiguration(
  inputLines: ConfigureLineInput[],
  rules: CpqRuleLike[],
  priceBySku: Map<string, number>,
): ConfigureResult {
  const lines: ConfiguredLine[] = inputLines.map((l) => {
    const unitPriceUsd = priceBySku.get(l.sku) ?? 0;
    return { sku: l.sku, qty: l.qty, unitPriceUsd, lineTotalUsd: round2(unitPriceUsd * l.qty) };
  });
  const bySku = new Map(lines.map((l) => [l.sku, l]));
  const warnings: ConfigureResult["warnings"] = [];
  const appliedRules: ConfigureResult["appliedRules"] = [];
  let discountPct = 0;

  for (const rule of rules) {
    const trigger = bySku.get(rule.triggerSku);
    const target = bySku.get(rule.targetSku);
    if (rule.kind === "required_product") {
      if (trigger && !target) {
        const unitPriceUsd = priceBySku.get(rule.targetSku) ?? 0;
        const added: ConfiguredLine = {
          sku: rule.targetSku,
          qty: trigger.qty,
          unitPriceUsd,
          lineTotalUsd: round2(unitPriceUsd * trigger.qty),
          addedByRuleId: rule.id,
        };
        lines.push(added);
        bySku.set(rule.targetSku, added);
        appliedRules.push({
          ruleId: rule.id,
          kind: rule.kind,
          detail: rule.message ?? `${rule.targetSku} is required with ${rule.triggerSku}`,
        });
        if (!priceBySku.has(rule.targetSku)) {
          warnings.push({ ruleId: rule.id, message: `required product ${rule.targetSku} has no catalog price` });
        }
      }
    } else if (rule.kind === "bundle_discount") {
      if (trigger && target) {
        const pct = rule.discountPct ?? 0;
        discountPct = Math.max(discountPct, pct);
        appliedRules.push({
          ruleId: rule.id,
          kind: rule.kind,
          detail: rule.message ?? `bundle discount ${pct}% for ${rule.triggerSku} + ${rule.targetSku}`,
        });
      }
    } else if (rule.kind === "incompatible") {
      if (trigger && target) {
        warnings.push({
          ruleId: rule.id,
          message: rule.message ?? `${rule.triggerSku} and ${rule.targetSku} cannot be combined`,
        });
      }
    }
  }

  const subtotalUsd = round2(lines.reduce((s, l) => s + l.lineTotalUsd, 0));
  const totalUsd = round2(subtotalUsd * (1 - discountPct / 100));
  return { lines, warnings, appliedRules, subtotalUsd, discountPct, totalUsd };
}
