import { Pool } from "pg";
import type { PoolClient } from "pg";

export const DEFAULT_DATABASE_URL =
  "postgres://postgres:postgres@localhost:55432/action_crm";

export function databaseUrl(): string {
  return process.env.DATABASE_URL ?? DEFAULT_DATABASE_URL;
}

export function createPool(connectionString: string = databaseUrl()): Pool {
  return new Pool({ connectionString });
}

export type Queryable = Pool | PoolClient;

export const DEFAULT_APP_DATABASE_URL =
  "postgres://engine_app:engine_app@localhost:55432/action_crm";

export function appDatabaseUrl(): string {
  return process.env.APP_DATABASE_URL ?? DEFAULT_APP_DATABASE_URL;
}

/** Pool connected as the RLS-subject application role. */
export function createAppPool(
  connectionString: string = appDatabaseUrl(),
): Pool {
  return new Pool({ connectionString });
}

/**
 * Run `fn` in a transaction scoped to `tenantId` (sets the RLS GUC
 * transaction-locally via set_config(..., true)).
 */
export async function withTenant<T>(
  pool: Pool,
  tenantId: string,
  fn: (client: PoolClient) => Promise<T>,
): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT set_config('app.tenant_id', $1, true)", [
      tenantId,
    ]);
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw err;
  } finally {
    client.release();
  }
}
