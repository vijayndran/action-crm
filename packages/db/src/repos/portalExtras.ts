import type { Queryable } from "../client.js";

export interface PortalSignatureRecord {
  id: string;
  tenantId: string;
  quoteId: string;
  email: string;
  typedName: string;
  ip: string | null;
  signedAt: string;
}

export async function createPortalSignature(
  db: Queryable,
  input: { tenantId: string; quoteId: string; email: string; typedName: string; ip?: string | null },
): Promise<PortalSignatureRecord> {
  const res = await db.query<{
    id: string; tenant_id: string; quote_id: string; email: string;
    typed_name: string; ip: string | null; signed_at: Date;
  }>(
    `INSERT INTO portal_signatures (tenant_id, quote_id, email, typed_name, ip)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, tenant_id, quote_id, email, typed_name, ip, signed_at`,
    [input.tenantId, input.quoteId, input.email, input.typedName, input.ip ?? null],
  );
  const row = res.rows[0];
  if (!row) throw new Error("createPortalSignature: no row returned");
  return {
    id: row.id,
    tenantId: row.tenant_id,
    quoteId: row.quote_id,
    email: row.email,
    typedName: row.typed_name,
    ip: row.ip,
    signedAt: row.signed_at.toISOString(),
  };
}

export async function listPortalSignatures(
  db: Queryable,
  tenantId: string,
  quoteId: string,
): Promise<PortalSignatureRecord[]> {
  const res = await db.query<{
    id: string; tenant_id: string; quote_id: string; email: string;
    typed_name: string; ip: string | null; signed_at: Date;
  }>(
    `SELECT id, tenant_id, quote_id, email, typed_name, ip, signed_at
     FROM portal_signatures WHERE tenant_id = $1 AND quote_id = $2
     ORDER BY signed_at DESC`,
    [tenantId, quoteId],
  );
  return res.rows.map((r) => ({
    id: r.id,
    tenantId: r.tenant_id,
    quoteId: r.quote_id,
    email: r.email,
    typedName: r.typed_name,
    ip: r.ip,
    signedAt: r.signed_at.toISOString(),
  }));
}

export async function logDocumentAccess(
  db: Queryable,
  input: { tenantId: string; documentId: string; email: string; ip?: string | null },
): Promise<void> {
  await db.query(
    `INSERT INTO portal_document_access_log (tenant_id, document_id, email, ip)
     VALUES ($1, $2, $3, $4)`,
    [input.tenantId, input.documentId, input.email, input.ip ?? null],
  );
}

export async function listDocumentAccessLog(
  db: Queryable,
  tenantId: string,
  documentId: string,
): Promise<Array<{ id: string; email: string; ip: string | null; accessedAt: string }>> {
  const res = await db.query<{ id: string; email: string; ip: string | null; accessed_at: Date }>(
    `SELECT id, email, ip, accessed_at FROM portal_document_access_log
     WHERE tenant_id = $1 AND document_id = $2
     ORDER BY accessed_at DESC LIMIT 100`,
    [tenantId, documentId],
  );
  return res.rows.map((r) => ({
    id: r.id,
    email: r.email,
    ip: r.ip,
    accessedAt: r.accessed_at.toISOString(),
  }));
}
