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
