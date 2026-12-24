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

export type PortalCounterStatus = "pending" | "accepted" | "rejected";

export interface PortalQuoteCounterRecord {
  id: string;
  tenantId: string;
  quoteId: string;
  email: string;
  message: string;
  proposedTotalUsd: number | null;
  status: PortalCounterStatus;
  decidedBy: string | null;
  createdAt: string;
}

interface CounterRow {
  id: string;
  tenant_id: string;
  quote_id: string;
  email: string;
  message: string;
  proposed_total_usd: string | number | null;
  status: PortalCounterStatus;
  decided_by: string | null;
  created_at: Date;
}

function mapCounter(row: CounterRow): PortalQuoteCounterRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    quoteId: row.quote_id,
    email: row.email,
    message: row.message,
    proposedTotalUsd: row.proposed_total_usd === null ? null : Number(row.proposed_total_usd),
    status: row.status,
    decidedBy: row.decided_by,
    createdAt: row.created_at.toISOString(),
  };
}

const COUNTER_COLUMNS =
  "id, tenant_id, quote_id, email, message, proposed_total_usd, status, decided_by, created_at";

export async function createQuoteCounter(
  db: Queryable,
  input: {
    tenantId: string; quoteId: string; email: string; message: string;
    proposedTotalUsd?: number | null;
  },
): Promise<PortalQuoteCounterRecord> {
  const res = await db.query<CounterRow>(
    `INSERT INTO portal_quote_counters (tenant_id, quote_id, email, message, proposed_total_usd)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING ${COUNTER_COLUMNS}`,
    [input.tenantId, input.quoteId, input.email, input.message, input.proposedTotalUsd ?? null],
  );
  const row = res.rows[0];
  if (!row) throw new Error("createQuoteCounter: no row returned");
  return mapCounter(row);
}

export async function listQuoteCounters(
  db: Queryable,
  tenantId: string,
  status?: PortalCounterStatus,
  quoteId?: string | null,
): Promise<PortalQuoteCounterRecord[]> {
  const params: unknown[] = [tenantId];
  let where = "tenant_id = $1";
  if (status) {
    params.push(status);
    where += ` AND status = $${params.length}`;
  }
  if (quoteId) {
    params.push(quoteId);
    where += ` AND quote_id = $${params.length}`;
  }
  const res = await db.query<CounterRow>(
    `SELECT ${COUNTER_COLUMNS} FROM portal_quote_counters
     WHERE ${where} ORDER BY created_at DESC LIMIT 100`,
    params,
  );
  return res.rows.map(mapCounter);
}

export async function decideQuoteCounter(
  db: Queryable,
  tenantId: string,
  id: string,
  decision: { status: "accepted" | "rejected"; decidedBy?: string | null },
): Promise<PortalQuoteCounterRecord | null> {
  const res = await db.query<CounterRow>(
    `UPDATE portal_quote_counters SET status = $3, decided_by = $4, decided_at = now()
     WHERE tenant_id = $1 AND id = $2 AND status = 'pending'
     RETURNING ${COUNTER_COLUMNS}`,
    [tenantId, id, decision.status, decision.decidedBy ?? null],
  );
  const row = res.rows[0];
  return row ? mapCounter(row) : null;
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
