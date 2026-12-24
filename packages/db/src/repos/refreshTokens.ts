import type { Queryable } from "../client.js";

export interface RefreshTokenRecord {
  id: string;
  tenantId: string;
  userId: string;
  expiresAt: string;
  revokedAt: string | null;
  createdAt: string;
}

interface RefreshRow {
  id: string;
  tenant_id: string;
  user_id: string;
  expires_at: Date;
  revoked_at: Date | null;
  created_at: Date;
}

function mapRefresh(row: RefreshRow): RefreshTokenRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    userId: row.user_id,
    expiresAt: row.expires_at.toISOString(),
    revokedAt: row.revoked_at ? row.revoked_at.toISOString() : null,
    createdAt: row.created_at.toISOString(),
  };
}

const REFRESH_COLUMNS = "id, tenant_id, user_id, expires_at, revoked_at, created_at";

export async function createRefreshToken(
  db: Queryable,
  input: { tenantId: string; userId: string; tokenHash: string; expiresAt: Date },
): Promise<RefreshTokenRecord> {
  const res = await db.query<RefreshRow>(
    `INSERT INTO refresh_tokens (tenant_id, user_id, token_hash, expires_at)
     VALUES ($1, $2, $3, $4::timestamptz)
     RETURNING ${REFRESH_COLUMNS}`,
    [input.tenantId, input.userId, input.tokenHash, input.expiresAt.toISOString()],
  );
  const row = res.rows[0];
  if (!row) throw new Error("createRefreshToken: no row returned");
  return mapRefresh(row);
}

export async function findRefreshTokenByHash(
  db: Queryable,
  tokenHash: string,
): Promise<RefreshTokenRecord | null> {
  const res = await db.query<RefreshRow>(
    `SELECT ${REFRESH_COLUMNS} FROM refresh_tokens WHERE token_hash = $1`,
    [tokenHash],
  );
  const row = res.rows[0];
  return row ? mapRefresh(row) : null;
}

export async function revokeRefreshToken(
  db: Queryable,
  tokenHash: string,
): Promise<boolean> {
  const res = await db.query(
    `UPDATE refresh_tokens SET revoked_at = now()
     WHERE token_hash = $1 AND revoked_at IS NULL`,
    [tokenHash],
  );
  return (res.rowCount ?? 0) > 0;
}

export async function revokeAllUserRefreshTokens(
  db: Queryable,
  tenantId: string,
  userId: string,
): Promise<number> {
  const res = await db.query(
    `UPDATE refresh_tokens SET revoked_at = now()
     WHERE tenant_id = $1 AND user_id = $2 AND revoked_at IS NULL`,
    [tenantId, userId],
  );
  return res.rowCount ?? 0;
}
