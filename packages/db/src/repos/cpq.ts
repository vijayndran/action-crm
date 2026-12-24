import type { Queryable } from "../client.js";

export interface CpqConfigRecord {
  tenantId: string;
  endpointUrl: string | null;
  hasApiKey: boolean;
  fieldMappings: unknown;
  updatedAt: string;
}

interface CpqRow {
  tenant_id: string;
  endpoint_url: string | null;
  api_key: string | null;
  field_mappings: unknown;
  updated_at: Date;
}

export async function upsertCpqConfig(
  db: Queryable,
  input: {
    tenantId: string;
    endpointUrl?: string | null;
    apiKey?: string | null;
    fieldMappings?: unknown;
  },
): Promise<CpqConfigRecord> {
  const res = await db.query<CpqRow>(
    `INSERT INTO cpq_configs (tenant_id, endpoint_url, api_key, field_mappings)
     VALUES ($1, $2, $3, COALESCE($4::jsonb, '{}'::jsonb))
     ON CONFLICT (tenant_id) DO UPDATE SET
       endpoint_url = COALESCE($2, cpq_configs.endpoint_url),
       api_key = COALESCE($3, cpq_configs.api_key),
       field_mappings = COALESCE($4::jsonb, cpq_configs.field_mappings),
       updated_at = now()
     RETURNING tenant_id, endpoint_url, api_key, field_mappings, updated_at`,
    [
      input.tenantId,
      input.endpointUrl ?? null,
      input.apiKey ?? null,
      input.fieldMappings !== undefined ? JSON.stringify(input.fieldMappings) : null,
    ],
  );
  const row = res.rows[0];
  if (!row) throw new Error("upsertCpqConfig: no row returned");
  return {
    tenantId: row.tenant_id,
    endpointUrl: row.endpoint_url,
    hasApiKey: Boolean(row.api_key),
    fieldMappings: row.field_mappings,
    updatedAt: row.updated_at.toISOString(),
  };
}

export type CpqRuleKind = "bundle_discount" | "required_product" | "incompatible";

export interface CpqRuleRecord {
  id: string;
  tenantId: string;
  name: string;
  kind: CpqRuleKind;
  triggerSku: string;
  targetSku: string;
  discountPct: number | null;
  message: string | null;
  active: boolean;
  createdAt: string;
}

interface CpqRuleRow {
  id: string;
  tenant_id: string;
  name: string;
  kind: CpqRuleKind;
  trigger_sku: string;
  target_sku: string;
  discount_pct: string | number | null;
  message: string | null;
  active: boolean;
  created_at: Date;
}

function mapRule(row: CpqRuleRow): CpqRuleRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    name: row.name,
    kind: row.kind,
    triggerSku: row.trigger_sku,
    targetSku: row.target_sku,
    discountPct: row.discount_pct === null ? null : Number(row.discount_pct),
    message: row.message,
    active: row.active,
    createdAt: row.created_at.toISOString(),
  };
}

const RULE_COLUMNS =
  "id, tenant_id, name, kind, trigger_sku, target_sku, discount_pct, message, active, created_at";

export async function createCpqRule(
  db: Queryable,
  input: {
    tenantId: string; name: string; kind: CpqRuleKind;
    triggerSku: string; targetSku: string; discountPct?: number | null; message?: string | null;
  },
): Promise<CpqRuleRecord> {
  const res = await db.query<CpqRuleRow>(
    `INSERT INTO cpq_rules (tenant_id, name, kind, trigger_sku, target_sku, discount_pct, message)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING ${RULE_COLUMNS}`,
    [
      input.tenantId, input.name, input.kind, input.triggerSku, input.targetSku,
      input.discountPct ?? null, input.message ?? null,
    ],
  );
  const row = res.rows[0];
  if (!row) throw new Error("createCpqRule: no row returned");
  return mapRule(row);
}

export async function listCpqRules(
  db: Queryable,
  tenantId: string,
  activeOnly = true,
): Promise<CpqRuleRecord[]> {
  const res = await db.query<CpqRuleRow>(
    `SELECT ${RULE_COLUMNS} FROM cpq_rules
     WHERE tenant_id = $1 ${activeOnly ? "AND active = true" : ""}
     ORDER BY created_at ASC`,
    [tenantId],
  );
  return res.rows.map(mapRule);
}

export async function deleteCpqRule(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<boolean> {
  const res = await db.query("DELETE FROM cpq_rules WHERE tenant_id = $1 AND id = $2", [tenantId, id]);
  return (res.rowCount ?? 0) > 0;
}

export async function getCpqConfig(
  db: Queryable,
  tenantId: string,
): Promise<CpqConfigRecord | null> {
  const res = await db.query<CpqRow>(
    `SELECT tenant_id, endpoint_url, api_key, field_mappings, updated_at
     FROM cpq_configs WHERE tenant_id = $1`,
    [tenantId],
  );
  const row = res.rows[0];
  if (!row) return null;
  return {
    tenantId: row.tenant_id,
    endpointUrl: row.endpoint_url,
    hasApiKey: Boolean(row.api_key),
    fieldMappings: row.field_mappings,
    updatedAt: row.updated_at.toISOString(),
  };
}
