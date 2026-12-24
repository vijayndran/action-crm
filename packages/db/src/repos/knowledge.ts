import type { Queryable } from "../client.js";

export type KnowledgeStatus = "draft" | "published" | "archived";

export interface KnowledgeArticleRecord {
  id: string;
  tenantId: string;
  title: string;
  content: string;
  category: string | null;
  tags: string[];
  status: KnowledgeStatus;
  authorId: string | null;
  version: number;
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
  status: KnowledgeStatus;
  author_id: string | null;
  version: number;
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
    status: row.status,
    authorId: row.author_id,
    version: row.version,
    publishedAt: row.published_at ? row.published_at.toISOString() : null,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

const ARTICLE_COLUMNS =
  "id, tenant_id, title, content, category, tags, status, author_id, version, published_at, created_at, updated_at";

export async function createArticle(
  db: Queryable,
  input: {
    tenantId: string;
    title: string;
    content: string;
    category?: string | null;
    tags?: string[];
    authorId?: string | null;
  },
): Promise<KnowledgeArticleRecord> {
  const res = await db.query<ArticleRow>(
    `INSERT INTO knowledge_articles (tenant_id, title, content, category, tags, author_id)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING ${ARTICLE_COLUMNS}`,
    [
      input.tenantId,
      input.title,
      input.content,
      input.category ?? null,
      input.tags ?? [],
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
  patch: { title?: string; content?: string; category?: string | null; tags?: string[] },
): Promise<KnowledgeArticleRecord | null> {
  const res = await db.query<ArticleRow>(
    `UPDATE knowledge_articles SET
       title = COALESCE($3, title),
       content = COALESCE($4, content),
       category = COALESCE($5, category),
       tags = COALESCE($6, tags),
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
    ],
  );
  const row = res.rows[0];
  return row ? mapArticle(row) : null;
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
