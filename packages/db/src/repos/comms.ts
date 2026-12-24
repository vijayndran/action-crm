import type { Queryable } from "../client.js";

export type CallStatus = "ringing" | "ongoing" | "completed" | "missed" | "failed";
export type CallDirection = "inbound" | "outbound";

export interface CallRecord {
  id: string;
  tenantId: string;
  entityId: string | null;
  direction: CallDirection;
  status: CallStatus;
  provider: string;
  providerRef: string;
  fromNumber: string | null;
  toNumber: string | null;
  durationSec: number | null;
  recordingUrl: string | null;
  transcript: string | null;
  startedAt: string;
  endedAt: string | null;
  createdAt: string;
}

interface CallRow {
  id: string;
  tenant_id: string;
  entity_id: string | null;
  direction: CallDirection;
  status: CallStatus;
  provider: string;
  provider_ref: string;
  from_number: string | null;
  to_number: string | null;
  duration_sec: number | null;
  recording_url: string | null;
  transcript: string | null;
  started_at: Date;
  ended_at: Date | null;
  created_at: Date;
}

function mapCall(row: CallRow): CallRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    entityId: row.entity_id,
    direction: row.direction,
    status: row.status,
    provider: row.provider,
    providerRef: row.provider_ref,
    fromNumber: row.from_number,
    toNumber: row.to_number,
    durationSec: row.duration_sec,
    recordingUrl: row.recording_url,
    transcript: row.transcript,
    startedAt: row.started_at.toISOString(),
    endedAt: row.ended_at ? row.ended_at.toISOString() : null,
    createdAt: row.created_at.toISOString(),
  };
}

const CALL_COLUMNS =
  "id, tenant_id, entity_id, direction, status, provider, provider_ref, from_number, to_number, duration_sec, recording_url, transcript, started_at, ended_at, created_at";

export async function createCall(
  db: Queryable,
  input: {
    tenantId: string;
    entityId?: string | null;
    direction?: CallDirection;
    provider: string;
    providerRef: string;
    fromNumber?: string | null;
    toNumber?: string | null;
  },
): Promise<CallRecord> {
  const res = await db.query<CallRow>(
    `INSERT INTO calls (tenant_id, entity_id, direction, provider, provider_ref, from_number, to_number)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING ${CALL_COLUMNS}`,
    [
      input.tenantId,
      input.entityId ?? null,
      input.direction ?? "outbound",
      input.provider,
      input.providerRef,
      input.fromNumber ?? null,
      input.toNumber ?? null,
    ],
  );
  const row = res.rows[0];
  if (!row) throw new Error("createCall: no row returned");
  return mapCall(row);
}

export async function listCalls(
  db: Queryable,
  tenantId: string,
  options?: {
    limit?: number;
    offset?: number;
    statuses?: CallStatus[];
    entityId?: string;
  },
): Promise<{ calls: CallRecord[]; total: number }> {
  const params: unknown[] = [tenantId];
  let where = "tenant_id = $1";
  if (options?.statuses?.length) {
    params.push(options.statuses);
    where += ` AND status = ANY($${params.length}::text[])`;
  }
  if (options?.entityId) {
    params.push(options.entityId);
    where += ` AND entity_id = $${params.length}`;
  }
  const limit = options?.limit ?? 50;
  const offset = options?.offset ?? 0;
  params.push(limit, offset);
  const res = await db.query<CallRow>(
    `SELECT ${CALL_COLUMNS} FROM calls
     WHERE ${where}
     ORDER BY created_at DESC
     LIMIT $${params.length - 1}::int OFFSET $${params.length}::int`,
    params,
  );
  const countRes = await db.query<{ n: string }>(
    `SELECT count(*)::text AS n FROM calls WHERE ${where}`,
    params.slice(0, params.length - 2),
  );
  return {
    calls: res.rows.map(mapCall),
    total: Number(countRes.rows[0]?.n ?? 0),
  };
}

export async function getCall(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<CallRecord | null> {
  const res = await db.query<CallRow>(
    `SELECT ${CALL_COLUMNS} FROM calls WHERE tenant_id = $1 AND id = $2`,
    [tenantId, id],
  );
  const row = res.rows[0];
  return row ? mapCall(row) : null;
}

export async function getCallByProviderRef(
  db: Queryable,
  provider: string,
  providerRef: string,
): Promise<CallRecord | null> {
  const res = await db.query<CallRow>(
    `SELECT ${CALL_COLUMNS} FROM calls WHERE provider = $1 AND provider_ref = $2`,
    [provider, providerRef],
  );
  const row = res.rows[0];
  return row ? mapCall(row) : null;
}

export async function updateCallProgress(
  db: Queryable,
  tenantId: string,
  id: string,
  patch: {
    status: CallStatus;
    durationSec?: number | null;
    recordingUrl?: string | null;
    transcript?: string | null;
  },
): Promise<CallRecord | null> {
  const terminal = ["completed", "missed", "failed"].includes(patch.status);
  const res = await db.query<CallRow>(
    `UPDATE calls
     SET status = $3,
         duration_sec = COALESCE($4, duration_sec),
         recording_url = COALESCE($5, recording_url),
         transcript = COALESCE($6, transcript),
         ended_at = CASE WHEN $7 THEN now() ELSE ended_at END
     WHERE tenant_id = $1 AND id = $2
     RETURNING ${CALL_COLUMNS}`,
    [
      tenantId,
      id,
      patch.status,
      patch.durationSec ?? null,
      patch.recordingUrl ?? null,
      patch.transcript ?? null,
      terminal,
    ],
  );
  const row = res.rows[0];
  return row ? mapCall(row) : null;
}

// ---- Campaigns ---------------------------------------------------------------
export type CampaignStatus = "proposed" | "executed" | "cancelled";

export interface CampaignRecord {
  id: string;
  tenantId: string;
  name: string;
  status: CampaignStatus;
  subject: string;
  bodyText: string;
  channel: string | null;
  createdBy: string | null;
  sendRatePerMinute: number | null;
  recipientCount: number;
  executedCount: number;
  createdAt: string;
}

interface CampaignRow {
  id: string;
  tenant_id: string;
  name: string;
  status: CampaignStatus;
  subject: string;
  body_text: string;
  channel: string | null;
  created_by: string | null;
  send_rate_per_minute: number | null;
  created_at: Date;
}

function mapCampaign(row: CampaignRow, counts?: { total: number; executed: number }): CampaignRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    name: row.name,
    status: row.status,
    subject: row.subject,
    bodyText: row.body_text,
    channel: row.channel,
    createdBy: row.created_by,
    sendRatePerMinute: row.send_rate_per_minute,
    recipientCount: counts?.total ?? 0,
    executedCount: counts?.executed ?? 0,
    createdAt: row.created_at.toISOString(),
  };
}

const CAMPAIGN_COLUMNS = "id, tenant_id, name, status, subject, body_text, channel, created_by, send_rate_per_minute, created_at";

export async function createCampaign(
  db: Queryable,
  input: {
    tenantId: string;
    name: string;
    subject: string;
    bodyText: string;
    channel?: string | null;
    createdBy?: string | null;
    sendRatePerMinute?: number | null;
  },
): Promise<CampaignRecord> {
  const res = await db.query<CampaignRow>(
    `INSERT INTO campaigns (tenant_id, name, subject, body_text, channel, created_by, send_rate_per_minute)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING ${CAMPAIGN_COLUMNS}`,
    [input.tenantId, input.name, input.subject, input.bodyText, input.channel ?? null, input.createdBy ?? null, input.sendRatePerMinute ?? null],
  );
  const row = res.rows[0];
  if (!row) throw new Error("createCampaign: no row returned");
  return mapCampaign(row);
}

export async function getCampaign(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<CampaignRecord | null> {
  const res = await db.query<CampaignRow>(
    `SELECT ${CAMPAIGN_COLUMNS} FROM campaigns WHERE tenant_id = $1 AND id = $2`,
    [tenantId, id],
  );
  const row = res.rows[0];
  return row ? mapCampaign(row, await recipientCounts(db, tenantId, row.id)) : null;
}

async function recipientCounts(
  db: Queryable,
  tenantId: string,
  campaignId: string,
): Promise<{ total: number; executed: number }> {
  const res = await db.query<{ total: string; executed: string }>(
    `SELECT count(cr.id)::text AS total,
            count(a.id) FILTER (WHERE a.status = 'executed')::text AS executed
     FROM campaign_recipients cr
     LEFT JOIN actions a ON a.id = cr.action_id
     WHERE cr.tenant_id = $1 AND cr.campaign_id = $2`,
    [tenantId, campaignId],
  );
  const row = res.rows[0];
  return {
    total: Number(row?.total ?? 0),
    executed: Number(row?.executed ?? 0),
  };
}

export async function listCampaigns(
  db: Queryable,
  tenantId: string,
  limit = 100,
): Promise<CampaignRecord[]> {
  const res = await db.query<CampaignRow>(
    `SELECT ${CAMPAIGN_COLUMNS} FROM campaigns
     WHERE tenant_id = $1
     ORDER BY created_at DESC
     LIMIT $2::int`,
    [tenantId, limit],
  );
  const out: CampaignRecord[] = [];
  for (const row of res.rows) {
    out.push(mapCampaign(row, await recipientCounts(db, tenantId, row.id)));
  }
  return out;
}

export async function setCampaignStatus(
  db: Queryable,
  tenantId: string,
  id: string,
  status: CampaignStatus,
): Promise<CampaignRecord | null> {
  const res = await db.query<CampaignRow>(
    `UPDATE campaigns SET status = $3
     WHERE tenant_id = $1 AND id = $2
     RETURNING ${CAMPAIGN_COLUMNS}`,
    [tenantId, id, status],
  );
  const row = res.rows[0];
  return row ? mapCampaign(row, await recipientCounts(db, tenantId, row.id)) : null;
}

export interface CampaignRecipientRecord {
  id: string;
  campaignId: string;
  actionId: string | null;
  contactEmail: string;
}

interface RecipientRow {
  id: string;
  campaign_id: string;
  action_id: string | null;
  contact_email: string;
}

export async function addCampaignRecipient(
  db: Queryable,
  input: {
    tenantId: string;
    campaignId: string;
    actionId: string;
    contactEmail: string;
  },
): Promise<CampaignRecipientRecord> {
  const res = await db.query<RecipientRow>(
    `INSERT INTO campaign_recipients (tenant_id, campaign_id, action_id, contact_email)
     VALUES ($1, $2, $3, $4)
     RETURNING id, campaign_id, action_id, contact_email`,
    [input.tenantId, input.campaignId, input.actionId, input.contactEmail],
  );
  const row = res.rows[0];
  if (!row) throw new Error("addCampaignRecipient: no row returned");
  return {
    id: row.id,
    campaignId: row.campaign_id,
    actionId: row.action_id,
    contactEmail: row.contact_email,
  };
}

export async function listCampaignRecipients(
  db: Queryable,
  tenantId: string,
  campaignId: string,
): Promise<CampaignRecipientRecord[]> {
  const res = await db.query<RecipientRow>(
    `SELECT id, campaign_id, action_id, contact_email
     FROM campaign_recipients
     WHERE tenant_id = $1 AND campaign_id = $2
     ORDER BY created_at ASC`,
    [tenantId, campaignId],
  );
  return res.rows.map((r) => ({
    id: r.id,
    campaignId: r.campaign_id,
    actionId: r.action_id,
    contactEmail: r.contact_email,
  }));
}
