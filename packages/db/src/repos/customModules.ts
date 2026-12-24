import type { Queryable } from "../client.js";

export interface CustomModuleRecord {
  id: string;
  tenantId: string;
  key: string;
  label: string;
  pluralLabel: string | null;
  layout: unknown;
  createdAt: string;
}

interface CustomModuleRow {
  id: string;
  tenant_id: string;
  key: string;
  label: string;
  plural_label: string | null;
  layout: unknown;
  created_at: Date;
}

function mapCustomModule(row: CustomModuleRow): CustomModuleRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    key: row.key,
    label: row.label,
    pluralLabel: row.plural_label,
    layout: row.layout,
    createdAt: row.created_at.toISOString(),
  };
}

const CUSTOM_MODULE_COLUMNS =
  "id, tenant_id, key, label, plural_label, layout, created_at";

export async function createCustomModule(
  db: Queryable,
  input: {
    tenantId: string;
    key: string;
    label: string;
    pluralLabel?: string | null;
    layout?: unknown;
  },
): Promise<CustomModuleRecord | null> {
  const res = await db.query<CustomModuleRow>(
    `INSERT INTO custom_modules (tenant_id, key, label, plural_label, layout)
     VALUES ($1, $2, $3, $4, $5::jsonb)
     ON CONFLICT (tenant_id, key) DO NOTHING
     RETURNING ${CUSTOM_MODULE_COLUMNS}`,
    [
      input.tenantId,
      input.key,
      input.label,
      input.pluralLabel ?? null,
      JSON.stringify(input.layout ?? {}),
    ],
  );
  const row = res.rows[0];
  return row ? mapCustomModule(row) : null;
}

export async function listCustomModules(
  db: Queryable,
  tenantId: string,
): Promise<CustomModuleRecord[]> {
  const res = await db.query<CustomModuleRow>(
    `SELECT ${CUSTOM_MODULE_COLUMNS} FROM custom_modules
     WHERE tenant_id = $1 ORDER BY label ASC`,
    [tenantId],
  );
  return res.rows.map(mapCustomModule);
}

export async function getCustomModuleByKey(
  db: Queryable,
  tenantId: string,
  key: string,
): Promise<CustomModuleRecord | null> {
  const res = await db.query<CustomModuleRow>(
    `SELECT ${CUSTOM_MODULE_COLUMNS} FROM custom_modules
     WHERE tenant_id = $1 AND key = $2`,
    [tenantId, key],
  );
  const row = res.rows[0];
  return row ? mapCustomModule(row) : null;
}

export async function updateCustomModule(
  db: Queryable,
  tenantId: string,
  id: string,
  patch: { label?: string; pluralLabel?: string | null; layout?: unknown },
): Promise<CustomModuleRecord | null> {
  const res = await db.query<CustomModuleRow>(
    `UPDATE custom_modules SET
       label = COALESCE($3, label),
       plural_label = COALESCE($4, plural_label),
       layout = COALESCE($5::jsonb, layout)
     WHERE tenant_id = $1 AND id = $2
     RETURNING ${CUSTOM_MODULE_COLUMNS}`,
    [
      tenantId,
      id,
      patch.label ?? null,
      patch.pluralLabel ?? null,
      patch.layout !== undefined ? JSON.stringify(patch.layout) : null,
    ],
  );
  const row = res.rows[0];
  return row ? mapCustomModule(row) : null;
}

export async function deleteCustomModule(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<boolean> {
  const res = await db.query(
    "DELETE FROM custom_modules WHERE tenant_id = $1 AND id = $2",
    [tenantId, id],
  );
  return (res.rowCount ?? 0) > 0;
}
