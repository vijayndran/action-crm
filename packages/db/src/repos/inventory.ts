import type { Queryable } from "../client.js";

export type InventoryReason = "sale" | "purchase" | "adjustment" | "return";

export interface InventoryMovementRecord {
  id: string;
  tenantId: string;
  productId: string;
  changeQty: number;
  reason: InventoryReason;
  referenceType: string | null;
  referenceId: string | null;
  note: string | null;
  createdBy: string | null;
  createdAt: string;
}

const MOVEMENT_COLUMNS =
  "id, tenant_id, product_id, change_qty, reason, reference_type, reference_id, note, created_by, created_at";

/**
 * Apply a stock change atomically: updates products.stock_quantity and
 * appends a ledger movement. Returns the new quantity, or null when the
 * product does not exist. Throws when stock would go negative, unless
 * allowNegative is set (order fulfillment: untracked/backordered products
 * may go negative rather than blocking fulfillment).
 */
export async function recordStockMovement(
  db: Queryable,
  input: {
    tenantId: string;
    productId: string;
    delta: number;
    reason: InventoryReason;
    referenceType?: string | null;
    referenceId?: string | null;
    note?: string | null;
    createdBy?: string | null;
    allowNegative?: boolean;
  },
): Promise<number | null> {
  const upd = await db.query<{ stock_quantity: number }>(
    `UPDATE products SET stock_quantity = stock_quantity + $3
     WHERE tenant_id = $1 AND id = $2 AND ($4 OR stock_quantity + $3 >= 0)
     RETURNING stock_quantity`,
    [input.tenantId, input.productId, input.delta, input.allowNegative ?? false],
  );
  const row = upd.rows[0];
  if (!row) {
    const exists = await db.query<{ id: string }>(
      "SELECT id FROM products WHERE tenant_id = $1 AND id = $2",
      [input.tenantId, input.productId],
    );
    if (!exists.rows[0]) return null;
    throw Object.assign(new Error("insufficient stock"), { statusCode: 409 });
  }
  await db.query(
    `INSERT INTO inventory_movements
       (tenant_id, product_id, change_qty, reason, reference_type, reference_id, note, created_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [
      input.tenantId,
      input.productId,
      input.delta,
      input.reason,
      input.referenceType ?? null,
      input.referenceId ?? null,
      input.note ?? null,
      input.createdBy ?? null,
    ],
  );
  return row.stock_quantity;
}

export async function listInventoryMovements(
  db: Queryable,
  tenantId: string,
  productId: string,
  limit = 50,
): Promise<InventoryMovementRecord[]> {
  const res = await db.query<{
    id: string; tenant_id: string; product_id: string; change_qty: number;
    reason: InventoryReason; reference_type: string | null; reference_id: string | null;
    note: string | null; created_by: string | null; created_at: Date;
  }>(
    `SELECT ${MOVEMENT_COLUMNS} FROM inventory_movements
     WHERE tenant_id = $1 AND product_id = $2
     ORDER BY created_at DESC LIMIT $3::int`,
    [tenantId, productId, limit],
  );
  return res.rows.map((r) => ({
    id: r.id,
    tenantId: r.tenant_id,
    productId: r.product_id,
    changeQty: r.change_qty,
    reason: r.reason,
    referenceType: r.reference_type,
    referenceId: r.reference_id,
    note: r.note,
    createdBy: r.created_by,
    createdAt: r.created_at.toISOString(),
  }));
}
