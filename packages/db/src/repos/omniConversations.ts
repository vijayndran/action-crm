import type { Queryable } from "../client.js";

export type OmniChannel = "whatsapp" | "livechat";

export type OmniConversationStatus = "open" | "closed";

export type OmniMessageDirection = "in" | "out";

export interface OmniConversationRecord {
  id: string;
  tenantId: string;
  channel: OmniChannel;
  externalId: string;
  contactEmail: string | null;
  contactName: string | null;
  status: OmniConversationStatus;
  createdAt: string;
}

interface OmniConversationRow {
  id: string;
  tenant_id: string;
  channel: OmniChannel;
  external_id: string;
  contact_email: string | null;
  contact_name: string | null;
  status: OmniConversationStatus;
  created_at: Date;
}

function mapOmniConversation(row: OmniConversationRow): OmniConversationRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    channel: row.channel,
    externalId: row.external_id,
    contactEmail: row.contact_email,
    contactName: row.contact_name,
    status: row.status,
    createdAt: row.created_at.toISOString(),
  };
}

const OMNI_CONVERSATION_COLUMNS =
  "id, tenant_id, channel, external_id, contact_email, contact_name, status, created_at";

export async function findOrCreateConversation(
  db: Queryable,
  input: {
    tenantId: string;
    channel: OmniChannel;
    externalId: string;
    contactEmail?: string | null;
    contactName?: string | null;
  },
): Promise<{ conversation: OmniConversationRecord; created: boolean }> {
  const res = await db.query<OmniConversationRow>(
    `INSERT INTO omnichannel_conversations (tenant_id, channel, external_id, contact_email, contact_name)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (tenant_id, channel, external_id) DO NOTHING
     RETURNING ${OMNI_CONVERSATION_COLUMNS}`,
    [
      input.tenantId,
      input.channel,
      input.externalId,
      input.contactEmail ?? null,
      input.contactName ?? null,
    ],
  );
  const inserted = res.rows[0];
  if (inserted) {
    return { conversation: mapOmniConversation(inserted), created: true };
  }
  const existing = await db.query<OmniConversationRow>(
    `SELECT ${OMNI_CONVERSATION_COLUMNS} FROM omnichannel_conversations
     WHERE tenant_id = $1 AND channel = $2 AND external_id = $3`,
    [input.tenantId, input.channel, input.externalId],
  );
  const row = existing.rows[0];
  if (!row) throw new Error("findOrCreateConversation: conversation not found");
  return { conversation: mapOmniConversation(row), created: false };
}

export async function getOmniConversation(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<OmniConversationRecord | null> {
  const res = await db.query<OmniConversationRow>(
    `SELECT ${OMNI_CONVERSATION_COLUMNS} FROM omnichannel_conversations
     WHERE tenant_id = $1 AND id = $2`,
    [tenantId, id],
  );
  const row = res.rows[0];
  return row ? mapOmniConversation(row) : null;
}

export async function listOmniConversations(
  db: Queryable,
  tenantId: string,
  limit = 100,
): Promise<OmniConversationRecord[]> {
  const res = await db.query<OmniConversationRow>(
    `SELECT ${OMNI_CONVERSATION_COLUMNS} FROM omnichannel_conversations
     WHERE tenant_id = $1
     ORDER BY created_at DESC
     LIMIT $2::int`,
    [tenantId, limit],
  );
  return res.rows.map(mapOmniConversation);
}

export async function closeOmniConversation(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<boolean> {
  const res = await db.query(
    `UPDATE omnichannel_conversations SET status = 'closed'
     WHERE tenant_id = $1 AND id = $2`,
    [tenantId, id],
  );
  return (res.rowCount ?? 0) > 0;
}

export interface OmniMessageRecord {
  id: string;
  tenantId: string;
  conversationId: string;
  direction: OmniMessageDirection;
  body: string;
  senderLabel: string | null;
  createdAt: string;
}

interface OmniMessageRow {
  id: string;
  tenant_id: string;
  conversation_id: string;
  direction: OmniMessageDirection;
  body: string;
  sender_label: string | null;
  created_at: Date;
}

function mapOmniMessage(row: OmniMessageRow): OmniMessageRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    conversationId: row.conversation_id,
    direction: row.direction,
    body: row.body,
    senderLabel: row.sender_label,
    createdAt: row.created_at.toISOString(),
  };
}

const OMNI_MESSAGE_COLUMNS =
  "id, tenant_id, conversation_id, direction, body, sender_label, created_at";

export async function addOmniMessage(
  db: Queryable,
  input: {
    tenantId: string;
    conversationId: string;
    direction: OmniMessageDirection;
    body: string;
    senderLabel?: string | null;
  },
): Promise<OmniMessageRecord> {
  const res = await db.query<OmniMessageRow>(
    `INSERT INTO omnichannel_messages (tenant_id, conversation_id, direction, body, sender_label)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING ${OMNI_MESSAGE_COLUMNS}`,
    [
      input.tenantId,
      input.conversationId,
      input.direction,
      input.body,
      input.senderLabel ?? null,
    ],
  );
  const row = res.rows[0];
  if (!row) throw new Error("addOmniMessage: no row returned");
  return mapOmniMessage(row);
}

export async function listOmniMessages(
  db: Queryable,
  tenantId: string,
  conversationId: string,
  limit = 100,
): Promise<OmniMessageRecord[]> {
  const res = await db.query<OmniMessageRow>(
    `SELECT ${OMNI_MESSAGE_COLUMNS} FROM omnichannel_messages
     WHERE tenant_id = $1 AND conversation_id = $2
     ORDER BY created_at ASC
     LIMIT $3::int`,
    [tenantId, conversationId, limit],
  );
  return res.rows.map(mapOmniMessage);
}
