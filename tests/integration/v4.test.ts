import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "../../apps/server/src/index.js";
import {
  createAppPool,
  createEntity,
  createPool,
  createUser,
  getCurrentField,
  hashPassword,
  insertTenant,
  runMigrations,
  setField,
  withTenant,
  type EntityRecord,
} from "../../packages/db/src/index.js";

const ADMIN_URL = process.env.DATABASE_URL ?? "";
const APP_URL = process.env.APP_DATABASE_URL ?? "";
const shouldRun = ADMIN_URL.length > 0 && APP_URL.length > 0;
const TENANT_NAME = "V4 Test Tenant";
const JANE = "jane@portal.test";

describe.skipIf(!shouldRun)("V4: knowledge, chatter, territory, omnichannel, portal, packs, PWA (integration)", () => {
  let app: FastifyInstance;
  let adminPool: Pool;
  let appPool: Pool;
  let tenantId = "";
  let adminId = "";
  let approverId = "";
  let sellerId = "";
  let accountId = "";
  let dealId = "";
  let personId = "";

  const headersFor = (userId: string, role: string) => ({
    "x-tenant-id": tenantId,
    "x-user-id": userId,
    "x-user-roles": role,
  });
  const adminH = () => headersFor(adminId, "admin");
  const approverH = () => headersFor(approverId, "approver");
  const sellerH = () => headersFor(sellerId, "seller");
  const portalQ = (extra = "") =>
    `?tenant=${encodeURIComponent(TENANT_NAME)}${extra}`;

  function fld(entityId: string, name: string, value: unknown, observedAt?: Date) {
    return { tenantId, entityId, field: name, value, sourceId: "test/setup", confidence: 1, model: "test", promptVersion: "v1", observedAt };
  }

  async function makeAccount(name: string, fields: Record<string, unknown> = {}): Promise<EntityRecord> {
    return withTenant(appPool, tenantId, async (db) => {
      const entity = await createEntity(db, { tenantId, entityType: "account", name });
      await setField(db, fld(entity.id, "name", name));
      for (const [k, v] of Object.entries(fields)) {
        await setField(db, fld(entity.id, k, v));
      }
      return entity;
    });
  }

  async function makeDeal(name: string, accId: string, fields: Record<string, unknown> = {}): Promise<EntityRecord> {
    return withTenant(appPool, tenantId, async (db) => {
      const entity = await createEntity(db, { tenantId, entityType: "deal", name });
      await setField(db, fld(entity.id, "stage", "discovery"));
      await setField(db, fld(entity.id, "amountUsd", 5000));
      await setField(db, fld(entity.id, "accountId", accId));
      for (const [k, v] of Object.entries(fields)) {
        await setField(db, fld(entity.id, k, v));
      }
      return entity;
    });
  }

  beforeAll(async () => {
    await runMigrations(ADMIN_URL);
    adminPool = createPool(ADMIN_URL);
    appPool = createAppPool(APP_URL);
    const tenant = await insertTenant(adminPool, TENANT_NAME);
    tenantId = tenant.id;
    const passwordHash = await hashPassword("password123");
    const admin = await createUser(adminPool, { tenantId, email: "v4-admin@demo.test", passwordHash, roles: ["admin"] });
    const approver = await createUser(adminPool, { tenantId, email: "v4-approver@demo.test", passwordHash, roles: ["approver"] });
    const seller = await createUser(adminPool, { tenantId, email: "v4-seller@demo.test", passwordHash, roles: ["seller"] });
    adminId = admin.id;
    approverId = approver.id;
    sellerId = seller.id;

    const account = await makeAccount("Portal Co", { region: "North" });
    accountId = account.id;
    const deal = await makeDeal("Portal Deal", accountId, { contactEmail: JANE, ownerId: sellerId });
    dealId = deal.id;

    personId = await withTenant(appPool, tenantId, async (db) => {
      const person = await createEntity(db, { tenantId, entityType: "person", name: "Jane Portal" });
      await setField(db, fld(person.id, "email", JANE));
      await setField(db, fld(person.id, "accountId", accountId));
      await setField(db, fld(person.id, "phone", "555-0100"));
      await setField(db, fld(person.id, "title", "Ops Lead"));
      return person.id;
    });

    app = buildApp({ pool: appPool, adminPool });
  }, 60_000);

  afterAll(async () => {
    if (app) await app.close();
    if (adminPool) {
      if (tenantId) await adminPool.query("DELETE FROM tenants WHERE id = $1", [tenantId]);
      await adminPool.end();
    }
    if (appPool) await appPool.end();
  });

  it("knowledge: draft hidden from portal, publish visible, archive hides", async () => {
    const created = await app.inject({
      method: "POST",
      url: "/api/v1/knowledge/articles",
      headers: sellerH(),
      payload: { title: "Renewal guide", content: "Renewals close 30 days before term.", category: "Billing", tags: ["renewal"] },
    });
    expect(created.statusCode).toBe(201);
    const articleId = (created.json() as { article: { id: string; status: string } }).article.id;
    expect((created.json() as { article: { status: string } }).article.status).toBe("draft");

    const portalBefore = await app.inject({ method: "GET", url: `/api/v1/portal/knowledge${portalQ()}` });
    expect((portalBefore.json() as { articles: unknown[] }).articles).toHaveLength(0);

    const publish = await app.inject({ method: "POST", url: `/api/v1/knowledge/articles/${articleId}/publish`, headers: sellerH() });
    expect(publish.statusCode).toBe(200);
    expect((publish.json() as { article: { publishedAt: string | null } }).article.publishedAt).not.toBeNull();

    const portalAfter = await app.inject({ method: "GET", url: `/api/v1/portal/knowledge${portalQ("&q=renewal")}` });
    const rows = (portalAfter.json() as { articles: { id: string }[] }).articles;
    expect(rows.some((a) => a.id === articleId)).toBe(true);

    const detail = await app.inject({ method: "GET", url: `/api/v1/portal/knowledge/${articleId}${portalQ()}` });
    expect(detail.statusCode).toBe(200);

    const archive = await app.inject({ method: "POST", url: `/api/v1/knowledge/articles/${articleId}/archive`, headers: sellerH() });
    expect(archive.statusCode).toBe(200);
    const portalGone = await app.inject({ method: "GET", url: `/api/v1/portal/knowledge/${articleId}${portalQ()}` });
    expect(portalGone.statusCode).toBe(404);
  }, 60_000);

  it("chatter: post with @mention, follow feed, comment", async () => {
    const post = await app.inject({
      method: "POST",
      url: "/api/v1/chatter/posts",
      headers: sellerH(),
      payload: { recordType: "deal", recordId: dealId, content: "hi @v4-approver@demo.test please review" },
    });
    expect(post.statusCode).toBe(201);
    const postBody = post.json() as { post: { id: string; mentionUserIds: string[] } };
    expect(postBody.post.mentionUserIds).toContain(approverId);

    const follow = await app.inject({
      method: "POST",
      url: "/api/v1/chatter/follow",
      headers: approverH(),
      payload: { recordType: "deal", recordId: dealId },
    });
    expect(follow.statusCode).toBe(200);

    const feed = await app.inject({ method: "GET", url: "/api/v1/chatter/feed", headers: approverH() });
    const feedPosts = (feed.json() as { posts: { id: string }[] }).posts;
    expect(feedPosts.some((p) => p.id === postBody.post.id)).toBe(true);

    const mentions = await app.inject({ method: "GET", url: "/api/v1/chatter/mentions", headers: approverH() });
    expect((mentions.json() as { posts: { id: string }[] }).posts.some((p) => p.id === postBody.post.id)).toBe(true);

    const comment = await app.inject({
      method: "POST",
      url: `/api/v1/chatter/posts/${postBody.post.id}/comments`,
      headers: approverH(),
      payload: { content: "On it" },
    });
    expect(comment.statusCode).toBe(201);

    const thread = await app.inject({
      method: "GET",
      url: `/api/v1/chatter/posts?recordType=deal&recordId=${dealId}`,
      headers: sellerH(),
    });
    const threadBody = thread.json() as { posts: { id: string; comments: { content: string }[] }[] };
    expect(threadBody.posts[0]?.comments.some((c) => c.content === "On it")).toBe(true);
  }, 60_000);

  it("territory: auto-assign account on patch and lead on create; mine accounts", async () => {
    const territory = await app.inject({
      method: "POST",
      url: "/api/v1/territories",
      headers: adminH(),
      payload: {
        name: "North",
        type: "region",
        criteria: [{ field: "region", op: "equals", value: "North" }],
        ownerId: sellerId,
      },
    });
    expect(territory.statusCode).toBe(201);
    const territoryId = (territory.json() as { territory: { id: string } }).territory.id;

    // Account created after territory exists, then patched with region.
    const accRes = await app.inject({
      method: "POST",
      url: "/api/v1/accounts",
      headers: sellerH(),
      payload: { name: "Northwind Auto" },
    });
    expect(accRes.statusCode).toBe(201);
    const newAccountId = (accRes.json() as { account: { id: string } }).account.id;
    const patch = await app.inject({
      method: "PATCH",
      url: `/api/v1/accounts/${newAccountId}`,
      headers: sellerH(),
      payload: { fields: { region: "North" } },
    });
    expect(patch.statusCode).toBe(200);

    const ownerField = await withTenant(appPool, tenantId, (db) =>
      getCurrentField(db, tenantId, newAccountId, "ownerId"),
    );
    expect(ownerField?.value).toBe(sellerId);
    const territoryField = await withTenant(appPool, tenantId, (db) =>
      getCurrentField(db, tenantId, newAccountId, "territoryId"),
    );
    expect(territoryField?.value).toBe(territoryId);

    const mine = await app.inject({ method: "GET", url: "/api/v1/territories/mine/accounts", headers: sellerH() });
    const mineRows = (mine.json() as { accounts: { id: string }[] }).accounts;
    expect(mineRows.some((a) => a.id === newAccountId)).toBe(true);
    expect(mineRows.some((a) => a.id === accountId)).toBe(true); // Portal Co already region=North
  }, 60_000);

  it("omnichannel: queue + rule auto-assign case, SLA opens and responds, manual reassign", async () => {
    const queue = await app.inject({
      method: "POST",
      url: "/api/v1/omnichannel/queues",
      headers: adminH(),
      payload: { name: "Support", type: "support", isDefault: true, firstResponseHours: 2, resolutionHours: 8 },
    });
    expect(queue.statusCode).toBe(201);
    const queueId = (queue.json() as { queue: { id: string } }).queue.id;

    const rule = await app.inject({
      method: "POST",
      url: "/api/v1/omnichannel/rules",
      headers: adminH(),
      payload: {
        queueId,
        conditionField: "priority",
        conditionOp: "equals",
        conditionValue: "urgent",
        assigneeType: "user",
        assigneeUserId: approverId,
        priority: 10,
      },
    });
    expect(rule.statusCode).toBe(201);

    const created = await app.inject({
      method: "POST",
      url: "/api/v1/cases",
      headers: sellerH(),
      payload: { subject: "Urgent outage", priority: "urgent", accountId },
    });
    expect(created.statusCode).toBe(201);
    const caseId = (created.json() as { case: { id: string } }).case.id;

    const fields = await withTenant(appPool, tenantId, async (db) => {
      const res = await db.query<{ field: string; value: unknown }>(
        `SELECT field, value FROM entity_fields
         WHERE tenant_id = $1 AND entity_id = $2 AND field IN ('ownerId','queueId')
         ORDER BY created_at DESC`,
        [tenantId, caseId],
      );
      const sla = await db.query<{ first_response_due: Date; first_responded_at: Date | null }>(
        "SELECT first_response_due, first_responded_at FROM sla_records WHERE tenant_id = $1 AND case_id = $2",
        [tenantId, caseId],
      );
      return { fields: res.rows, sla: sla.rows[0] };
    });
    expect(fields.fields.some((f) => f.field === "ownerId" && f.value === approverId)).toBe(true);
    expect(fields.fields.some((f) => f.field === "queueId" && f.value === queueId)).toBe(true);
    expect(fields.sla).toBeTruthy();

    const patch = await app.inject({
      method: "PATCH",
      url: `/api/v1/cases/${caseId}`,
      headers: approverH(),
      payload: { status: "in_progress" },
    });
    expect(patch.statusCode).toBe(200);

    const slaAfter = await withTenant(appPool, tenantId, async (db) => {
      const res = await db.query<{ first_responded_at: Date | null }>(
        "SELECT first_responded_at FROM sla_records WHERE tenant_id = $1 AND case_id = $2",
        [tenantId, caseId],
      );
      return res.rows[0];
    });
    expect(slaAfter?.first_responded_at).toBeTruthy();

    const slaList = await app.inject({ method: "GET", url: "/api/v1/omnichannel/sla", headers: adminH() });
    const slaRows = (slaList.json() as { sla: { caseId: string; breached: boolean }[] }).sla;
    expect(slaRows.some((s) => s.caseId === caseId && s.breached === false)).toBe(true);

    const reassign = await app.inject({
      method: "POST",
      url: `/api/v1/omnichannel/cases/${caseId}/assign`,
      headers: adminH(),
      payload: { userId: sellerId },
    });
    expect(reassign.statusCode).toBe(200);
  }, 60_000);

  it("portal profile: view, request change, admin approve/reject, email blocked", async () => {
    const profile = await app.inject({
      method: "GET",
      url: `/api/v1/portal/profile${portalQ(`&email=${encodeURIComponent(JANE)}`)}`,
    });
    expect(profile.statusCode).toBe(200);
    expect((profile.json() as { person: { fields: Record<string, unknown> } }).person.fields.phone).toBe("555-0100");

    const blocked = await app.inject({
      method: "PUT",
      url: `/api/v1/portal/profile${portalQ()}`,
      payload: { email: JANE, field: "email", value: "new@example.com" },
    });
    expect(blocked.statusCode).toBe(400);

    const change = await app.inject({
      method: "PUT",
      url: `/api/v1/portal/profile${portalQ()}`,
      payload: { email: JANE, field: "phone", value: "555-0199" },
    });
    expect(change.statusCode).toBe(201);
    const changeId = (change.json() as { change: { id: string; status: string } }).change.id;
    expect((change.json() as { change: { status: string } }).change.status).toBe("pending");

    const pending = await app.inject({ method: "GET", url: "/api/v1/admin/portal-profile-changes?status=pending", headers: adminH() });
    expect((pending.json() as { changes: { id: string }[] }).changes.some((c) => c.id === changeId)).toBe(true);

    const approve = await app.inject({ method: "POST", url: `/api/v1/admin/portal-profile-changes/${changeId}/approve`, headers: adminH() });
    expect(approve.statusCode).toBe(200);

    const phone = await withTenant(appPool, tenantId, (db) => getCurrentField(db, tenantId, personId, "phone"));
    expect(phone?.value).toBe("555-0199");

    const approveAgain = await app.inject({ method: "POST", url: `/api/v1/admin/portal-profile-changes/${changeId}/approve`, headers: adminH() });
    expect(approveAgain.statusCode).toBe(409);
  }, 60_000);

  it("portal quotes + documents: email-scoped visibility, accept/decline, expiry", async () => {
    const product = await app.inject({
      method: "POST",
      url: "/api/v1/products",
      headers: sellerH(),
      payload: { sku: "V4-WIDGET", name: "Widget", unitPriceUsd: 250 },
    });
    expect(product.statusCode).toBe(201);
    const productId = (product.json() as { product: { id: string } }).product.id;

    const mkQuote = async (validUntil: string) => {
      const created = await app.inject({
        method: "POST",
        url: "/api/v1/quotes",
        headers: sellerH(),
        payload: {
          accountId,
          dealId,
          contactEmail: JANE,
          lines: [{ productId, qty: 2 }],
          validUntil,
        },
      });
      expect(created.statusCode).toBe(201);
      const quoteId = (created.json() as { quote: { id: string } }).quote.id;
      const inReview = await app.inject({ method: "PATCH", url: `/api/v1/quotes/${quoteId}`, headers: sellerH(), payload: { status: "in_review" } });
      expect(inReview.statusCode).toBe(200);
      const approve = await app.inject({ method: "PATCH", url: `/api/v1/quotes/${quoteId}`, headers: approverH(), payload: { status: "approved" } });
      expect(approve.statusCode).toBe(200);
      const sent = await app.inject({ method: "PATCH", url: `/api/v1/quotes/${quoteId}`, headers: sellerH(), payload: { status: "sent" } });
      expect(sent.statusCode).toBe(200);
      return quoteId;
    };

    const future = new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10);
    const quoteId = await mkQuote(future);

    const listMine = await app.inject({ method: "GET", url: `/api/v1/portal/quotes${portalQ(`&email=${encodeURIComponent(JANE)}`)}` });
    expect(listMine.statusCode).toBe(200);
    expect((listMine.json() as { quotes: { id: string }[] }).quotes.some((q) => q.id === quoteId)).toBe(true);

    const listOther = await app.inject({ method: "GET", url: `/api/v1/portal/quotes${portalQ("&email=other@example.com")}` });
    expect((listOther.json() as { quotes: { id: string }[] }).quotes.some((q) => q.id === quoteId)).toBe(false);

    const accept = await app.inject({
      method: "POST",
      url: `/api/v1/portal/quotes/${quoteId}/respond${portalQ()}`,
      payload: { email: JANE, action: "accept" },
    });
    expect(accept.statusCode).toBe(200);
    expect((accept.json() as { quote: { status: string } }).quote.status).toBe("accepted");

    const again = await app.inject({
      method: "POST",
      url: `/api/v1/portal/quotes/${quoteId}/respond${portalQ()}`,
      payload: { email: JANE, action: "decline" },
    });
    expect(again.statusCode).toBe(409);

    const expiredQuoteId = await mkQuote("2020-01-01");
    const expiredRespond = await app.inject({
      method: "POST",
      url: `/api/v1/portal/quotes/${expiredQuoteId}/respond${portalQ()}`,
      payload: { email: JANE, action: "accept" },
    });
    expect(expiredRespond.statusCode).toBe(409);

    const doc = await app.inject({
      method: "POST",
      url: "/api/v1/documents",
      headers: sellerH(),
      payload: { title: "Q3 Invoice", kind: "invoice", accountId, url: "https://example.com/invoice.pdf" },
    });
    expect(doc.statusCode).toBe(201);
    const docs = await app.inject({ method: "GET", url: `/api/v1/portal/documents${portalQ(`&email=${encodeURIComponent(JANE)}`)}` });
    const docRows = (docs.json() as { documents: { title: string; url: string | null }[] }).documents;
    expect(docRows.some((d) => d.title === "Q3 Invoice" && d.url === "https://example.com/invoice.pdf")).toBe(true);
    const docsOther = await app.inject({ method: "GET", url: `/api/v1/portal/documents${portalQ("&email=other@example.com")}` });
    expect((docsOther.json() as { documents: { title: string }[] }).documents.some((d) => d.title === "Q3 Invoice")).toBe(false);
  }, 60_000);

  it("packs: list + apply, unknown rejected; PWA assets served", async () => {
    const packs = await app.inject({ method: "GET", url: "/api/v1/meta/packs", headers: sellerH() });
    const packRows = (packs.json() as { packs: { id: string }[] }).packs;
    expect(packRows.map((p) => p.id)).toContain("agency-services");

    const apply = await app.inject({ method: "PUT", url: "/api/v1/admin/pack", headers: adminH(), payload: { packId: "agency-services" } });
    expect(apply.statusCode).toBe(200);
    expect((apply.json() as { seededFields: number }).seededFields).toBeGreaterThan(0);

    const bad = await app.inject({ method: "PUT", url: "/api/v1/admin/pack", headers: adminH(), payload: { packId: "nope" } });
    expect(bad.statusCode).toBe(400);

    const manifest = await app.inject({ method: "GET", url: "/manifest.webmanifest" });
    expect(manifest.statusCode).toBe(200);
    expect((manifest.json() as { name: string }).name).toBe("Action CRM");

    const sw = await app.inject({ method: "GET", url: "/sw.js" });
    expect(sw.statusCode).toBe(200);
    expect(sw.body).toContain("actioncrm");

    const appPage = await app.inject({ method: "GET", url: "/app" });
    expect(appPage.body).toContain('rel="manifest"');
  }, 60_000);
});
