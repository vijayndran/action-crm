import type { Queryable } from "@engine/db";

export type PackFieldType =
  | "text"
  | "number"
  | "date"
  | "bool"
  | "enum"
  | "currency"
  | "reference";

export interface PackFieldDef {
  entityType: string;
  key: string;
  type: PackFieldType;
  required?: boolean;
  options?: string[];
}

export interface PackRuleCondition {
  field: string;
  withinDays?: number;
  equals?: string;
  notEquals?: string;
  contains?: string;
  gte?: number;
  lte?: number;
  missing?: boolean;
}

export interface PackRule {
  action: string;
  when: PackRuleCondition;
  reason: string;
  weight?: number;
}

export interface VerticalPack {
  id: string;
  name: string;
  fields: PackFieldDef[];
  stagePipeline: string[];
  actionTypes: string[];
  /** Ordered approval bands: at or below `discountPct` needs the given approver. */
  discountMatrix?: { maxDiscountPct: number; approver: string }[];
  /** Declarative inbox suggestion rules evaluated by evaluatePackRules. */
  suggestionRules?: PackRule[];
  /** Pack-specific labels for shared concepts (e.g. deal -> Job). */
  terminology?: Record<string, string>;
}

function conditionMatches(
  value: unknown,
  when: PackRuleCondition,
  now: number,
): { matched: boolean; days?: number } {
  if (when.missing !== undefined) {
    const isMissing = value === undefined || value === null || value === "";
    if (when.missing !== isMissing) return { matched: false };
  }
  if (when.equals !== undefined && String(value ?? "") !== when.equals) {
    return { matched: false };
  }
  if (when.notEquals !== undefined && String(value ?? "") === when.notEquals) {
    return { matched: false };
  }
  if (when.contains !== undefined) {
    const s = String(value ?? "");
    if (!s.includes(when.contains)) return { matched: false };
  }
  if (when.gte !== undefined) {
    const n = Number(value);
    if (!Number.isFinite(n) || n < when.gte) return { matched: false };
  }
  if (when.lte !== undefined) {
    const n = Number(value);
    if (!Number.isFinite(n) || n > when.lte) return { matched: false };
  }
  if (when.withinDays !== undefined) {
    if (typeof value !== "string") return { matched: false };
    const at = new Date(value).getTime();
    if (Number.isNaN(at)) return { matched: false };
    const days = Math.ceil((at - now) / 86_400_000);
    if (days < 0 || days > when.withinDays) return { matched: false };
    return { matched: true, days };
  }
  return { matched: true };
}

/** Evaluate a pack's declarative suggestion rules against a deal's field values. */
export function evaluatePackRules(
  fields: Map<string, unknown> | Record<string, unknown>,
  rules: PackRule[] | undefined,
  now: number = Date.now(),
): { type: string; reason: string; weight: number }[] {
  if (!rules || rules.length === 0) return [];
  const get = (key: string): unknown =>
    fields instanceof Map ? fields.get(key) : fields[key];
  const out: { type: string; reason: string; weight: number }[] = [];
  for (const rule of rules) {
    const { matched, days } = conditionMatches(get(rule.when.field), rule.when, now);
    if (!matched) continue;
    out.push({
      type: rule.action,
      reason: rule.reason.replace(/\{days\}/g, String(days ?? "")),
      weight: rule.weight ?? 0.5,
    });
  }
  return out;
}

export const B2B_SAAS_STAGE_PIPELINE = [
  "discovery",
  "evaluation",
  "proposal",
  "negotiation",
  "closed",
];

export const B2B_SAAS_PACK: VerticalPack = {
  id: "b2b-saas",
  name: "B2B SaaS",
  stagePipeline: B2B_SAAS_STAGE_PIPELINE,
  actionTypes: [
    "send_email",
    "book_meeting",
    "generate_quote",
    "apply_discount",
    "update_stage",
    "follow_up",
    "multi_thread",
    "escalate_risk",
    "renewal_quote",
    "churn_save",
  ],
  discountMatrix: [
    { maxDiscountPct: 10, approver: "seller" },
    { maxDiscountPct: 20, approver: "approver" },
    { maxDiscountPct: 100, approver: "admin" },
  ],
  suggestionRules: [
    { action: "renewal_quote", when: { field: "renewalDate", withinDays: 60 }, reason: "Renewal due in {days} days", weight: 0.75 },
    { action: "churn_save", when: { field: "churnRisk", equals: "high" }, reason: "High churn risk flagged on this account", weight: 0.8 },
  ],
  terminology: { deal: "Deal", account: "Account" },
  fields: [
    { entityType: "deal", key: "stage", type: "enum", required: true, options: B2B_SAAS_STAGE_PIPELINE },
    { entityType: "deal", key: "amountUsd", type: "currency" },
    { entityType: "deal", key: "seats", type: "number" },
    { entityType: "deal", key: "renewalDate", type: "date" },
    { entityType: "deal", key: "mrrUsd", type: "currency" },
    { entityType: "deal", key: "churnRisk", type: "enum", options: ["low", "medium", "high"] },
    { entityType: "deal", key: "planTier", type: "enum", options: ["starter", "growth", "scale"] },
    { entityType: "account", key: "tier", type: "enum", options: ["smb", "mid_market", "enterprise"] },
    { entityType: "account", key: "industry", type: "text" },
    { entityType: "account", key: "arrUsd", type: "currency" },
    { entityType: "person", key: "title", type: "text" },
  ],
};

export const AGENCY_PACK: VerticalPack = {
  id: "agency-services",
  name: "Agency & Professional Services",
  stagePipeline: B2B_SAAS_STAGE_PIPELINE,
  actionTypes: [
    "send_email",
    "book_meeting",
    "send_proposal",
    "share_pricing",
    "follow_up",
    "scope_change_quote",
    "retainer_renewal",
  ],
  discountMatrix: [
    { maxDiscountPct: 10, approver: "seller" },
    { maxDiscountPct: 20, approver: "approver" },
    { maxDiscountPct: 100, approver: "admin" },
  ],
  fields: [
    { entityType: "account", key: "engagementHealth", type: "enum", options: ["healthy", "watch", "churn_risk"] },
    { entityType: "account", key: "retainerUsd", type: "currency" },
    { entityType: "deal", key: "projectType", type: "text" },
    { entityType: "deal", key: "utilizationPct", type: "number" },
    { entityType: "person", key: "title", type: "text" },
  ],
};

export const FINTECH_PACK: VerticalPack = {
  id: "fintech-broker",
  name: "Fintech & Insurance Broker",
  stagePipeline: B2B_SAAS_STAGE_PIPELINE,
  actionTypes: [
    "send_email",
    "book_meeting",
    "generate_quote",
    "follow_up",
    "escalate_risk",
    "consent_capture",
    "kyc_review",
  ],
  discountMatrix: [
    { maxDiscountPct: 5, approver: "seller" },
    { maxDiscountPct: 15, approver: "approver" },
    { maxDiscountPct: 100, approver: "admin" },
  ],
  fields: [
    { entityType: "account", key: "kycStatus", type: "enum", options: ["pending", "verified", "rejected"] },
    { entityType: "deal", key: "complianceReview", type: "enum", options: ["none", "requested", "approved"] },
    { entityType: "deal", key: "commissionUsd", type: "currency" },
    { entityType: "deal", key: "policyRenewalDate", type: "date" },
    { entityType: "person", key: "title", type: "text" },
  ],
};

export const FIELD_SERVICE_PACK: VerticalPack = {
  id: "field-service",
  name: "Field Service & Assets",
  stagePipeline: B2B_SAAS_STAGE_PIPELINE,
  actionTypes: [
    "send_email",
    "book_meeting",
    "generate_quote",
    "follow_up",
    "maintenance_ticket",
    "warranty_follow_up",
    "quote_from_inspection",
    "renewal_quote",
  ],
  discountMatrix: [
    { maxDiscountPct: 10, approver: "seller" },
    { maxDiscountPct: 20, approver: "approver" },
    { maxDiscountPct: 100, approver: "admin" },
  ],
  fields: [
    { entityType: "deal", key: "stage", type: "enum", required: true, options: B2B_SAAS_STAGE_PIPELINE },
    { entityType: "deal", key: "amountUsd", type: "currency" },
    { entityType: "deal", key: "siteAddress", type: "text" },
    { entityType: "deal", key: "serviceType", type: "enum", options: ["inspection", "maintenance", "install", "repair"] },
    { entityType: "deal", key: "nextServiceDate", type: "date" },
    { entityType: "deal", key: "warrantyEndDate", type: "date" },
    { entityType: "account", key: "contractTier", type: "enum", options: ["basic", "premium", "enterprise"] },
    { entityType: "person", key: "title", type: "text" },
  ],
  suggestionRules: [
    { action: "maintenance_ticket", when: { field: "nextServiceDate", withinDays: 14 }, reason: "Service due in {days} days", weight: 0.7 },
    { action: "warranty_follow_up", when: { field: "warrantyEndDate", withinDays: 30 }, reason: "Warranty ends in {days} days", weight: 0.6 },
    { action: "quote_from_inspection", when: { field: "serviceType", equals: "inspection" }, reason: "Inspection work with no follow-up quote", weight: 0.5 },
  ],
  terminology: { deal: "Job", account: "Site" },
};

export const DISTRIBUTION_PACK: VerticalPack = {
  id: "distribution",
  name: "Distribution & Wholesale",
  stagePipeline: B2B_SAAS_STAGE_PIPELINE,
  actionTypes: [
    "send_email",
    "book_meeting",
    "generate_quote",
    "follow_up",
    "reorder_reminder",
    "credit_review",
    "bulk_quote",
  ],
  discountMatrix: [
    { maxDiscountPct: 5, approver: "seller" },
    { maxDiscountPct: 15, approver: "approver" },
    { maxDiscountPct: 100, approver: "admin" },
  ],
  fields: [
    { entityType: "deal", key: "stage", type: "enum", required: true, options: B2B_SAAS_STAGE_PIPELINE },
    { entityType: "deal", key: "amountUsd", type: "currency" },
    { entityType: "deal", key: "marginPct", type: "number" },
    { entityType: "deal", key: "caseQuantity", type: "number" },
    { entityType: "deal", key: "lastOrderDate", type: "date" },
    { entityType: "account", key: "distributorTier", type: "enum", options: ["retail", "wholesale", "master"] },
    { entityType: "account", key: "paymentTerms", type: "enum", options: ["net15", "net30", "net60"] },
    { entityType: "account", key: "creditLimitUsd", type: "currency" },
    { entityType: "person", key: "title", type: "text" },
  ],
  suggestionRules: [
    { action: "reorder_reminder", when: { field: "lastOrderDate", withinDays: 30 }, reason: "Last order was {days} days ago — reorder window", weight: 0.6 },
    { action: "credit_review", when: { field: "creditLimitUsd", lte: 10000 }, reason: "Credit limit is at or under $10,000 — review before large orders", weight: 0.5 },
  ],
  terminology: { deal: "Order", account: "Account" },
};

export const HEALTHCARE_PACK: VerticalPack = {
  id: "healthcare",
  name: "Healthcare Providers",
  stagePipeline: B2B_SAAS_STAGE_PIPELINE,
  actionTypes: [
    "send_email",
    "book_meeting",
    "generate_quote",
    "follow_up",
    "credential_renewal",
    "compliance_review",
    "escalate_risk",
  ],
  discountMatrix: [
    { maxDiscountPct: 5, approver: "seller" },
    { maxDiscountPct: 15, approver: "approver" },
    { maxDiscountPct: 100, approver: "admin" },
  ],
  fields: [
    { entityType: "deal", key: "stage", type: "enum", required: true, options: B2B_SAAS_STAGE_PIPELINE },
    { entityType: "deal", key: "amountUsd", type: "currency" },
    { entityType: "deal", key: "caseVolumeUsd", type: "currency" },
    { entityType: "deal", key: "patientCount", type: "number" },
    { entityType: "deal", key: "complianceReview", type: "enum", options: ["none", "requested", "approved"] },
    { entityType: "account", key: "facilityType", type: "enum", options: ["hospital", "clinic", "pharmacy", "payer"] },
    { entityType: "account", key: "credentialStatus", type: "enum", options: ["pending", "verified", "suspended"] },
    { entityType: "account", key: "credentialExpiryDate", type: "date" },
    { entityType: "person", key: "title", type: "text" },
  ],
  suggestionRules: [
    { action: "credential_renewal", when: { field: "credentialExpiryDate", withinDays: 60 }, reason: "Credentials expire in {days} days", weight: 0.75 },
    { action: "compliance_review", when: { field: "complianceReview", equals: "requested" }, reason: "Compliance review requested", weight: 0.6 },
  ],
  terminology: { deal: "Case", account: "Facility" },
};

export const LOGISTICS_PACK: VerticalPack = {
  id: "logistics",
  name: "Logistics & Freight",
  stagePipeline: B2B_SAAS_STAGE_PIPELINE,
  actionTypes: [
    "send_email",
    "book_meeting",
    "generate_quote",
    "follow_up",
    "book_shipment",
    "track_shipment",
    "renewal_quote",
  ],
  discountMatrix: [
    { maxDiscountPct: 10, approver: "seller" },
    { maxDiscountPct: 20, approver: "approver" },
    { maxDiscountPct: 100, approver: "admin" },
  ],
  fields: [
    { entityType: "deal", key: "stage", type: "enum", required: true, options: B2B_SAAS_STAGE_PIPELINE },
    { entityType: "deal", key: "amountUsd", type: "currency" },
    { entityType: "deal", key: "laneOrigin", type: "text" },
    { entityType: "deal", key: "laneDestination", type: "text" },
    { entityType: "deal", key: "shipmentCount", type: "number" },
    { entityType: "deal", key: "serviceLevel", type: "enum", options: ["standard", "express", "freight"] },
    { entityType: "deal", key: "nextShipmentDate", type: "date" },
    { entityType: "account", key: "carrierTier", type: "enum", options: ["standard", "preferred", "strategic"] },
    { entityType: "person", key: "title", type: "text" },
  ],
  suggestionRules: [
    { action: "book_shipment", when: { field: "nextShipmentDate", withinDays: 7 }, reason: "Next shipment due in {days} days", weight: 0.7 },
    { action: "follow_up", when: { field: "serviceLevel", equals: "express" }, reason: "Express lane — confirm capacity", weight: 0.5 },
  ],
  terminology: { deal: "Shipment", account: "Shipper" },
};

const PACKS = new Map<string, VerticalPack>([
  [B2B_SAAS_PACK.id, B2B_SAAS_PACK],
  [AGENCY_PACK.id, AGENCY_PACK],
  [FINTECH_PACK.id, FINTECH_PACK],
  [FIELD_SERVICE_PACK.id, FIELD_SERVICE_PACK],
  [DISTRIBUTION_PACK.id, DISTRIBUTION_PACK],
  [HEALTHCARE_PACK.id, HEALTHCARE_PACK],
  [LOGISTICS_PACK.id, LOGISTICS_PACK],
]);

export function getPack(id: string): VerticalPack {
  const pack = PACKS.get(id);
  if (!pack) throw new Error(`unknown vertical pack: ${id}`);
  return pack;
}

export function listPacks(): VerticalPack[] {
  return [...PACKS.values()];
}

/** Seed the pack's system fields as tenant custom_field_defs (idempotent). */
export async function seedPackFields(
  db: Queryable,
  tenantId: string,
  pack: VerticalPack = B2B_SAAS_PACK,
): Promise<number> {
  for (const f of pack.fields) {
    await db.query(
      `INSERT INTO custom_field_defs (tenant_id, entity_type, key, type, validation, required)
       VALUES ($1, $2, $3, $4, $5::jsonb, $6)
       ON CONFLICT (tenant_id, entity_type, key) DO NOTHING`,
      [
        tenantId,
        f.entityType,
        f.key,
        f.type,
        JSON.stringify(f.options ? { options: f.options } : {}),
        f.required ?? false,
      ],
    );
  }
  return pack.fields.length;
}

/** Which role must approve a discount, per the pack's matrix. */
export function approverForDiscount(
  pack: VerticalPack,
  discountPct: number,
): string | null {
  const matrix = pack.discountMatrix;
  if (!matrix || matrix.length === 0) return null;
  const sorted = [...matrix].sort((a, b) => a.maxDiscountPct - b.maxDiscountPct);
  const band = sorted.find((b) => discountPct <= b.maxDiscountPct);
  return (band ?? sorted[sorted.length - 1])?.approver ?? null;
}