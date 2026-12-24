import type { Queryable } from "../client.js";

export type KnowledgeStatus = "draft" | "pending_review" | "published" | "archived";

export interface KnowledgeArticleRecord {
  id: string;
  tenantId: string;
  title: string;
  content: string;
  category: string | null;
  tags: string[];
  attachments: string[];
  status: KnowledgeStatus;
  authorId: string | null;
  version: number;
  viewCount: number;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

interface ArticleRow {
  id: string;
  tenant_id: string;
  title: string;
  content: string;
  category: string | null;
  tags: string[];
  attachments: string[];
  status: KnowledgeStatus;
  author_id: string | null;
  version: number;
  view_count: number;
  published_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

function mapArticle(row: ArticleRow): KnowledgeArticleRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    title: row.title,
    content: row.content,
    category: row.category,
    tags: row.tags ?? [],
    attachments: Array.isArray(row.attachments) ? row.attachments : [],
    status: row.status,
    authorId: row.author_id,
    version: row.version,
    viewCount: row.view_count,
    publishedAt: row.published_at ? row.published_at.toISOString() : null,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

const ARTICLE_COLUMNS =
  "id, tenant_id, title, content, category, tags, attachments, status, author_id, version, view_count, published_at, created_at, updated_at";

export async function createArticle(
  db: Queryable,
  input: {
    tenantId: string;
    title: string;
    content: string;
    category?: string | null;
    tags?: string[];
    attachments?: string[];
    authorId?: string | null;
  },
): Promise<KnowledgeArticleRecord> {
  const res = await db.query<ArticleRow>(
    `INSERT INTO knowledge_articles (tenant_id, title, content, category, tags, attachments, author_id)
     VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7)
     RETURNING ${ARTICLE_COLUMNS}`,
    [
      input.tenantId,
      input.title,
      input.content,
      input.category ?? null,
      input.tags ?? [],
      JSON.stringify(input.attachments ?? []),
      input.authorId ?? null,
    ],
  );
  const row = res.rows[0];
  if (!row) throw new Error("createArticle: no row returned");
  return mapArticle(row);
}

export async function getArticle(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<KnowledgeArticleRecord | null> {
  const res = await db.query<ArticleRow>(
    `SELECT ${ARTICLE_COLUMNS} FROM knowledge_articles
     WHERE tenant_id = $1 AND id = $2`,
    [tenantId, id],
  );
  const row = res.rows[0];
  return row ? mapArticle(row) : null;
}

export async function listArticles(
  db: Queryable,
  tenantId: string,
  options: { status?: KnowledgeStatus; q?: string; category?: string; limit?: number } = {},
): Promise<KnowledgeArticleRecord[]> {
  const params: unknown[] = [tenantId];
  let where = "tenant_id = $1";
  if (options.status) {
    params.push(options.status);
    where += ` AND status = $${params.length}`;
  }
  if (options.category) {
    params.push(options.category);
    where += ` AND category = $${params.length}`;
  }
  if (options.q) {
    params.push(`%${options.q}%`);
    where += ` AND (title ILIKE $${params.length} OR content ILIKE $${params.length})`;
  }
  params.push(options.limit ?? 100);
  const res = await db.query<ArticleRow>(
    `SELECT ${ARTICLE_COLUMNS} FROM knowledge_articles
     WHERE ${where}
     ORDER BY updated_at DESC
     LIMIT $${params.length}::int`,
    params,
  );
  return res.rows.map(mapArticle);
}

export async function updateArticle(
  db: Queryable,
  tenantId: string,
  id: string,
  patch: { title?: string; content?: string; category?: string | null; tags?: string[]; attachments?: string[] },
): Promise<KnowledgeArticleRecord | null> {
  const res = await db.query<ArticleRow>(
    `UPDATE knowledge_articles SET
       title = COALESCE($3, title),
       content = COALESCE($4, content),
       category = COALESCE($5, category),
       tags = COALESCE($6, tags),
       attachments = COALESCE($7::jsonb, attachments),
       version = version + 1,
       updated_at = now()
     WHERE tenant_id = $1 AND id = $2
     RETURNING ${ARTICLE_COLUMNS}`,
    [
      tenantId,
      id,
      patch.title ?? null,
      patch.content ?? null,
      patch.category ?? null,
      patch.tags ?? null,
      patch.attachments !== undefined ? JSON.stringify(patch.attachments) : null,
    ],
  );
  const row = res.rows[0];
  return row ? mapArticle(row) : null;
}

export interface ArticleVersionRecord {
  id: string;
  tenantId: string;
  articleId: string;
  version: number;
  title: string;
  content: string;
  category: string | null;
  tags: string[];
  attachments: string[];
  editedBy: string | null;
  createdAt: string;
}

export async function snapshotArticleVersion(
  db: Queryable,
  tenantId: string,
  article: KnowledgeArticleRecord,
  editedBy?: string | null,
): Promise<void> {
  await db.query(
    `INSERT INTO kb_article_versions
       (tenant_id, article_id, version, title, content, category, tags, attachments, edited_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9)`,
    [
      tenantId,
      article.id,
      article.version,
      article.title,
      article.content,
      article.category,
      article.tags,
      JSON.stringify(article.attachments ?? []),
      editedBy ?? null,
    ],
  );
}

export async function listArticleVersions(
  db: Queryable,
  tenantId: string,
  articleId: string,
): Promise<ArticleVersionRecord[]> {
  const res = await db.query<{
    id: string;
    tenant_id: string;
    article_id: string;
    version: number;
    title: string;
    content: string;
    category: string | null;
    tags: string[];
    attachments: string[];
    edited_by: string | null;
    created_at: Date;
  }>(
    `SELECT id, tenant_id, article_id, version, title, content, category, tags, attachments, edited_by, created_at
     FROM kb_article_versions
     WHERE tenant_id = $1 AND article_id = $2
     ORDER BY version DESC`,
    [tenantId, articleId],
  );
  return res.rows.map((r) => ({
    id: r.id,
    tenantId: r.tenant_id,
    articleId: r.article_id,
    version: r.version,
    title: r.title,
    content: r.content,
    category: r.category,
    tags: r.tags ?? [],
    attachments: Array.isArray(r.attachments) ? r.attachments : [],
    editedBy: r.edited_by,
    createdAt: r.created_at.toISOString(),
  }));
}

export async function rateArticle(
  db: Queryable,
  tenantId: string,
  articleId: string,
  userId: string,
  helpful: boolean,
): Promise<void> {
  const existing = await db.query<{ id: string }>(
    "SELECT id FROM kb_ratings WHERE tenant_id = $1 AND article_id = $2 AND user_id = $3",
    [tenantId, articleId, userId],
  );
  if (existing.rows[0]) {
    await db.query("UPDATE kb_ratings SET helpful = $2, created_at = now() WHERE id = $1 AND tenant_id = $3", [
      existing.rows[0].id,
      helpful,
      tenantId,
    ]);
    return;
  }
  await db.query(
    `INSERT INTO kb_ratings (tenant_id, article_id, user_id, helpful)
     VALUES ($1, $2, $3, $4)`,
    [tenantId, articleId, userId, helpful],
  );
}

export async function articleRatingSummary(
  db: Queryable,
  tenantId: string,
  articleId: string,
): Promise<{ helpful: number; notHelpful: number } | null> {
  const res = await db.query<{ helpful: string; not_helpful: string }>(
    `SELECT
       count(*) FILTER (WHERE helpful)::text AS helpful,
       count(*) FILTER (WHERE NOT helpful)::text AS not_helpful
     FROM kb_ratings WHERE tenant_id = $1 AND article_id = $2`,
    [tenantId, articleId],
  );
  const row = res.rows[0];
  return row ? { helpful: Number(row.helpful), notHelpful: Number(row.not_helpful) } : null;
}

export async function incrementArticleView(
  db: Queryable,
  tenantId: string,
  articleId: string,
): Promise<void> {
  await db.query(
    "UPDATE knowledge_articles SET view_count = view_count + 1 WHERE tenant_id = $1 AND id = $2",
    [tenantId, articleId],
  );
}

/** Rate as a customer-portal user (or legacy email key when unauthenticated). */
export async function rateArticlePortal(
  db: Queryable,
  tenantId: string,
  articleId: string,
  rating: { portalUserId?: string | null; raterKey?: string | null; helpful: boolean },
): Promise<void> {
  const existing = rating.portalUserId
    ? await db.query<{ id: string }>(
        "SELECT id FROM kb_ratings WHERE tenant_id = $1 AND article_id = $2 AND portal_user_id = $3",
        [tenantId, articleId, rating.portalUserId],
      )
    : await db.query<{ id: string }>(
        "SELECT id FROM kb_ratings WHERE tenant_id = $1 AND article_id = $2 AND rater_key = $3",
        [tenantId, articleId, rating.raterKey],
      );
  if (existing.rows[0]) {
    await db.query(
      "UPDATE kb_ratings SET helpful = $2, created_at = now() WHERE id = $1 AND tenant_id = $3",
      [existing.rows[0].id, rating.helpful, tenantId],
    );
    return;
  }
  await db.query(
    `INSERT INTO kb_ratings (tenant_id, article_id, user_id, portal_user_id, rater_key, helpful)
     VALUES ($1, $2, NULL, $3, $4, $5)`,
    [tenantId, articleId, rating.portalUserId ?? null, rating.raterKey ?? null, rating.helpful],
  );
}

export async function setArticleStatus(
  db: Queryable,
  tenantId: string,
  id: string,
  status: KnowledgeStatus,
): Promise<KnowledgeArticleRecord | null> {
  const res = await db.query<ArticleRow>(
    `UPDATE knowledge_articles SET
       status = $3,
       published_at = CASE WHEN $3 = 'published' AND published_at IS NULL THEN now() ELSE published_at END,
       updated_at = now()
     WHERE tenant_id = $1 AND id = $2
     RETURNING ${ARTICLE_COLUMNS}`,
    [tenantId, id, status],
  );
  const row = res.rows[0];
  return row ? mapArticle(row) : null;
}
