import type { Queryable } from "../client.js";

export interface LinkedIdentityRecord {
  id: string;
  tenantId: string;
  provider: string;
  externalUserId: string;
  externalEmail: string | null;
  teamId: string | null;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

interface IdentityRow {
  id: string;
  tenant_id: string;
  provider: string;
  external_user_id: string;
  external_email: string | null;
  team_id: string | null;
  user_id: string;
  created_at: Date;
  updated_at: Date;
}

function mapIdentity(row: IdentityRow): LinkedIdentityRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    provider: row.provider,
    externalUserId: row.external_user_id,
    externalEmail: row.external_email,
    teamId: row.team_id,
    userId: row.user_id,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

const IDENTITY_COLUMNS =
  "id, tenant_id, provider, external_user_id, external_email, team_id, user_id, created_at, updated_at";

export async function linkIdentity(
  db: Queryable,
  input: {
    tenantId: string;
    provider?: string;
    externalUserId: string;
    externalEmail?: string | null;
    teamId?: string | null;
    userId: string;
  },
): Promise<LinkedIdentityRecord> {
  const provider = input.provider ?? "slack";
  const res = await db.query<IdentityRow>(
    `INSERT INTO linked_identities
       (tenant_id, provider, external_user_id, external_email, team_id, user_id)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (tenant_id, provider, external_user_id)
     DO UPDATE SET user_id = EXCLUDED.user_id,
                   external_email = EXCLUDED.external_email,
                   team_id = EXCLUDED.team_id,
                   updated_at = now()
     RETURNING ${IDENTITY_COLUMNS}`,
    [
      input.tenantId,
      provider,
      input.externalUserId,
      input.externalEmail ?? null,
      input.teamId ?? null,
      input.userId,
    ],
  );
  const row = res.rows[0];
  if (!row) throw new Error("linkIdentity: no row returned");
  return mapIdentity(row);
}

export async function listLinkedIdentities(
  db: Queryable,
  tenantId: string,
): Promise<LinkedIdentityRecord[]> {
  const res = await db.query<IdentityRow>(
    `SELECT ${IDENTITY_COLUMNS} FROM linked_identities
     WHERE tenant_id = $1 ORDER BY created_at DESC`,
    [tenantId],
  );
  return res.rows.map(mapIdentity);
}

export async function deleteLinkedIdentity(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<boolean> {
  const res = await db.query(
    "DELETE FROM linked_identities WHERE tenant_id = $1 AND id = $2",
    [tenantId, id],
  );
  return (res.rowCount ?? 0) > 0;
}

/**
 * Pre-tenant identity lookup (run on the admin connection): find the tenant
 * that owns this external identity. Team match preferred when supplied.
 */
export async function findIdentityByExternal(
  db: Queryable,
  provider: string,
  externalUserId: string,
  teamId?: string | null,
): Promise<LinkedIdentityRecord | null> {
  const res = teamId
    ? await db.query<IdentityRow>(
        `SELECT ${IDENTITY_COLUMNS} FROM linked_identities
         WHERE provider = $1 AND external_user_id = $2 AND team_id = $3
         ORDER BY created_at DESC LIMIT 1`,
        [provider, externalUserId, teamId],
      )
    : await db.query<IdentityRow>(
        `SELECT ${IDENTITY_COLUMNS} FROM linked_identities
         WHERE provider = $1 AND external_user_id = $2
         ORDER BY created_at DESC LIMIT 1`,
        [provider, externalUserId],
      );
  const row = res.rows[0];
  return row ? mapIdentity(row) : null;
}

export async function recordCommandAudit(
  db: Queryable,
  input: {
    tenantId: string;
    provider?: string;
    externalUserId?: string | null;
    userId?: string | null;
    command: string;
    rawText?: string | null;
    result?: string | null;
  },
): Promise<void> {
  await db.query(
    `INSERT INTO command_audit (tenant_id, provider, external_user_id, user_id, command, raw_text, result)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [
      input.tenantId,
      input.provider ?? "slack",
      input.externalUserId ?? null,
      input.userId ?? null,
      input.command,
      input.rawText ?? null,
      input.result ?? null,
    ],
  );
}
