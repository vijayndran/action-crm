import type { Queryable } from "../client.js";

export interface Tenant {
  id: string;
  name: string;
  createdAt: string;
}

interface TenantRow {
  id: string;
  name: string;
  created_at: Date;
}

function mapTenant(row: TenantRow): Tenant {
  return { id: row.id, name: row.name, createdAt: row.created_at.toISOString() };
}

export async function insertTenant(db: Queryable, name: string): Promise<Tenant> {
  const res = await db.query<TenantRow>(
    "INSERT INTO tenants (name) VALUES ($1) RETURNING id, name, created_at",
    [name],
  );
  const row = res.rows[0];
  if (!row) throw new Error("insertTenant: no row returned");
  return mapTenant(row);
}

export async function findTenantByName(
  db: Queryable,
  name: string,
): Promise<Tenant | null> {
  const res = await db.query<TenantRow>(
    "SELECT id, name, created_at FROM tenants WHERE name = $1 LIMIT 1",
    [name],
  );
  const row = res.rows[0];
  return row ? mapTenant(row) : null;
}
