import type { Queryable } from "../client.js";

function num(v: string | number | null): number {
  return v === null ? 0 : Number(v);
}

// ---- Price books --------------------------------------------------------------
export interface PriceBookRecord {
  id: string;
  tenantId: string;
  name: string;
  currency: string;
  active: boolean;
  createdBy: string | null;
  createdAt: string;
}

interface PriceBookRow {
  id: string;
  tenant_id: string;
  name: string;
  currency: string;
  active: boolean;
  created_by: string | null;
  created_at: Date;
}

function mapPriceBook(row: PriceBookRow): PriceBookRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    name: row.name,
    currency: row.currency,
    active: row.active,
    createdBy: row.created_by,
    createdAt: row.created_at.toISOString(),
  };
}

const PRICE_BOOK_COLUMNS =
  "id, tenant_id, name, currency, active, created_by, created_at";

export async function createPriceBook(
  db: Queryable,
  input: {
    tenantId: string;
    name: string;
    currency?: string;
    createdBy?: string | null;
  },
): Promise<PriceBookRecord> {
  const res = await db.query<PriceBookRow>(
    `INSERT INTO price_books (tenant_id, name, currency, created_by)
     VALUES ($1, $2, $3, $4)
     RETURNING ${PRICE_BOOK_COLUMNS}`,
    [
      input.tenantId,
      input.name,
      input.currency ?? "USD",
      input.createdBy ?? null,
    ],
  );
  const row = res.rows[0];
  if (!row) throw new Error("createPriceBook: no row returned");
  return mapPriceBook(row);
}

export async function listPriceBooks(
  db: Queryable,
  tenantId: string,
): Promise<PriceBookRecord[]> {
  const res = await db.query<PriceBookRow>(
    `SELECT ${PRICE_BOOK_COLUMNS} FROM price_books
     WHERE tenant_id = $1
     ORDER BY name ASC`,
    [tenantId],
  );
  return res.rows.map(mapPriceBook);
}

export async function getPriceBook(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<PriceBookRecord | null> {
  const res = await db.query<PriceBookRow>(
    `SELECT ${PRICE_BOOK_COLUMNS} FROM price_books WHERE tenant_id = $1 AND id = $2`,
    [tenantId, id],
  );
  const row = res.rows[0];
  return row ? mapPriceBook(row) : null;
}

export async function deletePriceBook(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<boolean> {
  const res = await db.query(
    "DELETE FROM price_books WHERE tenant_id = $1 AND id = $2",
    [tenantId, id],
  );
  return (res.rowCount ?? 0) > 0;
}

// ---- Price book entries -------------------------------------------------------
export interface PriceBookEntryRecord {
  id: string;
  tenantId: string;
  priceBookId: string;
  productId: string;
  unitPriceUsd: number;
  sku: string | null;
  productName: string | null;
  catalogPriceUsd: number | null;
}

interface PriceBookEntryRow {
  id: string;
  tenant_id: string;
  price_book_id: string;
  product_id: string;
  unit_price_usd: string;
  sku: string | null;
  product_name: string | null;
  catalog_price_usd: string | null;
}

function mapPriceBookEntry(row: PriceBookEntryRow): PriceBookEntryRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    priceBookId: row.price_book_id,
    productId: row.product_id,
    unitPriceUsd: num(row.unit_price_usd),
    sku: row.sku,
    productName: row.product_name,
    catalogPriceUsd:
      row.catalog_price_usd === null ? null : Number(row.catalog_price_usd),
  };
}

const ENTRY_SELECT = `
  e.id, e.tenant_id, e.price_book_id, e.product_id, e.unit_price_usd,
  p.sku AS sku, p.name AS product_name, p.unit_price_usd AS catalog_price_usd`;

export async function upsertPriceBookEntry(
  db: Queryable,
  input: {
    tenantId: string;
    priceBookId: string;
    productId: string;
    unitPriceUsd: number;
  },
): Promise<PriceBookEntryRecord> {
  const res = await db.query<PriceBookEntryRow>(
    `WITH upserted AS (
       INSERT INTO price_book_entries (tenant_id, price_book_id, product_id, unit_price_usd)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (price_book_id, product_id) DO UPDATE
         SET unit_price_usd = EXCLUDED.unit_price_usd
       RETURNING id, tenant_id, price_book_id, product_id, unit_price_usd
     )
     SELECT ${ENTRY_SELECT}
     FROM upserted e
     LEFT JOIN products p ON p.id = e.product_id AND p.tenant_id = e.tenant_id
     WHERE e.tenant_id = $1`,
    [
      input.tenantId,
      input.priceBookId,
      input.productId,
      input.unitPriceUsd,
    ],
  );
  const row = res.rows[0];
  if (!row) throw new Error("upsertPriceBookEntry: no row returned");
  return mapPriceBookEntry(row);
}

export async function listPriceBookEntries(
  db: Queryable,
  tenantId: string,
  priceBookId: string,
): Promise<PriceBookEntryRecord[]> {
  const res = await db.query<PriceBookEntryRow>(
    `SELECT ${ENTRY_SELECT}
     FROM price_book_entries e
     LEFT JOIN products p ON p.id = e.product_id AND p.tenant_id = e.tenant_id
     WHERE e.tenant_id = $1 AND e.price_book_id = $2
     ORDER BY p.name ASC NULLS LAST, e.created_at ASC`,
    [tenantId, priceBookId],
  );
  return res.rows.map(mapPriceBookEntry);
}

export async function deletePriceBookEntry(
  db: Queryable,
  tenantId: string,
  entryId: string,
): Promise<boolean> {
  const res = await db.query(
    "DELETE FROM price_book_entries WHERE tenant_id = $1 AND id = $2",
    [tenantId, entryId],
  );
  return (res.rowCount ?? 0) > 0;
}

export async function resolveCatalogPrice(
  db: Queryable,
  tenantId: string,
  priceBookId: string | null,
  productId: string,
): Promise<{ unitPriceUsd: number; source: "price_book" | "catalog" } | null> {
  const res = await db.query<{
    catalog_price_usd: string;
    entry_unit_price_usd: string | null;
  }>(
    `SELECT p.unit_price_usd AS catalog_price_usd,
            e.unit_price_usd AS entry_unit_price_usd
     FROM products p
     LEFT JOIN price_book_entries e
       ON e.product_id = p.id
       AND e.tenant_id = p.tenant_id
       AND e.price_book_id = $3::uuid
     WHERE p.tenant_id = $1 AND p.id = $2`,
    [tenantId, productId, priceBookId],
  );
  const row = res.rows[0];
  if (!row) return null;
  if (row.entry_unit_price_usd !== null) {
    return { unitPriceUsd: num(row.entry_unit_price_usd), source: "price_book" };
  }
  return { unitPriceUsd: num(row.catalog_price_usd), source: "catalog" };
}
