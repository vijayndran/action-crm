import type { Queryable } from "../client.js";

export interface ReportDefinition {
  entity: string;
  groupBy: string;
  /** Optional second grouping dimension (multi-column summary). */
  groupBy2?: string;
  filterField?: string;
  filterOp?: string;
  filterValue?: string | number | boolean;
}

export interface SavedReportRecord {
  id: string;
  tenantId: string;
  userId: string;
  name: string;
  definition: ReportDefinition;
  createdAt: string;
}

interface SavedReportRow {
  id: string;
  tenant_id: string;
  user_id: string;
  name: string;
  definition: ReportDefinition;
  created_at: Date;
}

function mapSaved(row: SavedReportRow): SavedReportRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    userId: row.user_id,
    name: row.name,
    definition: row.definition,
    createdAt: row.created_at.toISOString(),
  };
}

const SAVED_COLUMNS = "id, tenant_id, user_id, name, definition, created_at";

export async function createSavedReport(
  db: Queryable,
  input: {
    tenantId: string;
    userId: string;
    name: string;
    definition: ReportDefinition;
  },
): Promise<SavedReportRecord> {
  const res = await db.query<SavedReportRow>(
    `INSERT INTO saved_reports (tenant_id, user_id, name, definition)
     VALUES ($1, $2, $3, $4::jsonb)
     RETURNING ${SAVED_COLUMNS}`,
    [input.tenantId, input.userId, input.name, JSON.stringify(input.definition)],
  );
  const row = res.rows[0];
  if (!row) throw new Error("createSavedReport: no row returned");
  return mapSaved(row);
}

export async function listSavedReports(
  db: Queryable,
  tenantId: string,
  userId: string,
): Promise<SavedReportRecord[]> {
  const res = await db.query<SavedReportRow>(
    `SELECT ${SAVED_COLUMNS} FROM saved_reports
     WHERE tenant_id = $1 AND user_id = $2
     ORDER BY created_at DESC`,
    [tenantId, userId],
  );
  return res.rows.map(mapSaved);
}

export async function deleteSavedReport(
  db: Queryable,
  tenantId: string,
  userId: string,
  id: string,
): Promise<boolean> {
  const res = await db.query(
    "DELETE FROM saved_reports WHERE tenant_id = $1 AND user_id = $2 AND id = $3",
    [tenantId, userId, id],
  );
  return (res.rowCount ?? 0) > 0;
}
