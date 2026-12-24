import type { Queryable } from "../client.js";

export type WebhookSubscriptionType = "webhook" | "slack_webhook";
export type OutboundDeliveryStatus =
  | "pending"
  | "delivered"
  | "failed"
  | "dead_letter";

/** Public subscription shape: never carries the signing secret. */
export interface WebhookSubscriptionRecord {
  id: string;
  tenantId: string;
  name: string | null;
  url: string;
  type: WebhookSubscriptionType;
  events: string[];
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Internal shape used by the dispatcher only. */
export interface WebhookSubscriptionInternal extends WebhookSubscriptionRecord {
  secret: string;
}

interface SubscriptionRow {
  id: string;
  tenant_id: string;
  name: string | null;
  url: string;
  type: WebhookSubscriptionType;
  events: string[];
  secret: string;
  active: boolean;
  created_at: Date;
  updated_at: Date;
}

function mapSubscription(row: SubscriptionRow): WebhookSubscriptionRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    name: row.name,
    url: row.url,
    type: row.type,
    events: row.events ?? [],
    active: row.active,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

function mapSubscriptionInternal(row: SubscriptionRow): WebhookSubscriptionInternal {
  return { ...mapSubscription(row), secret: row.secret };
}

const SUBSCRIPTION_COLUMNS =
  "id, tenant_id, name, url, type, events, secret, active, created_at, updated_at";

export async function createWebhookSubscription(
  db: Queryable,
  input: {
    tenantId: string;
    name?: string | null;
    url: string;
    type: WebhookSubscriptionType;
    events: string[];
    secret: string;
  },
): Promise<WebhookSubscriptionInternal> {
  const res = await db.query<SubscriptionRow>(
    `INSERT INTO webhook_subscriptions (tenant_id, name, url, type, events, secret)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING ${SUBSCRIPTION_COLUMNS}`,
    [
      input.tenantId,
      input.name ?? null,
      input.url,
      input.type,
      input.events,
      input.secret,
    ],
  );
  const row = res.rows[0];
  if (!row) throw new Error("createWebhookSubscription: no row returned");
  return mapSubscriptionInternal(row);
}

export async function listWebhookSubscriptions(
  db: Queryable,
  tenantId: string,
): Promise<WebhookSubscriptionRecord[]> {
  const res = await db.query<SubscriptionRow>(
    `SELECT ${SUBSCRIPTION_COLUMNS} FROM webhook_subscriptions
     WHERE tenant_id = $1 ORDER BY created_at DESC`,
    [tenantId],
  );
  return res.rows.map(mapSubscription);
}

/** Active subscriptions matching `eventType` (empty events list = all events). */
export async function listActiveSubscriptionsForEvent(
  db: Queryable,
  tenantId: string,
  eventType: string,
): Promise<WebhookSubscriptionInternal[]> {
  const res = await db.query<SubscriptionRow>(
    `SELECT ${SUBSCRIPTION_COLUMNS} FROM webhook_subscriptions
     WHERE tenant_id = $1 AND active = true
       AND (cardinality(events) = 0 OR $2 = ANY(events))`,
    [tenantId, eventType],
  );
  return res.rows.map(mapSubscriptionInternal);
}

export async function deactivateWebhookSubscription(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<boolean> {
  const res = await db.query(
    `UPDATE webhook_subscriptions SET active = false, updated_at = now()
     WHERE tenant_id = $1 AND id = $2 AND active = true`,
    [tenantId, id],
  );
  return (res.rowCount ?? 0) > 0;
}

export interface OutboundDeliveryRecord {
  id: string;
  tenantId: string;
  subscriptionId: string;
  eventType: string;
  payload: unknown;
  status: OutboundDeliveryStatus;
  attempts: number;
  maxAttempts: number;
  lastError: string | null;
  lastStatusCode: number | null;
  idempotencyKey: string;
  createdAt: string;
  updatedAt: string;
  deliveredAt: string | null;
}

interface DeliveryRow {
  id: string;
  tenant_id: string;
  subscription_id: string;
  event_type: string;
  payload: unknown;
  status: OutboundDeliveryStatus;
  attempts: number;
  max_attempts: number;
  last_error: string | null;
  last_status_code: number | null;
  idempotency_key: string;
  created_at: Date;
  updated_at: Date;
  delivered_at: Date | null;
}

function mapDelivery(row: DeliveryRow): OutboundDeliveryRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    subscriptionId: row.subscription_id,
    eventType: row.event_type,
    payload: row.payload,
    status: row.status,
    attempts: row.attempts,
    maxAttempts: row.max_attempts,
    lastError: row.last_error,
    lastStatusCode: row.last_status_code,
    idempotencyKey: row.idempotency_key,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
    deliveredAt: row.delivered_at ? row.delivered_at.toISOString() : null,
  };
}

const DELIVERY_COLUMNS =
  "id, tenant_id, subscription_id, event_type, payload, status, attempts, max_attempts, last_error, last_status_code, idempotency_key, created_at, updated_at, delivered_at";

/** Idempotent insert; returns null when the key already exists. */
export async function createOutboundDelivery(
  db: Queryable,
  input: {
    tenantId: string;
    subscriptionId: string;
    eventType: string;
    payload: unknown;
    idempotencyKey: string;
    maxAttempts?: number;
  },
): Promise<OutboundDeliveryRecord | null> {
  const res = await db.query<DeliveryRow>(
    `INSERT INTO outbound_deliveries
       (tenant_id, subscription_id, event_type, payload, idempotency_key, max_attempts)
     VALUES ($1, $2, $3, $4::jsonb, $5, $6)
     ON CONFLICT (tenant_id, idempotency_key) DO NOTHING
     RETURNING ${DELIVERY_COLUMNS}`,
    [
      input.tenantId,
      input.subscriptionId,
      input.eventType,
      JSON.stringify(input.payload ?? {}),
      input.idempotencyKey,
      input.maxAttempts ?? 3,
    ],
  );
  const row = res.rows[0];
  return row ? mapDelivery(row) : null;
}

export async function getOutboundDelivery(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<OutboundDeliveryRecord | null> {
  const res = await db.query<DeliveryRow>(
    `SELECT ${DELIVERY_COLUMNS} FROM outbound_deliveries
     WHERE tenant_id = $1 AND id = $2`,
    [tenantId, id],
  );
  const row = res.rows[0];
  return row ? mapDelivery(row) : null;
}

export async function listOutboundDeliveries(
  db: Queryable,
  tenantId: string,
  options: { status?: OutboundDeliveryStatus; limit?: number; offset?: number } = {},
): Promise<OutboundDeliveryRecord[]> {
  const params: unknown[] = [tenantId];
  let where = "tenant_id = $1";
  if (options.status) {
    params.push(options.status);
    where += ` AND status = $${params.length}`;
  }
  params.push(options.limit ?? 50);
  const limitParam = `$${params.length}`;
  params.push(options.offset ?? 0);
  const offsetParam = `$${params.length}`;
  const res = await db.query<DeliveryRow>(
    `SELECT ${DELIVERY_COLUMNS} FROM outbound_deliveries
     WHERE ${where}
     ORDER BY created_at DESC
     LIMIT ${limitParam} OFFSET ${offsetParam}`,
    params,
  );
  return res.rows.map(mapDelivery);
}

export async function updateOutboundDeliveryAttempt(
  db: Queryable,
  tenantId: string,
  id: string,
  update: {
    status: OutboundDeliveryStatus;
    attempts: number;
    lastError?: string | null;
    lastStatusCode?: number | null;
    delivered?: boolean;
  },
): Promise<void> {
  await db.query(
    `UPDATE outbound_deliveries
     SET status = $3, attempts = $4, last_error = $5, last_status_code = $6,
         updated_at = now(),
         delivered_at = CASE WHEN $7 THEN now() ELSE delivered_at END
     WHERE tenant_id = $1 AND id = $2`,
    [
      tenantId,
      id,
      update.status,
      update.attempts,
      update.lastError ?? null,
      update.lastStatusCode ?? null,
      update.delivered ?? false,
    ],
  );
}

/** Deliveries awaiting (re)try: pending or failed with attempts remaining. */
export async function listRetryableDeliveries(
  db: Queryable,
  tenantId: string,
  limit = 20,
): Promise<OutboundDeliveryRecord[]> {
  const res = await db.query<DeliveryRow>(
    `SELECT ${DELIVERY_COLUMNS} FROM outbound_deliveries
     WHERE tenant_id = $1 AND status IN ('pending', 'failed') AND attempts < max_attempts
     ORDER BY created_at ASC
     LIMIT $2::int`,
    [tenantId, limit],
  );
  return res.rows.map(mapDelivery);
}

export async function getWebhookSubscriptionInternal(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<WebhookSubscriptionInternal | null> {
  const res = await db.query<SubscriptionRow>(
    `SELECT ${SUBSCRIPTION_COLUMNS} FROM webhook_subscriptions
     WHERE tenant_id = $1 AND id = $2`,
    [tenantId, id],
  );
  const row = res.rows[0];
  return row ? mapSubscriptionInternal(row) : null;
}
