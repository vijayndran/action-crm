import type { Queryable } from "../client.js";

export interface SecurityGroupRecord {
  id: string;
  tenantId: string;
  name: string;
  memberIds: string[];
  createdAt: string;
}

interface GroupRow {
  id: string;
  tenant_id: string;
  name: string;
  created_at: Date;
}

function mapGroup(row: GroupRow, memberIds: string[] = []): SecurityGroupRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    name: row.name,
    memberIds,
    createdAt: row.created_at.toISOString(),
  };
}

const GROUP_COLUMNS = "id, tenant_id, name, created_at";

export async function createSecurityGroup(
  db: Queryable,
  input: { tenantId: string; name: string },
): Promise<SecurityGroupRecord | null> {
  const res = await db.query<GroupRow>(
    `INSERT INTO security_groups (tenant_id, name)
     VALUES ($1, $2)
     ON CONFLICT (tenant_id, name) DO NOTHING
     RETURNING ${GROUP_COLUMNS}`,
    [input.tenantId, input.name],
  );
  const row = res.rows[0];
  return row ? mapGroup(row) : null;
}

export async function listSecurityGroups(
  db: Queryable,
  tenantId: string,
): Promise<SecurityGroupRecord[]> {
  const res = await db.query<GroupRow & { member_ids: string[] | null }>(
    `SELECT g.id, g.tenant_id, g.name, g.created_at,
            COALESCE((SELECT array_agg(m.user_id) FROM security_group_members m WHERE m.group_id = g.id), '{}') AS member_ids
     FROM security_groups g
     WHERE g.tenant_id = $1
     ORDER BY g.name ASC`,
    [tenantId],
  );
  return res.rows.map((r) => mapGroup(r, r.member_ids ?? []));
}

export async function getSecurityGroup(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<SecurityGroupRecord | null> {
  const res = await db.query<GroupRow>(
    `SELECT ${GROUP_COLUMNS} FROM security_groups WHERE tenant_id = $1 AND id = $2`,
    [tenantId, id],
  );
  const row = res.rows[0];
  if (!row) return null;
  const members = await listGroupMemberIds(db, tenantId, id);
  return mapGroup(row, members);
}

export async function deleteSecurityGroup(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<boolean> {
  const res = await db.query("DELETE FROM security_groups WHERE tenant_id = $1 AND id = $2", [
    tenantId,
    id,
  ]);
  return (res.rowCount ?? 0) > 0;
}

export async function addGroupMember(
  db: Queryable,
  input: { tenantId: string; groupId: string; userId: string },
): Promise<void> {
  await db.query(
    `INSERT INTO security_group_members (tenant_id, group_id, user_id)
     VALUES ($1, $2, $3)
     ON CONFLICT (tenant_id, group_id, user_id) DO NOTHING`,
    [input.tenantId, input.groupId, input.userId],
  );
}

export async function removeGroupMember(
  db: Queryable,
  input: { tenantId: string; groupId: string; userId: string },
): Promise<boolean> {
  const res = await db.query(
    `DELETE FROM security_group_members
     WHERE tenant_id = $1 AND group_id = $2 AND user_id = $3`,
    [input.tenantId, input.groupId, input.userId],
  );
  return (res.rowCount ?? 0) > 0;
}

export async function listGroupMemberIds(
  db: Queryable,
  tenantId: string,
  groupId: string,
): Promise<string[]> {
  const res = await db.query<{ user_id: string }>(
    `SELECT user_id FROM security_group_members
     WHERE tenant_id = $1 AND group_id = $2 ORDER BY created_at ASC`,
    [tenantId, groupId],
  );
  return res.rows.map((r) => r.user_id);
}

export async function userGroupIds(
  db: Queryable,
  tenantId: string,
  userId: string,
): Promise<string[]> {
  const res = await db.query<{ group_id: string }>(
    `SELECT group_id FROM security_group_members WHERE tenant_id = $1 AND user_id = $2`,
    [tenantId, userId],
  );
  return res.rows.map((r) => r.group_id);
}

export async function isUserInGroup(
  db: Queryable,
  tenantId: string,
  groupId: string,
  userId: string,
): Promise<boolean> {
  const res = await db.query<{ id: string }>(
    `SELECT id FROM security_group_members
     WHERE tenant_id = $1 AND group_id = $2 AND user_id = $3 LIMIT 1`,
    [tenantId, groupId, userId],
  );
  return Boolean(res.rows[0]);
}
