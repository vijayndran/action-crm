import type { Queryable } from "../client.js";

export interface PartRecord {
  id: string;
  tenantId: string;
  sku: string;
  name: string;
  quantity: number;
  unitPriceUsd: number;
  active: boolean;
  createdAt: string;
}

interface PartRow {
  id: string;
  tenant_id: string;
  sku: string;
  name: string;
  quantity: number;
  unit_price_usd: string | number;
  active: boolean;
  created_at: Date;
}

function mapPart(row: PartRow): PartRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    sku: row.sku,
    name: row.name,
    quantity: row.quantity,
    unitPriceUsd: Number(row.unit_price_usd),
    active: row.active,
    createdAt: row.created_at.toISOString(),
  };
}

const PART_COLUMNS = "id, tenant_id, sku, name, quantity, unit_price_usd, active, created_at";

export async function createPart(
  db: Queryable,
  input: { tenantId: string; sku: string; name: string; quantity?: number; unitPriceUsd?: number },
): Promise<PartRecord | null> {
  const res = await db.query<PartRow>(
    `INSERT INTO parts (tenant_id, sku, name, quantity, unit_price_usd)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (tenant_id, sku) DO NOTHING
     RETURNING ${PART_COLUMNS}`,
    [input.tenantId, input.sku, input.name, input.quantity ?? 0, input.unitPriceUsd ?? 0],
  );
  const row = res.rows[0];
  return row ? mapPart(row) : null;
}

export async function listParts(db: Queryable, tenantId: string): Promise<PartRecord[]> {
  const res = await db.query<PartRow>(
    `SELECT ${PART_COLUMNS} FROM parts WHERE tenant_id = $1 ORDER BY sku`,
    [tenantId],
  );
  return res.rows.map(mapPart);
}

export async function getPart(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<PartRecord | null> {
  const res = await db.query<PartRow>(
    `SELECT ${PART_COLUMNS} FROM parts WHERE tenant_id = $1 AND id = $2`,
    [tenantId, id],
  );
  const row = res.rows[0];
  return row ? mapPart(row) : null;
}

export async function adjustPartQuantity(
  db: Queryable,
  tenantId: string,
  id: string,
  quantity: number,
): Promise<PartRecord | null> {
  const res = await db.query<PartRow>(
    `UPDATE parts SET quantity = $3, updated_at = now()
     WHERE tenant_id = $1 AND id = $2
     RETURNING ${PART_COLUMNS}`,
    [tenantId, id, quantity],
  );
  const row = res.rows[0];
  return row ? mapPart(row) : null;
}

export interface WorkOrderPartRecord {
  id: string;
  tenantId: string;
  workOrderId: string;
  partId: string;
  sku: string;
  name: string;
  quantity: number;
}

export async function attachPartToWorkOrder(
  db: Queryable,
  input: { tenantId: string; workOrderId: string; partId: string; quantity: number },
): Promise<WorkOrderPartRecord> {
  const res = await db.query<{
    id: string; tenant_id: string; work_order_id: string; part_id: string;
    quantity: number; sku: string; name: string;
  }>(
    `INSERT INTO work_order_parts (tenant_id, work_order_id, part_id, quantity)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (tenant_id, work_order_id, part_id)
     DO UPDATE SET quantity = work_order_parts.quantity + EXCLUDED.quantity
     RETURNING id, tenant_id, work_order_id, part_id, quantity,
       (SELECT sku FROM parts WHERE id = $3) AS sku,
       (SELECT name FROM parts WHERE id = $3) AS name`,
    [input.tenantId, input.workOrderId, input.partId, input.quantity],
  );
  const row = res.rows[0];
  if (!row) throw new Error("attachPartToWorkOrder: no row returned");
  return {
    id: row.id,
    tenantId: row.tenant_id,
    workOrderId: row.work_order_id,
    partId: row.part_id,
    sku: row.sku,
    name: row.name,
    quantity: row.quantity,
  };
}

export async function listWorkOrderParts(
  db: Queryable,
  tenantId: string,
  workOrderId: string,
): Promise<WorkOrderPartRecord[]> {
  const res = await db.query<{
    id: string; tenant_id: string; work_order_id: string; part_id: string;
    quantity: number; sku: string; name: string;
  }>(
    `SELECT w.id, w.tenant_id, w.work_order_id, w.part_id, w.quantity, p.sku, p.name
     FROM work_order_parts w JOIN parts p ON p.id = w.part_id
     WHERE w.tenant_id = $1 AND w.work_order_id = $2
     ORDER BY p.sku`,
    [tenantId, workOrderId],
  );
  return res.rows.map((r) => ({
    id: r.id,
    tenantId: r.tenant_id,
    workOrderId: r.work_order_id,
    partId: r.part_id,
    sku: r.sku,
    name: r.name,
    quantity: r.quantity,
  }));
}

/** Decrement stock for all parts on a work order. Caller must have checked availability. */
export async function deductWorkOrderParts(
  db: Queryable,
  tenantId: string,
  workOrderId: string,
): Promise<void> {
  await db.query(
    `UPDATE parts p SET quantity = p.quantity - w.quantity, updated_at = now()
     FROM work_order_parts w
     WHERE w.part_id = p.id AND w.tenant_id = $1 AND w.work_order_id = $2`,
    [tenantId, workOrderId],
  );
}
