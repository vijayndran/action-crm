import type { Queryable } from "../client.js";

export type PortalUserStatus = "pending" | "active" | "suspended";

export interface PortalUserRecord {
  id: string;
  tenantId: string;
  personId: string;
  email: string;
  status: PortalUserStatus;
  emailVerified: boolean;
  totpEnabled: boolean;
  createdAt: string;
}

export interface PortalSecurityRow extends PortalUserRecord {
  passwordHash: string;
  totpSecret: string | null;
  totpLastStep: number | null;
  resetExpiresAt: string | null;
}

interface PortalUserRow {
  id: string;
  tenant_id: string;
  person_id: string;
  email: string;
  password_hash: string;
  status: PortalUserStatus;
  email_verified: boolean;
  totp_secret: string | null;
  totp_enabled: boolean;
  totp_last_step: number | null;
  reset_expires_at: Date | null;
  created_at: Date;
}

function mapPortalUser(row: PortalUserRow): PortalUserRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    personId: row.person_id,
    email: row.email,
    status: row.status,
    emailVerified: row.email_verified,
    totpEnabled: row.totp_enabled,
    createdAt: row.created_at.toISOString(),
  };
}

function mapPortalSecurity(row: PortalUserRow): PortalSecurityRow {
  return {
    ...mapPortalUser(row),
    passwordHash: row.password_hash,
    totpSecret: row.totp_secret,
    totpLastStep: row.totp_last_step,
    resetExpiresAt: row.reset_expires_at ? row.reset_expires_at.toISOString() : null,
  };
}

const PORTAL_USER_COLUMNS =
  "id, tenant_id, person_id, email, password_hash, status, email_verified, totp_secret, totp_enabled, totp_last_step, reset_expires_at, created_at";

export async function createPortalUser(
  db: Queryable,
  input: {
    tenantId: string; personId: string; email: string; passwordHash: string;
    verificationTokenHash?: string | null;
  },
): Promise<PortalUserRecord | null> {
  const res = await db.query<PortalUserRow>(
    `INSERT INTO portal_users
       (tenant_id, person_id, email, password_hash, email_verified, verification_token_hash)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (tenant_id, email) DO NOTHING
     RETURNING ${PORTAL_USER_COLUMNS}`,
    [
      input.tenantId, input.personId, input.email, input.passwordHash,
      !input.verificationTokenHash, input.verificationTokenHash ?? null,
    ],
  );
  const row = res.rows[0];
  return row ? mapPortalUser(row) : null;
}

export async function findPortalSecurityByEmail(
  db: Queryable,
  tenantId: string,
  email: string,
): Promise<PortalSecurityRow | null> {
  const res = await db.query<PortalUserRow>(
    `SELECT ${PORTAL_USER_COLUMNS} FROM portal_users
     WHERE tenant_id = $1 AND lower(email) = lower($2)`,
    [tenantId, email],
  );
  const row = res.rows[0];
  return row ? mapPortalSecurity(row) : null;
}

export async function findPortalByTokenHash(
  db: Queryable,
  column: "reset_token_hash" | "verification_token_hash",
  tokenHash: string,
): Promise<PortalSecurityRow | null> {
  const res = await db.query<PortalUserRow>(
    `SELECT ${PORTAL_USER_COLUMNS} FROM portal_users WHERE ${column} = $1 LIMIT 1`,
    [tokenHash],
  );
  const row = res.rows[0];
  return row ? mapPortalSecurity(row) : null;
}

export async function getPortalUser(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<PortalUserRecord | null> {
  const res = await db.query<PortalUserRow>(
    `SELECT ${PORTAL_USER_COLUMNS} FROM portal_users WHERE tenant_id = $1 AND id = $2`,
    [tenantId, id],
  );
  const row = res.rows[0];
  return row ? mapPortalUser(row) : null;
}

export async function updatePortalSecurity(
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
): Promise<PortalUserRecord | null> {
  const res = await db.query<PortalUserRow>(
    `UPDATE portal_users SET
       password_hash = COALESCE($3, password_hash),
       email_verified = COALESCE($4, email_verified),
       verification_token_hash = CASE WHEN $5 THEN $6 ELSE verification_token_hash END,
       reset_token_hash = CASE WHEN $7 THEN $8 ELSE reset_token_hash END,
       reset_expires_at = CASE WHEN $9 THEN $10::timestamptz ELSE reset_expires_at END,
       totp_secret = CASE WHEN $11 THEN $12 ELSE totp_secret END,
       totp_enabled = COALESCE($13, totp_enabled),
       totp_last_step = CASE WHEN $14 THEN $15 ELSE totp_last_step END
     WHERE tenant_id = $1 AND id = $2
     RETURNING ${PORTAL_USER_COLUMNS}`,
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
  return row ? mapPortalUser(row) : null;
}

export async function createPortalSession(
  db: Queryable,
  input: { tenantId: string; portalUserId: string; tokenHash: string; expiresAt: Date },
): Promise<void> {
  await db.query(
    `INSERT INTO portal_sessions (tenant_id, portal_user_id, token_hash, expires_at)
     VALUES ($1, $2, $3, $4::timestamptz)`,
    [input.tenantId, input.portalUserId, input.tokenHash, input.expiresAt.toISOString()],
  );
}

export async function findPortalSession(
  db: Queryable,
  tenantId: string,
  tokenHash: string,
): Promise<{ portalUserId: string; expiresAt: string } | null> {
  const res = await db.query<{ portal_user_id: string; expires_at: Date }>(
    `SELECT portal_user_id, expires_at FROM portal_sessions
     WHERE tenant_id = $1 AND token_hash = $2`,
    [tenantId, tokenHash],
  );
  const row = res.rows[0];
  return row ? { portalUserId: row.portal_user_id, expiresAt: row.expires_at.toISOString() } : null;
}

export async function deletePortalSession(
  db: Queryable,
  tenantId: string,
  tokenHash: string,
): Promise<void> {
  await db.query("DELETE FROM portal_sessions WHERE tenant_id = $1 AND token_hash = $2", [
    tenantId,
    tokenHash,
  ]);
}
