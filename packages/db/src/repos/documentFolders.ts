import type { Queryable } from "../client.js";

export interface DocumentFolderRecord {
  id: string;
  tenantId: string;
  name: string;
  parentId: string | null;
  createdAt: string;
}

interface FolderRow {
  id: string;
  tenant_id: string;
  name: string;
  parent_id: string | null;
  created_at: Date;
}

function mapFolder(row: FolderRow): DocumentFolderRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    name: row.name,
    parentId: row.parent_id,
    createdAt: row.created_at.toISOString(),
  };
}

const FOLDER_COLUMNS = "id, tenant_id, name, parent_id, created_at";

export async function createDocumentFolder(
  db: Queryable,
  input: { tenantId: string; name: string; parentId?: string | null },
): Promise<DocumentFolderRecord | null> {
  const res = await db.query<FolderRow>(
    `INSERT INTO document_folders (tenant_id, name, parent_id)
     VALUES ($1, $2, $3)
     ON CONFLICT (tenant_id, name) DO NOTHING
     RETURNING ${FOLDER_COLUMNS}`,
    [input.tenantId, input.name, input.parentId ?? null],
  );
  const row = res.rows[0];
  return row ? mapFolder(row) : null;
}

export async function listDocumentFolders(
  db: Queryable,
  tenantId: string,
): Promise<DocumentFolderRecord[]> {
  const res = await db.query<FolderRow>(
    `SELECT ${FOLDER_COLUMNS} FROM document_folders
     WHERE tenant_id = $1 ORDER BY name ASC`,
    [tenantId],
  );
  return res.rows.map(mapFolder);
}

export async function getDocumentFolder(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<DocumentFolderRecord | null> {
  const res = await db.query<FolderRow>(
    `SELECT ${FOLDER_COLUMNS} FROM document_folders WHERE tenant_id = $1 AND id = $2`,
    [tenantId, id],
  );
  const row = res.rows[0];
  return row ? mapFolder(row) : null;
}

export async function deleteDocumentFolder(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<boolean> {
  const res = await db.query("DELETE FROM document_folders WHERE tenant_id = $1 AND id = $2", [
    tenantId,
    id,
  ]);
  return (res.rowCount ?? 0) > 0;
}
