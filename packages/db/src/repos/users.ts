import type { Queryable } from "../client.js";

export interface UserRecord {
  id: string;
  tenantId: string;
  email: string;
  passwordHash: string;
  roles: string[];
  tokenVersion: number;
  createdAt: string;
}

interface UserRow {
  id: string;
  tenant_id: string;
  email: string;
  password_hash: string;
  roles: string[];
  token_version: number;
  created_at: Date;
}

function mapUser(row: UserRow): UserRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    email: row.email,
    passwordHash: row.password_hash,
    roles: row.roles,
    tokenVersion: Number(row.token_version ?? 0),
    createdAt: row.created_at.toISOString(),
  };
}

const USER_COLUMNS = "id, tenant_id, email, password_hash, roles, token_version, created_at";

export async function createUser(
  db: Queryable,
  input: {
    tenantId: string;
    email: string;
    passwordHash: string;
    roles?: string[];
  },
): Promise<UserRecord> {
  const res = await db.query<UserRow>(
    `INSERT INTO users (tenant_id, email, password_hash, roles)
     VALUES ($1, $2, $3, $4)
     RETURNING ${USER_COLUMNS}`,
    [
      input.tenantId,
      input.email.trim().toLowerCase(),
      input.passwordHash,
      input.roles ?? [],
    ],
  );
  const row = res.rows[0];
  if (!row) throw new Error("createUser: no row returned");
  return mapUser(row);
}

/** Lookup by email. Login runs on the privileged (admin) connection pre-auth. */
export async function findUserByEmail(
  db: Queryable,
  email: string,
): Promise<UserRecord | null> {
  const res = await db.query<UserRow>(
    `SELECT ${USER_COLUMNS} FROM users WHERE lower(email) = $1 LIMIT 1`,
    [email.trim().toLowerCase()],
  );
  const row = res.rows[0];
  return row ? mapUser(row) : null;
}
