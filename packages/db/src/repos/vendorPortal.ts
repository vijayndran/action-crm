import type { Queryable } from "../client.js";

export type VendorStatus = "pending" | "active" | "suspended";
export type VendorInvoiceStatus = "submitted" | "approved" | "paid" | "rejected";
export type PurchaseOrderStatus = "sent" | "acknowledged" | "shipped" | "invoiced" | "cancelled";

export interface VendorUserRecord {
  id: string;
  tenantId: string;
  email: string;
  companyName: string;
  contactName: string | null;
  role: string;
  status: VendorStatus;
  emailVerified: boolean;
  totpEnabled: boolean;
  createdAt: string;
}

export interface VendorSecurityRow extends VendorUserRecord {
  passwordHash: string;
  totpSecret: string | null;
  totpLastStep: number | null;
  resetExpiresAt: string | null;
}

interface VendorUserRow {
  id: string;
  tenant_id: string;
  email: string;
  password_hash: string;
  company_name: string;
  contact_name: string | null;
  role: string;
  status: VendorStatus;
  email_verified: boolean;
  totp_secret: string | null;
  totp_enabled: boolean;
  totp_last_step: number | null;
  reset_expires_at: Date | null;
  created_at: Date;
}

function mapVendorUser(row: VendorUserRow): VendorUserRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    email: row.email,
    companyName: row.company_name,
    contactName: row.contact_name,
    role: row.role,
    status: row.status,
    emailVerified: row.email_verified,
    totpEnabled: row.totp_enabled,
    createdAt: row.created_at.toISOString(),
  };
}

function mapVendorSecurity(row: VendorUserRow): VendorSecurityRow {
  return {
    ...mapVendorUser(row),
    passwordHash: row.password_hash,
    totpSecret: row.totp_secret,
    totpLastStep: row.totp_last_step,
    resetExpiresAt: row.reset_expires_at ? row.reset_expires_at.toISOString() : null,
  };
}

const VENDOR_COLUMNS =
  "id, tenant_id, email, password_hash, company_name, contact_name, role, status, email_verified, totp_secret, totp_enabled, totp_last_step, reset_expires_at, created_at";

export async function createVendorUser(
  db: Queryable,
  input: {
    tenantId: string; email: string; passwordHash: string; companyName: string;
    contactName?: string | null; verificationTokenHash?: string | null;
  },
): Promise<VendorUserRecord | null> {
  const res = await db.query<VendorUserRow>(
    `INSERT INTO vendor_users
       (tenant_id, email, password_hash, company_name, contact_name, email_verified, verification_token_hash)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     ON CONFLICT (tenant_id, email) DO NOTHING
     RETURNING ${VENDOR_COLUMNS}`,
    [
      input.tenantId, input.email, input.passwordHash, input.companyName, input.contactName ?? null,
      !input.verificationTokenHash, input.verificationTokenHash ?? null,
    ],
  );
  const row = res.rows[0];
  return row ? mapVendorUser(row) : null;
}

export async function findVendorSecurityByEmail(
  db: Queryable,
  tenantId: string,
  email: string,
): Promise<VendorSecurityRow | null> {
  const res = await db.query<VendorUserRow>(
    `SELECT ${VENDOR_COLUMNS} FROM vendor_users
     WHERE tenant_id = $1 AND lower(email) = lower($2)`,
    [tenantId, email],
  );
  const row = res.rows[0];
  return row ? mapVendorSecurity(row) : null;
}

/** Cross-tenant lookup by token hash (runs on the admin pool pre-tenant). */
export async function findVendorByTokenHash(
  db: Queryable,
  column: "reset_token_hash" | "verification_token_hash",
  tokenHash: string,
): Promise<VendorSecurityRow | null> {
  const res = await db.query<VendorUserRow>(
    `SELECT ${VENDOR_COLUMNS} FROM vendor_users WHERE ${column} = $1 LIMIT 1`,
    [tokenHash],
  );
  const row = res.rows[0];
  return row ? mapVendorSecurity(row) : null;
}

export async function updateVendorSecurity(
  db: Queryable,
  tenantId: string,
  id: string,
  patch: {
    passwordHash?: string;
    emailVerified?: boolean;
    verificationTokenHash?: string | null;
    resetTokenHash?: string | null;
    resetExpiresAt?: Date | null;
    totpSecret?: string | null;
    totpEnabled?: boolean;
    totpLastStep?: number | null;
  },
): Promise<VendorUserRecord | null> {
  const res = await db.query<VendorUserRow>(
    `UPDATE vendor_users SET
       password_hash = COALESCE($3, password_hash),
       email_verified = COALESCE($4, email_verified),
       verification_token_hash = CASE WHEN $5 THEN $6 ELSE verification_token_hash END,
       reset_token_hash = CASE WHEN $7 THEN $8 ELSE reset_token_hash END,
       reset_expires_at = CASE WHEN $9 THEN $10::timestamptz ELSE reset_expires_at END,
       totp_secret = CASE WHEN $11 THEN $12 ELSE totp_secret END,
       totp_enabled = COALESCE($13, totp_enabled),
       totp_last_step = CASE WHEN $14 THEN $15 ELSE totp_last_step END
     WHERE tenant_id = $1 AND id = $2
     RETURNING ${VENDOR_COLUMNS}`,
    [
      tenantId,
      id,
      patch.passwordHash ?? null,
      patch.emailVerified ?? null,
      patch.verificationTokenHash !== undefined,
      patch.verificationTokenHash ?? null,
      patch.resetTokenHash !== undefined,
      patch.resetTokenHash ?? null,
      patch.resetExpiresAt !== undefined,
      patch.resetExpiresAt ? patch.resetExpiresAt.toISOString() : null,
      patch.totpSecret !== undefined,
      patch.totpSecret ?? null,
      patch.totpEnabled ?? null,
      patch.totpLastStep !== undefined,
      patch.totpLastStep ?? null,
    ],
  );
  const row = res.rows[0];
  return row ? mapVendorUser(row) : null;
}

export async function findVendorByEmail(
  db: Queryable,
  tenantId: string,
  email: string,
): Promise<(VendorUserRecord & { passwordHash: string }) | null> {
  const res = await db.query<VendorUserRow>(
    `SELECT ${VENDOR_COLUMNS} FROM vendor_users
     WHERE tenant_id = $1 AND lower(email) = lower($2)`,
    [tenantId, email],
  );
  const row = res.rows[0];
  return row ? { ...mapVendorUser(row), passwordHash: row.password_hash } : null;
}

export async function getVendorUser(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<VendorUserRecord | null> {
  const res = await db.query<VendorUserRow>(
    `SELECT ${VENDOR_COLUMNS} FROM vendor_users WHERE tenant_id = $1 AND id = $2`,
    [tenantId, id],
  );
  const row = res.rows[0];
  return row ? mapVendorUser(row) : null;
}

export async function createVendorSession(
  db: Queryable,
  input: { tenantId: string; vendorUserId: string; tokenHash: string; expiresAt: Date },
): Promise<void> {
  await db.query(
    `INSERT INTO vendor_sessions (tenant_id, vendor_user_id, token_hash, expires_at)
     VALUES ($1, $2, $3, $4::timestamptz)`,
    [input.tenantId, input.vendorUserId, input.tokenHash, input.expiresAt.toISOString()],
  );
}

export async function findVendorSession(
  db: Queryable,
  tenantId: string,
  tokenHash: string,
): Promise<{ vendorUserId: string; expiresAt: string } | null> {
  const res = await db.query<{ vendor_user_id: string; expires_at: Date }>(
    `SELECT vendor_user_id, expires_at FROM vendor_sessions
     WHERE tenant_id = $1 AND token_hash = $2`,
    [tenantId, tokenHash],
  );
  const row = res.rows[0];
  return row ? { vendorUserId: row.vendor_user_id, expiresAt: row.expires_at.toISOString() } : null;
}

export async function deleteVendorSession(
  db: Queryable,
  tenantId: string,
  tokenHash: string,
): Promise<void> {
  await db.query("DELETE FROM vendor_sessions WHERE tenant_id = $1 AND token_hash = $2", [
    tenantId,
    tokenHash,
  ]);
}

export interface VendorCatalogProductRecord {
  id: string;
  tenantId: string;
  vendorUserId: string;
  sku: string;
  name: string;
  description: string | null;
  priceUsd: number;
  costUsd: number;
  currency: string;
  active: boolean;
  inventoryCount: number;
  pendingPriceUsd: number | null;
  updatedAt: string;
}

interface CatalogRow {
  id: string;
  tenant_id: string;
  vendor_user_id: string;
  sku: string;
  name: string;
  description: string | null;
  price_usd: string | number;
  cost_usd: string | number;
  currency: string;
  active: boolean;
  inventory_count: number;
  pending_price_usd: string | number | null;
  updated_at: Date;
}

function mapCatalog(row: CatalogRow): VendorCatalogProductRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    vendorUserId: row.vendor_user_id,
    sku: row.sku,
    name: row.name,
    description: row.description,
    priceUsd: Number(row.price_usd),
    costUsd: Number(row.cost_usd),
    currency: row.currency,
    active: row.active,
    inventoryCount: row.inventory_count,
    pendingPriceUsd: row.pending_price_usd === null ? null : Number(row.pending_price_usd),
    updatedAt: row.updated_at.toISOString(),
  };
}

const CATALOG_COLUMNS =
  "id, tenant_id, vendor_user_id, sku, name, description, price_usd, cost_usd, currency, active, inventory_count, pending_price_usd, updated_at";

export async function createVendorCatalogProduct(
  db: Queryable,
  input: {
    tenantId: string; vendorUserId: string; sku: string; name: string;
    description?: string | null; priceUsd: number; costUsd?: number; currency?: string; inventoryCount?: number;
  },
): Promise<VendorCatalogProductRecord | null> {
  const res = await db.query<CatalogRow>(
    `INSERT INTO vendor_catalog_products
       (tenant_id, vendor_user_id, sku, name, description, price_usd, cost_usd, currency, inventory_count)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     ON CONFLICT (tenant_id, sku) DO NOTHING
     RETURNING ${CATALOG_COLUMNS}`,
    [
      input.tenantId, input.vendorUserId, input.sku, input.name,
      input.description ?? null, input.priceUsd, input.costUsd ?? 0,
      input.currency ?? "USD", input.inventoryCount ?? 0,
    ],
  );
  const row = res.rows[0];
  return row ? mapCatalog(row) : null;
}

export async function listVendorCatalog(
  db: Queryable,
  tenantId: string,
  vendorUserId?: string | null,
): Promise<VendorCatalogProductRecord[]> {
  const res = vendorUserId
    ? await db.query<CatalogRow>(
        `SELECT ${CATALOG_COLUMNS} FROM vendor_catalog_products
         WHERE tenant_id = $1 AND vendor_user_id = $2 ORDER BY sku`,
        [tenantId, vendorUserId],
      )
    : await db.query<CatalogRow>(
        `SELECT ${CATALOG_COLUMNS} FROM vendor_catalog_products
         WHERE tenant_id = $1 ORDER BY sku`,
        [tenantId],
      );
  return res.rows.map(mapCatalog);
}

export async function getVendorCatalogProduct(
  db: Queryable,
  tenantId: string,
  idOrSku: string,
): Promise<VendorCatalogProductRecord | null> {
  const res = await db.query<CatalogRow>(
    `SELECT ${CATALOG_COLUMNS} FROM vendor_catalog_products
     WHERE tenant_id = $1 AND (id::text = $2 OR sku = $2) LIMIT 1`,
    [tenantId, idOrSku],
  );
  const row = res.rows[0];
  return row ? mapCatalog(row) : null;
}

export async function updateVendorCatalogProduct(
  db: Queryable,
  tenantId: string,
  id: string,
  patch: { priceUsd?: number; costUsd?: number; inventoryCount?: number; active?: boolean },
): Promise<VendorCatalogProductRecord | null> {
  const res = await db.query<CatalogRow>(
    `UPDATE vendor_catalog_products SET
       price_usd = COALESCE($3, price_usd),
       cost_usd = COALESCE($4, cost_usd),
       inventory_count = COALESCE($5, inventory_count),
       active = COALESCE($6, active),
       updated_at = now()
     WHERE tenant_id = $1 AND id = $2
     RETURNING ${CATALOG_COLUMNS}`,
    [tenantId, id, patch.priceUsd ?? null, patch.costUsd ?? null, patch.inventoryCount ?? null, patch.active ?? null],
  );
  const row = res.rows[0];
  return row ? mapCatalog(row) : null;
}

export interface VendorInvoiceRecord {
  id: string;
  tenantId: string;
  vendorUserId: string;
  invoiceNumber: string;
  amountUsd: number;
  status: VendorInvoiceStatus;
  dueDate: string | null;
  pdfUrl: string | null;
  notes: string | null;
  submittedAt: string;
}

interface VendorInvoiceRow {
  id: string;
  tenant_id: string;
  vendor_user_id: string;
  invoice_number: string;
  amount_usd: string | number;
  status: VendorInvoiceStatus;
  due_date: Date | null;
  pdf_url: string | null;
  notes: string | null;
  submitted_at: Date;
}

function mapVendorInvoice(row: VendorInvoiceRow): VendorInvoiceRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    vendorUserId: row.vendor_user_id,
    invoiceNumber: row.invoice_number,
    amountUsd: Number(row.amount_usd),
    status: row.status,
    dueDate: row.due_date ? row.due_date.toISOString().slice(0, 10) : null,
    pdfUrl: row.pdf_url,
    notes: row.notes,
    submittedAt: row.submitted_at.toISOString(),
  };
}

const VENDOR_INVOICE_COLUMNS =
  "id, tenant_id, vendor_user_id, invoice_number, amount_usd, status, due_date, pdf_url, notes, submitted_at";

export async function createVendorInvoice(
  db: Queryable,
  input: {
    tenantId: string; vendorUserId: string; invoiceNumber: string; amountUsd: number;
    dueDate?: string | null; pdfUrl?: string | null; notes?: string | null;
  },
): Promise<VendorInvoiceRecord | null> {
  const res = await db.query<VendorInvoiceRow>(
    `INSERT INTO vendor_invoices
       (tenant_id, vendor_user_id, invoice_number, amount_usd, due_date, pdf_url, notes)
     VALUES ($1, $2, $3, $4, $5::date, $6, $7)
     ON CONFLICT (tenant_id, vendor_user_id, invoice_number) DO NOTHING
     RETURNING ${VENDOR_INVOICE_COLUMNS}`,
    [
      input.tenantId, input.vendorUserId, input.invoiceNumber, input.amountUsd,
      input.dueDate ?? null, input.pdfUrl ?? null, input.notes ?? null,
    ],
  );
  const row = res.rows[0];
  return row ? mapVendorInvoice(row) : null;
}

export async function listVendorInvoices(
  db: Queryable,
  tenantId: string,
  vendorUserId?: string | null,
): Promise<VendorInvoiceRecord[]> {
  const res = vendorUserId
    ? await db.query<VendorInvoiceRow>(
        `SELECT ${VENDOR_INVOICE_COLUMNS} FROM vendor_invoices
         WHERE tenant_id = $1 AND vendor_user_id = $2 ORDER BY submitted_at DESC`,
        [tenantId, vendorUserId],
      )
    : await db.query<VendorInvoiceRow>(
        `SELECT ${VENDOR_INVOICE_COLUMNS} FROM vendor_invoices
         WHERE tenant_id = $1 ORDER BY submitted_at DESC`,
        [tenantId],
      );
  return res.rows.map(mapVendorInvoice);
}

export async function setVendorInvoiceStatus(
  db: Queryable,
  tenantId: string,
  id: string,
  status: VendorInvoiceStatus,
): Promise<VendorInvoiceRecord | null> {
  const res = await db.query<VendorInvoiceRow>(
    `UPDATE vendor_invoices SET status = $3 WHERE tenant_id = $1 AND id = $2
     RETURNING ${VENDOR_INVOICE_COLUMNS}`,
    [tenantId, id, status],
  );
  const row = res.rows[0];
  return row ? mapVendorInvoice(row) : null;
}

export interface PurchaseOrderRecord {
  id: string;
  tenantId: string;
  vendorUserId: string | null;
  vendorEmail: string;
  poNumber: string;
  lines: unknown;
  totalUsd: number;
  status: PurchaseOrderStatus;
  trackingNumber: string | null;
  createdBy: string | null;
  createdAt: string;
}

interface PoRow {
  id: string;
  tenant_id: string;
  vendor_user_id: string | null;
  vendor_email: string;
  po_number: string;
  lines: unknown;
  total_usd: string | number;
  status: PurchaseOrderStatus;
  tracking_number: string | null;
  created_by: string | null;
  created_at: Date;
}

function mapPo(row: PoRow): PurchaseOrderRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    vendorUserId: row.vendor_user_id,
    vendorEmail: row.vendor_email,
    poNumber: row.po_number,
    lines: row.lines,
    totalUsd: Number(row.total_usd),
    status: row.status,
    trackingNumber: row.tracking_number,
    createdBy: row.created_by,
    createdAt: row.created_at.toISOString(),
  };
}

const PO_COLUMNS =
  "id, tenant_id, vendor_user_id, vendor_email, po_number, lines, total_usd, status, tracking_number, created_by, created_at";

export async function createPurchaseOrder(
  db: Queryable,
  input: {
    tenantId: string; vendorUserId?: string | null; vendorEmail: string; poNumber: string;
    lines: unknown; totalUsd: number; createdBy?: string | null;
  },
): Promise<PurchaseOrderRecord | null> {
  const res = await db.query<PoRow>(
    `INSERT INTO purchase_orders
       (tenant_id, vendor_user_id, vendor_email, po_number, lines, total_usd, created_by)
     VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7)
     ON CONFLICT (tenant_id, po_number) DO NOTHING
     RETURNING ${PO_COLUMNS}`,
    [
      input.tenantId, input.vendorUserId ?? null, input.vendorEmail, input.poNumber,
      JSON.stringify(input.lines ?? []), input.totalUsd, input.createdBy ?? null,
    ],
  );
  const row = res.rows[0];
  return row ? mapPo(row) : null;
}

export async function listPurchaseOrdersForVendor(
  db: Queryable,
  tenantId: string,
  vendorUserId: string,
  vendorEmail: string,
): Promise<PurchaseOrderRecord[]> {
  const res = await db.query<PoRow>(
    `SELECT ${PO_COLUMNS} FROM purchase_orders
     WHERE tenant_id = $1 AND (vendor_user_id = $2 OR lower(vendor_email) = lower($3))
     ORDER BY created_at DESC`,
    [tenantId, vendorUserId, vendorEmail],
  );
  return res.rows.map(mapPo);
}

export async function listAllPurchaseOrders(
  db: Queryable,
  tenantId: string,
): Promise<PurchaseOrderRecord[]> {
  const res = await db.query<PoRow>(
    `SELECT ${PO_COLUMNS} FROM purchase_orders WHERE tenant_id = $1 ORDER BY created_at DESC`,
    [tenantId],
  );
  return res.rows.map(mapPo);
}

export async function getPurchaseOrder(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<PurchaseOrderRecord | null> {
  const res = await db.query<PoRow>(
    `SELECT ${PO_COLUMNS} FROM purchase_orders WHERE tenant_id = $1 AND id = $2`,
    [tenantId, id],
  );
  const row = res.rows[0];
  return row ? mapPo(row) : null;
}

export async function setPendingPrice(
  db: Queryable,
  tenantId: string,
  id: string,
  pendingPriceUsd: number,
  pendingPriceBy: string,
): Promise<VendorCatalogProductRecord | null> {
  const res = await db.query<CatalogRow>(
    `UPDATE vendor_catalog_products SET
       pending_price_usd = $3, pending_price_by = $4, pending_at = now(), updated_at = now()
     WHERE tenant_id = $1 AND id = $2
     RETURNING ${CATALOG_COLUMNS}`,
    [tenantId, id, pendingPriceUsd, pendingPriceBy],
  );
  const row = res.rows[0];
  return row ? mapCatalog(row) : null;
}

export async function decidePendingPrice(
  db: Queryable,
  tenantId: string,
  id: string,
  approve: boolean,
): Promise<VendorCatalogProductRecord | null> {
  const res = await db.query<CatalogRow>(
    `UPDATE vendor_catalog_products SET
       price_usd = CASE WHEN $3 THEN COALESCE(pending_price_usd, price_usd) ELSE price_usd END,
       pending_price_usd = NULL, pending_price_by = NULL, pending_at = NULL, updated_at = now()
     WHERE tenant_id = $1 AND id = $2 AND pending_price_usd IS NOT NULL
     RETURNING ${CATALOG_COLUMNS}`,
    [tenantId, id, approve],
  );
  const row = res.rows[0];
  return row ? mapCatalog(row) : null;
}

export async function listPendingPriceProducts(
  db: Queryable,
  tenantId: string,
): Promise<VendorCatalogProductRecord[]> {
  const res = await db.query<CatalogRow>(
    `SELECT ${CATALOG_COLUMNS} FROM vendor_catalog_products
     WHERE tenant_id = $1 AND pending_price_usd IS NOT NULL
     ORDER BY pending_at ASC`,
    [tenantId],
  );
  return res.rows.map(mapCatalog);
}

export async function setPurchaseOrderStatus(
  db: Queryable,
  tenantId: string,
  id: string,
  patch: { status: PurchaseOrderStatus; trackingNumber?: string | null },
): Promise<PurchaseOrderRecord | null> {
  const res = await db.query<PoRow>(
    `UPDATE purchase_orders SET
       status = $3,
       tracking_number = COALESCE($4, tracking_number),
       updated_at = now()
     WHERE tenant_id = $1 AND id = $2
     RETURNING ${PO_COLUMNS}`,
    [tenantId, id, patch.status, patch.trackingNumber ?? null],
  );
  const row = res.rows[0];
  return row ? mapPo(row) : null;
}
