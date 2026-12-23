import type { Queryable } from "../client.js";

export type ShipmentStatus = "packed" | "shipped" | "delivered" | "returned";

export interface ShipmentRecord {
  id: string;
  tenantId: string;
  orderId: string;
  status: ShipmentStatus;
  carrier: string | null;
  trackingRef: string | null;
  note: string | null;
  packedAt: string;
  shippedAt: string | null;
  deliveredAt: string | null;
  createdAt: string;
  updatedAt: string;
}

interface ShipmentRow {
  id: string;
  tenant_id: string;
  order_id: string;
  status: ShipmentStatus;
  carrier: string | null;
  tracking_ref: string | null;
  note: string | null;
  packed_at: Date;
  shipped_at: Date | null;
  delivered_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

function mapShipment(row: ShipmentRow): ShipmentRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    orderId: row.order_id,
    status: row.status,
    carrier: row.carrier,
    trackingRef: row.tracking_ref,
    note: row.note,
    packedAt: row.packed_at.toISOString(),
    shippedAt: row.shipped_at ? row.shipped_at.toISOString() : null,
    deliveredAt: row.delivered_at ? row.delivered_at.toISOString() : null,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

const SHIPMENT_COLUMNS =
  "id, tenant_id, order_id, status, carrier, tracking_ref, note, packed_at, shipped_at, delivered_at, created_at, updated_at";

export async function createShipment(
  db: Queryable,
  input: {
    tenantId: string;
    orderId: string;
    carrier?: string | null;
    trackingRef?: string | null;
    note?: string | null;
  },
): Promise<ShipmentRecord> {
  const res = await db.query<ShipmentRow>(
    `INSERT INTO shipments (tenant_id, order_id, carrier, tracking_ref, note)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING ${SHIPMENT_COLUMNS}`,
    [
      input.tenantId,
      input.orderId,
      input.carrier ?? null,
      input.trackingRef ?? null,
      input.note ?? null,
    ],
  );
  const row = res.rows[0];
  if (!row) throw new Error("createShipment: no row returned");
  return mapShipment(row);
}

export async function listShipmentsForOrder(
  db: Queryable,
  tenantId: string,
  orderId: string,
): Promise<ShipmentRecord[]> {
  const res = await db.query<ShipmentRow>(
    `SELECT ${SHIPMENT_COLUMNS} FROM shipments
     WHERE tenant_id = $1 AND order_id = $2
     ORDER BY created_at ASC`,
    [tenantId, orderId],
  );
  return res.rows.map(mapShipment);
}

export async function getShipment(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<ShipmentRecord | null> {
  const res = await db.query<ShipmentRow>(
    `SELECT ${SHIPMENT_COLUMNS} FROM shipments WHERE tenant_id = $1 AND id = $2`,
    [tenantId, id],
  );
  const row = res.rows[0];
  return row ? mapShipment(row) : null;
}

const TRANSITIONS: Record<ShipmentStatus, ShipmentStatus[]> = {
  packed: ["shipped", "returned"],
  shipped: ["delivered", "returned"],
  delivered: ["returned"],
  returned: [],
};

export function canTransition(
  from: ShipmentStatus,
  to: ShipmentStatus,
): boolean {
  return TRANSITIONS[from].includes(to);
}

export async function setShipmentStatus(
  db: Queryable,
  tenantId: string,
  id: string,
  status: ShipmentStatus,
): Promise<ShipmentRecord | null> {
  const stamp =
    status === "shipped"
      ? "shipped_at = now(),"
      : status === "delivered"
        ? "delivered_at = now(),"
        : "";
  const res = await db.query<ShipmentRow>(
    `UPDATE shipments SET status = $3, ${stamp} updated_at = now()
     WHERE tenant_id = $1 AND id = $2
     RETURNING ${SHIPMENT_COLUMNS}`,
    [tenantId, id, status],
  );
  const row = res.rows[0];
  return row ? mapShipment(row) : null;
}
