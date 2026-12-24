import type { Queryable } from "../client.js";

export interface ChatterPostRecord {
  id: string;
  tenantId: string;
  authorId: string;
  authorEmail: string | null;
  recordType: string;
  recordId: string;
  content: string;
  attachments: string[];
  tags: string[];
  createdAt: string;
  editedAt: string | null;
  comments: ChatterCommentRecord[];
  mentionUserIds: string[];
}

export interface ChatterCommentRecord {
  id: string;
  tenantId: string;
  postId: string;
  authorId: string;
  authorEmail: string | null;
  content: string;
  createdAt: string;
}

interface PostRow {
  id: string;
  tenant_id: string;
  author_id: string;
  author_email: string | null;
  record_type: string;
  record_id: string;
  content: string;
  attachments: string[];
  tags: string[];
  created_at: Date;
  edited_at: Date | null;
}

interface CommentRow {
  id: string;
  tenant_id: string;
  post_id: string;
  author_id: string;
  author_email: string | null;
  content: string;
  created_at: Date;
}

const POST_COLUMNS =
  "p.id, p.tenant_id, p.author_id, u.email AS author_email, p.record_type, p.record_id, p.content, p.attachments, p.tags, p.created_at, p.edited_at";
const COMMENT_COLUMNS =
  "c.id, c.tenant_id, c.post_id, c.author_id, u.email AS author_email, c.content, c.created_at";

function mapComment(row: CommentRow): ChatterCommentRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    postId: row.post_id,
    authorId: row.author_id,
    authorEmail: row.author_email,
    content: row.content,
    createdAt: row.created_at.toISOString(),
  };
}

async function attachCommentsAndMentions(
  db: Queryable,
  tenantId: string,
  posts: Array<Omit<ChatterPostRecord, "comments" | "mentionUserIds">>,
): Promise<ChatterPostRecord[]> {
  if (posts.length === 0) return [];
  const ids = posts.map((p) => p.id);
  const [commentsRes, mentionsRes] = await Promise.all([
    db.query<CommentRow>(
      `SELECT ${COMMENT_COLUMNS} FROM chatter_comments c
       JOIN users u ON u.id = c.author_id
       WHERE c.tenant_id = $1 AND c.post_id = ANY($2::uuid[])
       ORDER BY c.created_at ASC`,
      [tenantId, ids],
    ),
    db.query<{ post_id: string; mentioned_user_id: string }>(
      `SELECT post_id, mentioned_user_id FROM chatter_mentions
       WHERE tenant_id = $1 AND post_id = ANY($2::uuid[])`,
      [tenantId, ids],
    ),
  ]);
  const commentsByPost = new Map<string, ChatterCommentRecord[]>();
  for (const row of commentsRes.rows) {
    const list = commentsByPost.get(row.post_id) ?? [];
    list.push(mapComment(row));
    commentsByPost.set(row.post_id, list);
  }
  const mentionsByPost = new Map<string, string[]>();
  for (const row of mentionsRes.rows) {
    const list = mentionsByPost.get(row.post_id) ?? [];
    list.push(row.mentioned_user_id);
    mentionsByPost.set(row.post_id, list);
  }
  return posts.map((p) => ({
    ...p,
    comments: commentsByPost.get(p.id) ?? [],
    mentionUserIds: mentionsByPost.get(p.id) ?? [],
  }));
}

function mapPostBase(row: PostRow): Omit<ChatterPostRecord, "comments" | "mentionUserIds"> {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    authorId: row.author_id,
    authorEmail: row.author_email,
    recordType: row.record_type,
    recordId: row.record_id,
    content: row.content,
    attachments: Array.isArray(row.attachments) ? row.attachments : [],
    tags: Array.isArray(row.tags) ? row.tags : [],
    createdAt: row.created_at.toISOString(),
    editedAt: row.edited_at ? row.edited_at.toISOString() : null,
  };
}

export async function createChatterPost(
  db: Queryable,
  input: {
    tenantId: string;
    authorId: string;
    recordType: string;
    recordId: string;
    content: string;
    attachments?: string[];
    tags?: string[];
    mentionUserIds?: string[];
  },
): Promise<ChatterPostRecord> {
  const res = await db.query<PostRow>(
    `INSERT INTO chatter_posts (tenant_id, author_id, record_type, record_id, content, attachments, tags)
     VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7)
     RETURNING id, tenant_id, author_id, NULL AS author_email, record_type, record_id, content, attachments, tags, created_at, edited_at`,
    [input.tenantId, input.authorId, input.recordType, input.recordId, input.content, JSON.stringify(input.attachments ?? []), input.tags ?? []],
  );
  const row = res.rows[0];
  if (!row) throw new Error("createChatterPost: no row returned");
  for (const userId of input.mentionUserIds ?? []) {
    await db.query(
      `INSERT INTO chatter_mentions (tenant_id, post_id, mentioned_user_id)
       VALUES ($1, $2, $3) ON CONFLICT (tenant_id, post_id, mentioned_user_id) DO NOTHING`,
      [input.tenantId, row.id, userId],
    );
  }
  const withMentions = await attachCommentsAndMentions(db, input.tenantId, [mapPostBase(row)]);
  return withMentions[0]!;
}

export async function listRecordPosts(
  db: Queryable,
  tenantId: string,
  recordType: string,
  recordId: string,
  limit = 50,
): Promise<ChatterPostRecord[]> {
  const res = await db.query<PostRow>(
    `SELECT ${POST_COLUMNS} FROM chatter_posts p
     JOIN users u ON u.id = p.author_id
     WHERE p.tenant_id = $1 AND p.record_type = $2 AND p.record_id = $3
     ORDER BY p.created_at DESC LIMIT $4::int`,
    [tenantId, recordType, recordId, limit],
  );
  return attachCommentsAndMentions(db, tenantId, res.rows.map(mapPostBase));
}

export async function listFeedPosts(
  db: Queryable,
  tenantId: string,
  userId: string,
  limit = 50,
): Promise<ChatterPostRecord[]> {
  const res = await db.query<PostRow>(
    `SELECT ${POST_COLUMNS} FROM chatter_posts p
     JOIN users u ON u.id = p.author_id
     JOIN chatter_follows f
       ON f.tenant_id = p.tenant_id AND f.record_type = p.record_type AND f.record_id = p.record_id
     WHERE p.tenant_id = $1 AND f.user_id = $2
     ORDER BY p.created_at DESC LIMIT $3::int`,
    [tenantId, userId, limit],
  );
  return attachCommentsAndMentions(db, tenantId, res.rows.map(mapPostBase));
}

export async function createChatterComment(
  db: Queryable,
  input: { tenantId: string; postId: string; authorId: string; content: string },
): Promise<ChatterCommentRecord | null> {
  const res = await db.query<CommentRow>(
    `INSERT INTO chatter_comments (tenant_id, post_id, author_id, content)
     VALUES ($1, $2, $3, $4)
     RETURNING id, tenant_id, post_id, author_id, NULL AS author_email, content, created_at`,
    [input.tenantId, input.postId, input.authorId, input.content],
  );
  const row = res.rows[0];
  return row ? mapComment(row) : null;
}

export async function getChatterPost(
  db: Queryable,
  tenantId: string,
  postId: string,
): Promise<ChatterPostRecord | null> {
  const res = await db.query<PostRow>(
    `SELECT ${POST_COLUMNS} FROM chatter_posts p
     JOIN users u ON u.id = p.author_id
     WHERE p.tenant_id = $1 AND p.id = $2`,
    [tenantId, postId],
  );
  const row = res.rows[0];
  if (!row) return null;
  const withAll = await attachCommentsAndMentions(db, tenantId, [mapPostBase(row)]);
  return withAll[0] ?? null;
}

export async function followRecord(
  db: Queryable,
  input: { tenantId: string; userId: string; recordType: string; recordId: string },
): Promise<void> {
  await db.query(
    `INSERT INTO chatter_follows (tenant_id, user_id, record_type, record_id)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (tenant_id, user_id, record_type, record_id) DO NOTHING`,
    [input.tenantId, input.userId, input.recordType, input.recordId],
  );
}

export async function unfollowRecord(
  db: Queryable,
  input: { tenantId: string; userId: string; recordType: string; recordId: string },
): Promise<boolean> {
  const res = await db.query(
    `DELETE FROM chatter_follows
     WHERE tenant_id = $1 AND user_id = $2 AND record_type = $3 AND record_id = $4`,
    [input.tenantId, input.userId, input.recordType, input.recordId],
  );
  return (res.rowCount ?? 0) > 0;
}

export async function listPostsByTag(
  db: Queryable,
  tenantId: string,
  tag: string,
  limit = 50,
): Promise<ChatterPostRecord[]> {
  const res = await db.query<PostRow>(
    `SELECT ${POST_COLUMNS} FROM chatter_posts p
     JOIN users u ON u.id = p.author_id
     WHERE p.tenant_id = $1 AND $2 = ANY(p.tags)
     ORDER BY p.created_at DESC LIMIT $3::int`,
    [tenantId, tag, limit],
  );
  return attachCommentsAndMentions(db, tenantId, res.rows.map(mapPostBase));
}

export interface ChatterGroupRecord {
  id: string;
  tenantId: string;
  name: string;
  createdBy: string | null;
  memberIds: string[];
  createdAt: string;
}

export async function createChatterGroup(
  db: Queryable,
  input: { tenantId: string; name: string; createdBy?: string | null },
): Promise<ChatterGroupRecord> {
  const res = await db.query<{ id: string; tenant_id: string; name: string; created_by: string | null; created_at: Date }>(
    `INSERT INTO chatter_groups (tenant_id, name, created_by)
     VALUES ($1, $2, $3)
     RETURNING id, tenant_id, name, created_by, created_at`,
    [input.tenantId, input.name, input.createdBy ?? null],
  );
  const row = res.rows[0];
  if (!row) throw new Error("createChatterGroup: no row returned");
  if (input.createdBy) {
    await db.query(
      `INSERT INTO chatter_group_members (tenant_id, group_id, user_id)
       VALUES ($1, $2, $3) ON CONFLICT (tenant_id, group_id, user_id) DO NOTHING`,
      [input.tenantId, row.id, input.createdBy],
    );
  }
  return {
    id: row.id,
    tenantId: row.tenant_id,
    name: row.name,
    createdBy: row.created_by,
    memberIds: input.createdBy ? [input.createdBy] : [],
    createdAt: row.created_at.toISOString(),
  };
}

export async function listChatterGroupsForUser(
  db: Queryable,
  tenantId: string,
  userId: string,
): Promise<ChatterGroupRecord[]> {
  const res = await db.query<{
    id: string; tenant_id: string; name: string; created_by: string | null;
    created_at: Date; member_ids: string[] | null;
  }>(
    `SELECT g.id, g.tenant_id, g.name, g.created_by, g.created_at,
            COALESCE((SELECT array_agg(m.user_id) FROM chatter_group_members m WHERE m.group_id = g.id), '{}') AS member_ids
     FROM chatter_groups g
     JOIN chatter_group_members gm ON gm.group_id = g.id AND gm.user_id = $2
     WHERE g.tenant_id = $1
     ORDER BY g.created_at DESC`,
    [tenantId, userId],
  );
  return res.rows.map((r) => ({
    id: r.id,
    tenantId: r.tenant_id,
    name: r.name,
    createdBy: r.created_by,
    memberIds: r.member_ids ?? [],
    createdAt: r.created_at.toISOString(),
  }));
}

export async function getChatterGroup(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<ChatterGroupRecord | null> {
  const res = await db.query<{ id: string; tenant_id: string; name: string; created_by: string | null; created_at: Date }>(
    `SELECT id, tenant_id, name, created_by, created_at FROM chatter_groups
     WHERE tenant_id = $1 AND id = $2`,
    [tenantId, id],
  );
  const row = res.rows[0];
  if (!row) return null;
  const members = await db.query<{ user_id: string }>(
    "SELECT user_id FROM chatter_group_members WHERE tenant_id = $1 AND group_id = $2 ORDER BY created_at ASC",
    [tenantId, id],
  );
  return {
    id: row.id,
    tenantId: row.tenant_id,
    name: row.name,
    createdBy: row.created_by,
    memberIds: members.rows.map((m) => m.user_id),
    createdAt: row.created_at.toISOString(),
  };
}

export async function addChatterGroupMember(
  db: Queryable,
  input: { tenantId: string; groupId: string; userId: string },
): Promise<void> {
  await db.query(
    `INSERT INTO chatter_group_members (tenant_id, group_id, user_id)
     VALUES ($1, $2, $3)
     ON CONFLICT (tenant_id, group_id, user_id) DO NOTHING`,
    [input.tenantId, input.groupId, input.userId],
  );
}

export async function isChatterGroupMember(
  db: Queryable,
  tenantId: string,
  groupId: string,
  userId: string,
): Promise<boolean> {
  const res = await db.query<{ id: string }>(
    `SELECT id FROM chatter_group_members
     WHERE tenant_id = $1 AND group_id = $2 AND user_id = $3 LIMIT 1`,
    [tenantId, groupId, userId],
  );
  return Boolean(res.rows[0]);
}

export async function listMentionsForUser(
  db: Queryable,
  tenantId: string,
  userId: string,
  limit = 20,
): Promise<ChatterPostRecord[]> {
  const res = await db.query<PostRow & { mentioned_at: Date }>(
    `SELECT ${POST_COLUMNS}, m.created_at AS mentioned_at
     FROM chatter_mentions m
     JOIN chatter_posts p ON p.id = m.post_id
     JOIN users u ON u.id = p.author_id
     WHERE m.tenant_id = $1 AND m.mentioned_user_id = $2
     ORDER BY m.created_at DESC LIMIT $3::int`,
    [tenantId, userId, limit],
  );
  return attachCommentsAndMentions(db, tenantId, res.rows.map(mapPostBase));
}
