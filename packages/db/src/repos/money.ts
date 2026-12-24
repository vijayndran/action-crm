import type { Queryable } from "../client.js";

function num(v: string | number | null): number {
  return v === null ? 0 : Number(v);
}
function round2(v: number): number {
  return Math.round(v * 100) / 100;
}

// ---- Products ---------------------------------------------------------------
export interface ProductRecord {
  id: string;
  tenantId: string;
  sku: string;
  name: string;
  unitPriceUsd: number;
  stockQuantity: number;
  active: boolean;
  createdAt: string;
}

interface ProductRow {
  id: string;
  tenant_id: string;
  sku: string;
  name: string;
  unit_price_usd: string;
  stock_quantity: number;
  active: boolean;
  created_at: Date;
}

function mapProduct(row: ProductRow): ProductRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    sku: row.sku,
    name: row.name,
    unitPriceUsd: num(row.unit_price_usd),
    stockQuantity: row.stock_quantity ?? 0,
    active: row.active,
    createdAt: row.created_at.toISOString(),
  };
}

const PRODUCT_COLUMNS =
  "id, tenant_id, sku, name, unit_price_usd, stock_quantity, active, created_at";

export async function createProduct(
  db: Queryable,
  input: { tenantId: string; sku: string; name: string; unitPriceUsd: number },
): Promise<ProductRecord> {
  const res = await db.query<ProductRow>(
    `INSERT INTO products (tenant_id, sku, name, unit_price_usd)
     VALUES ($1, $2, $3, $4)
     RETURNING ${PRODUCT_COLUMNS}`,
    [input.tenantId, input.sku, input.name, input.unitPriceUsd],
  );
  const row = res.rows[0];
  if (!row) throw new Error("createProduct: no row returned");
  return mapProduct(row);
}

export async function listProducts(
  db: Queryable,
  tenantId: string,
): Promise<ProductRecord[]> {
  const res = await db.query<ProductRow>(
    `SELECT ${PRODUCT_COLUMNS} FROM products
     WHERE tenant_id = $1 AND active = true
     ORDER BY name ASC`,
    [tenantId],
  );
  return res.rows.map(mapProduct);
}

export async function getProductById(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<ProductRecord | null> {
  const res = await db.query<ProductRow>(
    `SELECT ${PRODUCT_COLUMNS} FROM products WHERE tenant_id = $1 AND id = $2`,
    [tenantId, id],
  );
  const row = res.rows[0];
  return row ? mapProduct(row) : null;
}

// ---- Orders -----------------------------------------------------------------
export type OrderStatus =
  | "draft"
  | "confirmed"
  | "paid"
  | "fulfilled"
  | "cancelled"
  | "refunded";

export interface OrderLineInput {
  productId: string;
  qty: number;
}

export interface OrderRecord {
  id: string;
  tenantId: string;
  accountId: string;
  dealId: string | null;
  status: OrderStatus;
  totalUsd: number;
  currency: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderLineRecord {
  id: string;
  orderId: string;
  productId: string | null;
  sku: string;
  qty: number;
  unitPriceUsd: number;
  lineTotalUsd: number;
}

interface OrderRow {
  id: string;
  tenant_id: string;
  account_id: string;
  deal_id: string | null;
  status: OrderStatus;
  total_usd: string;
  currency: string;
  created_at: Date;
  updated_at: Date;
}

interface OrderLineRow {
  id: string;
  order_id: string;
  product_id: string | null;
  sku: string;
  qty: number;
  unit_price_usd: string;
  line_total_usd: string;
}

function mapOrder(row: OrderRow): OrderRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    accountId: row.account_id,
    dealId: row.deal_id,
    status: row.status,
    totalUsd: num(row.total_usd),
    currency: row.currency,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

function mapLine(row: OrderLineRow): OrderLineRecord {
  return {
    id: row.id,
    orderId: row.order_id,
    productId: row.product_id,
    sku: row.sku,
    qty: row.qty,
    unitPriceUsd: num(row.unit_price_usd),
    lineTotalUsd: num(row.line_total_usd),
  };
}

const ORDER_COLUMNS =
  "id, tenant_id, account_id, deal_id, status, total_usd, currency, created_at, updated_at";

/**
 * Create an order with server-computed totals from catalog prices.
 * Caller supplies a tenant transaction client (withTenant).
 */
export async function createOrder(
  db: Queryable,
  input: {
    tenantId: string;
    accountId: string;
    dealId?: string | null;
    lines: OrderLineInput[];
  },
): Promise<{ order: OrderRecord; lines: OrderLineRecord[] }> {
  const priced: { product: ProductRecord; qty: number; lineTotal: number }[] = [];
  let total = 0;
  for (const line of input.lines) {
    const product = await getProductById(db, input.tenantId, line.productId);
    if (!product || !product.active) {
      throw new Error(`product not found or inactive: ${line.productId}`);
    }
    const lineTotal = round2(product.unitPriceUsd * line.qty);
    total += lineTotal;
    priced.push({ product, qty: line.qty, lineTotal });
  }
  total = round2(total);

  const res = await db.query<OrderRow>(
    `INSERT INTO orders (tenant_id, account_id, deal_id, status, total_usd)
     VALUES ($1, $2, $3, 'confirmed', $4)
     RETURNING ${ORDER_COLUMNS}`,
    [input.tenantId, input.accountId, input.dealId ?? null, total],
  );
  const orderRow = res.rows[0];
  if (!orderRow) throw new Error("createOrder: no row returned");
  const order = mapOrder(orderRow);

  const lines: OrderLineRecord[] = [];
  for (const p of priced) {
    const lr = await db.query<OrderLineRow>(
      `INSERT INTO order_lines (tenant_id, order_id, product_id, sku, qty, unit_price_usd, line_total_usd)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, order_id, product_id, sku, qty, unit_price_usd, line_total_usd`,
      [
        input.tenantId,
        order.id,
        p.product.id,
        p.product.sku,
        p.qty,
        p.product.unitPriceUsd,
        p.lineTotal,
      ],
    );
    const row = lr.rows[0];
    if (row) lines.push(mapLine(row));
  }
  return { order, lines };
}

export async function listOrders(
  db: Queryable,
  tenantId: string,
  limit = 100,
): Promise<OrderRecord[]> {
  const res = await db.query<OrderRow>(
    `SELECT ${ORDER_COLUMNS} FROM orders
     WHERE tenant_id = $1
     ORDER BY created_at DESC
     LIMIT $2::int`,
    [tenantId, limit],
  );
  return res.rows.map(mapOrder);
}

export async function getOrder(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<{ order: OrderRecord; lines: OrderLineRecord[] } | null> {
  const res = await db.query<OrderRow>(
    `SELECT ${ORDER_COLUMNS} FROM orders WHERE tenant_id = $1 AND id = $2`,
    [tenantId, id],
  );
  const row = res.rows[0];
  if (!row) return null;
  const linesRes = await db.query<OrderLineRow>(
    `SELECT id, order_id, product_id, sku, qty, unit_price_usd, line_total_usd
     FROM order_lines WHERE tenant_id = $1 AND order_id = $2 ORDER BY created_at ASC`,
    [tenantId, id],
  );
  return { order: mapOrder(row), lines: linesRes.rows.map(mapLine) };
}

export async function setOrderStatus(
  db: Queryable,
  tenantId: string,
  id: string,
  status: OrderStatus,
): Promise<OrderRecord | null> {
  const res = await db.query<OrderRow>(
    `UPDATE orders SET status = $3, updated_at = now()
     WHERE tenant_id = $1 AND id = $2
     RETURNING ${ORDER_COLUMNS}`,
    [tenantId, id, status],
  );
  const row = res.rows[0];
  return row ? mapOrder(row) : null;
}

// ---- Invoices ---------------------------------------------------------------
export type InvoiceStatus = "draft" | "sent" | "paid" | "void";

export interface InvoiceRecord {
  id: string;
  tenantId: string;
  orderId: string;
  number: string;
  status: InvoiceStatus;
  totalUsd: number;
  dueDate: string | null;
  createdAt: string;
}

interface InvoiceRow {
  id: string;
  tenant_id: string;
  order_id: string;
  number: string;
  status: InvoiceStatus;
  total_usd: string;
  due_date: Date | null;
  created_at: Date;
}

function mapInvoice(row: InvoiceRow): InvoiceRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    orderId: row.order_id,
    number: row.number,
    status: row.status,
    totalUsd: num(row.total_usd),
    dueDate: row.due_date ? row.due_date.toISOString().slice(0, 10) : null,
    createdAt: row.created_at.toISOString(),
  };
}

const INVOICE_COLUMNS =
  "id, tenant_id, order_id, number, status, total_usd, due_date, created_at";

export async function createInvoice(
  db: Queryable,
  input: { tenantId: string; orderId: string; dueDate?: string | null },
): Promise<InvoiceRecord> {
  const orderRes = await db.query<OrderRow>(
    `SELECT ${ORDER_COLUMNS} FROM orders WHERE tenant_id = $1 AND id = $2`,
    [input.tenantId, input.orderId],
  );
  const orderRow = orderRes.rows[0];
  if (!orderRow) throw new Error("order not found");
  const order = mapOrder(orderRow);

  const res = await db.query<InvoiceRow & { seq: string }>(
    `INSERT INTO invoices (tenant_id, order_id, number, total_usd, due_date)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING ${INVOICE_COLUMNS}, seq::text AS seq`,
    [
      input.tenantId,
      input.orderId,
      "PENDING",
      order.totalUsd,
      input.dueDate ?? null,
    ],
  );
  const row = res.rows[0];
  if (!row) throw new Error("createInvoice: no row returned");
  const number = `INV-${String(Number(row.seq)).padStart(4, "0")}`;
  const updated = await db.query<InvoiceRow>(
    `UPDATE invoices SET number = $3 WHERE tenant_id = $1 AND id = $2
     RETURNING ${INVOICE_COLUMNS}`,
    [input.tenantId, row.id, number],
  );
  const finalRow = updated.rows[0];
  if (!finalRow) throw new Error("createInvoice: update failed");
  return mapInvoice(finalRow);
}

export async function listInvoices(
  db: Queryable,
  tenantId: string,
  limit = 100,
): Promise<InvoiceRecord[]> {
  const res = await db.query<InvoiceRow>(
    `SELECT ${INVOICE_COLUMNS} FROM invoices
     WHERE tenant_id = $1
     ORDER BY created_at DESC
     LIMIT $2::int`,
    [tenantId, limit],
  );
  return res.rows.map(mapInvoice);
}

export async function getInvoice(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<InvoiceRecord | null> {
  const res = await db.query<InvoiceRow>(
    `SELECT ${INVOICE_COLUMNS} FROM invoices WHERE tenant_id = $1 AND id = $2`,
    [tenantId, id],
  );
  const row = res.rows[0];
  return row ? mapInvoice(row) : null;
}

export async function setInvoiceStatus(
  db: Queryable,
  tenantId: string,
  id: string,
  status: InvoiceStatus,
): Promise<InvoiceRecord | null> {
  const res = await db.query<InvoiceRow>(
    `UPDATE invoices SET status = $3
     WHERE tenant_id = $1 AND id = $2
     RETURNING ${INVOICE_COLUMNS}`,
    [tenantId, id, status],
  );
  const row = res.rows[0];
  return row ? mapInvoice(row) : null;
}

// ---- Payments & refunds -----------------------------------------------------
export type PaymentStatus = "pending" | "succeeded" | "failed" | "refunded";

export interface PaymentRecord {
  id: string;
  tenantId: string;
  invoiceId: string | null;
  orderId: string | null;
  gateway: string;
  gatewayRef: string;
  amountUsd: number;
  method: string;
  status: PaymentStatus;
  createdAt: string;
}

interface PaymentRow {
  id: string;
  tenant_id: string;
  invoice_id: string | null;
  order_id: string | null;
  gateway: string;
  gateway_ref: string;
  amount_usd: string;
  method: string;
  status: PaymentStatus;
  created_at: Date;
}

function mapPayment(row: PaymentRow): PaymentRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    invoiceId: row.invoice_id,
    orderId: row.order_id,
    gateway: row.gateway,
    gatewayRef: row.gateway_ref,
    amountUsd: num(row.amount_usd),
    method: row.method,
    status: row.status,
    createdAt: row.created_at.toISOString(),
  };
}

const PAYMENT_COLUMNS =
  "id, tenant_id, invoice_id, order_id, gateway, gateway_ref, amount_usd, method, status, created_at";

export async function createPayment(
  db: Queryable,
  input: {
    tenantId: string;
    invoiceId?: string | null;
    orderId?: string | null;
    gateway: string;
    gatewayRef: string;
    amountUsd: number;
    method?: string;
  },
): Promise<PaymentRecord> {
  const res = await db.query<PaymentRow>(
    `INSERT INTO payments (tenant_id, invoice_id, order_id, gateway, gateway_ref, amount_usd, method)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING ${PAYMENT_COLUMNS}`,
    [
      input.tenantId,
      input.invoiceId ?? null,
      input.orderId ?? null,
      input.gateway,
      input.gatewayRef,
      input.amountUsd,
      input.method ?? "card",
    ],
  );
  const row = res.rows[0];
  if (!row) throw new Error("createPayment: no row returned");
  return mapPayment(row);
}

export async function getPayment(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<PaymentRecord | null> {
  const res = await db.query<PaymentRow>(
    `SELECT ${PAYMENT_COLUMNS} FROM payments WHERE tenant_id = $1 AND id = $2`,
    [tenantId, id],
  );
  const row = res.rows[0];
  return row ? mapPayment(row) : null;
}

/** Pre-auth webhook lookup (admin connection): find payment + tenant by gateway ref. */
export async function getPaymentByGatewayRef(
  db: Queryable,
  gateway: string,
  gatewayRef: string,
): Promise<PaymentRecord | null> {
  const res = await db.query<PaymentRow>(
    `SELECT ${PAYMENT_COLUMNS} FROM payments WHERE gateway = $1 AND gateway_ref = $2`,
    [gateway, gatewayRef],
  );
  const row = res.rows[0];
  return row ? mapPayment(row) : null;
}

export async function setPaymentStatus(
  db: Queryable,
  tenantId: string,
  id: string,
  status: PaymentStatus,
): Promise<PaymentRecord | null> {
  const res = await db.query<PaymentRow>(
    `UPDATE payments SET status = $3
     WHERE tenant_id = $1 AND id = $2
     RETURNING ${PAYMENT_COLUMNS}`,
    [tenantId, id, status],
  );
  const row = res.rows[0];
  return row ? mapPayment(row) : null;
}

export async function latestSucceededPaymentForInvoice(
  db: Queryable,
  tenantId: string,
  invoiceId: string,
): Promise<PaymentRecord | null> {
  const res = await db.query<PaymentRow>(
    `SELECT ${PAYMENT_COLUMNS} FROM payments
     WHERE tenant_id = $1 AND invoice_id = $2 AND status = 'succeeded'
     ORDER BY created_at DESC LIMIT 1`,
    [tenantId, invoiceId],
  );
  const row = res.rows[0];
  return row ? mapPayment(row) : null;
}

export interface RefundRecord {
  id: string;
  tenantId: string;
  paymentId: string;
  gatewayRef: string | null;
  amountUsd: number;
  reason: string | null;
  status: string;
  createdAt: string;
}

interface RefundRow {
  id: string;
  tenant_id: string;
  payment_id: string;
  gateway_ref: string | null;
  amount_usd: string;
  reason: string | null;
  status: string;
  created_at: Date;
}

function mapRefund(row: RefundRow): RefundRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    paymentId: row.payment_id,
    gatewayRef: row.gateway_ref,
    amountUsd: num(row.amount_usd),
    reason: row.reason,
    status: row.status,
    createdAt: row.created_at.toISOString(),
  };
}

export async function createRefund(
  db: Queryable,
  input: {
    tenantId: string;
    paymentId: string;
    gatewayRef?: string | null;
    amountUsd: number;
    reason?: string | null;
  },
): Promise<RefundRecord> {
  const res = await db.query<RefundRow>(
    `INSERT INTO refunds (tenant_id, payment_id, gateway_ref, amount_usd, reason)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, tenant_id, payment_id, gateway_ref, amount_usd, reason, status, created_at`,
    [
      input.tenantId,
      input.paymentId,
      input.gatewayRef ?? null,
      input.amountUsd,
      input.reason ?? null,
    ],
  );
  const row = res.rows[0];
  if (!row) throw new Error("createRefund: no row returned");
  return mapRefund(row);
}

export async function sumRefundsForPayment(
  db: Queryable,
  tenantId: string,
  paymentId: string,
): Promise<number> {
  const res = await db.query<{ total: string }>(
    `SELECT COALESCE(sum(amount_usd), 0)::text AS total
     FROM refunds WHERE tenant_id = $1 AND payment_id = $2 AND status = 'succeeded'`,
    [tenantId, paymentId],
  );
  return Number(res.rows[0]?.total ?? 0);
}
