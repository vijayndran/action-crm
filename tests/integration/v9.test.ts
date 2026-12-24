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
} from "../../packages/db/src/index.js";

const ADMIN_URL = process.env.DATABASE_URL ?? "";
const APP_URL = process.env.APP_DATABASE_URL ?? "";
const shouldRun = ADMIN_URL.length > 0 && APP_URL.length > 0;
const TENANT_NAME = "V9 Test Tenant";
const JANE = "jane@v9.test";

describe.skipIf(!shouldRun)("V9: auto-apply, parts, KB approval, chatter groups, territory quotas, skill routing, narrative, counters (integration)", () => {
  let app: FastifyInstance;
  let adminPool: Pool;
  let appPool: Pool;
  let tenantId = "";
  let adminId = "";
  let approverId = "";
  let sellerId = "";
  let accountId = "";
  let dealId = "";

  const headersFor = (userId: string, role: string) => ({
    "x-tenant-id": tenantId,
    "x-user-id": userId,
    "x-user-roles": role,
  });
  const adminH = () => headersFor(adminId, "admin");
  const approverH = () => headersFor(approverId, "approver");
  const sellerH = () => headersFor(sellerId, "seller");
  const portalQ = (extra = "") => `?tenant=${encodeURIComponent(TENANT_NAME)}${extra}`;

  function fld(entityId: string, name: string, value: unknown) {
    return { tenantId, entityId, field: name, value, sourceId: "test/setup", confidence: 1, model: "test", promptVersion: "v1" };
  }

  beforeAll(async () => {
    await runMigrations(ADMIN_URL);
    adminPool = createPool(ADMIN_URL);
    appPool = createAppPool(APP_URL);
    const tenant = await insertTenant(adminPool, TENANT_NAME);
    tenantId = tenant.id;
    const passwordHash = await hashPassword("password123");
    const admin = await createUser(adminPool, { tenantId, email: "v9-admin@demo.test", passwordHash, roles: ["admin"] });
    const approver = await createUser(adminPool, { tenantId, email: "v9-approver@demo.test", passwordHash, roles: ["approver"] });
    const seller = await createUser(adminPool, { tenantId, email: "v9-seller@demo.test", passwordHash, roles: ["seller"] });
    adminId = admin.id;
    approverId = approver.id;
    sellerId = seller.id;
    await withTenant(appPool, tenantId, async (db) => {
      const account = await createEntity(db, { tenantId, entityType: "account", name: "V9 Co" });
      await setField(db, fld(account.id, "name", "V9 Co"));
      await setField(db, fld(account.id, "ownerId", sellerId));
      accountId = account.id;
      const deal = await createEntity(db, { tenantId, entityType: "deal", name: "V9 Deal" });
      await setField(db, fld(deal.id, "stage", "discovery"));
      await setField(db, fld(deal.id, "amountUsd", 30000));
      await setField(db, fld(deal.id, "accountId", account.id));
      await setField(db, fld(deal.id, "ownerId", sellerId));
      await setField(db, fld(deal.id, "contactEmail", JANE));
      dealId = deal.id;
      const person = await createEntity(db, { tenantId, entityType: "person", name: "Jane V9" });
      await setField(db, fld(person.id, "email", JANE));
      await setField(db, fld(person.id, "accountId", account.id));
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

  it("capture auto-apply: allowlisted fields apply at ingest, others stay pending", async () => {
    const policy = await app.inject({
      method: "PUT",
      url: "/api/v1/admin/capture-policy",
      headers: adminH(),
      payload: { autoApplyFields: ["daysSinceReply", "hasChampion"], minConfidence: 0.5 },
    });
    expect(policy.statusCode).toBe(200);

    const badPolicy = await app.inject({
      method: "PUT",
      url: "/api/v1/admin/capture-policy",
      headers: adminH(),
      payload: { autoApplyFields: ["stage"], minConfidence: 9 },
    });
    expect(badPolicy.statusCode).toBe(400);

    const ingest = await app.inject({
      method: "POST",
      url: "/api/v1/capture/ingest",
      headers: sellerH(),
      payload: {
        sourceType: "email",
        sourceId: "v9-mail-1",
        entityId: dealId,
        text: "Great call. Our champion Sarah confirmed the budget is $90,000.",
      },
    });
    expect(ingest.statusCode).toBe(201);
    const body = ingest.json() as {
      autoApplied: number;
      suggestions: Array<{ field: string; status: string }>;
    };
    expect(body.autoApplied).toBeGreaterThanOrEqual(2);
    const byField = new Map(body.suggestions.map((s) => [s.field, s.status]));
    expect(byField.get("hasChampion")).toBe("applied");
    expect(byField.get("daysSinceReply")).toBe("applied");
    expect(byField.get("amountUsd")).toBe("pending");

    const champion = await withTenant(appPool, tenantId, (db) =>
      getCurrentField(db, tenantId, dealId, "hasChampion"),
    );
    expect(champion?.value).toBe(true);
  }, 90_000);

  it("parts inventory: create, attach, deduct on complete, insufficient stock blocks completion", async () => {
    const part = await app.inject({
      method: "POST",
      url: "/api/v1/parts",
      headers: adminH(),
      payload: { sku: "SEAL-1", name: "Pump seal kit", quantity: 5, unitPriceUsd: 40 },
    });
    expect(part.statusCode).toBe(201);
    const partId = (part.json() as { part: { id: string } }).part.id;

    const dup = await app.inject({
      method: "POST",
      url: "/api/v1/parts",
      headers: adminH(),
      payload: { sku: "SEAL-1", name: "Dup", quantity: 1 },
    });
    expect(dup.statusCode).toBe(409);

    const sellerCreate = await app.inject({
      method: "POST",
      url: "/api/v1/parts",
      headers: sellerH(),
      payload: { sku: "SEAL-2", name: "Nope", quantity: 1 },
    });
    expect(sellerCreate.statusCode).toBe(403);

    const wo = await app.inject({
      method: "POST",
      url: "/api/v1/work-orders",
      headers: sellerH(),
      payload: { title: "Fix pump", accountId, technicianId: sellerId, scheduledAt: new Date(Date.now() + 7200_000).toISOString(), durationHours: 1 },
    });
    expect(wo.statusCode).toBe(201);
    const woId = (wo.json() as { workOrder: { id: string } }).workOrder.id;

    const attach = await app.inject({
      method: "POST",
      url: `/api/v1/work-orders/${woId}/parts`,
      headers: sellerH(),
      payload: { partId, quantity: 2 },
    });
    expect(attach.statusCode).toBe(201);

    const patch = (status: string) =>
      app.inject({ method: "PATCH", url: `/api/v1/work-orders/${woId}`, headers: sellerH(), payload: { status } });
    expect((await patch("dispatched")).statusCode).toBe(200);
    expect((await patch("in_progress")).statusCode).toBe(200);
    expect((await patch("completed")).statusCode).toBe(200);

    const partsAfter = await app.inject({ method: "GET", url: "/api/v1/parts", headers: sellerH() });
    const stock = (partsAfter.json() as { parts: Array<{ id: string; quantity: number }> }).parts.find((p) => p.id === partId);
    expect(stock?.quantity).toBe(3);

    // Insufficient stock blocks completion.
    const wo2 = await app.inject({
      method: "POST",
      url: "/api/v1/work-orders",
      headers: sellerH(),
      payload: { title: "Big fix", accountId, technicianId: sellerId, scheduledAt: new Date(Date.now() + 5 * 3600_000).toISOString(), durationHours: 1 },
    });
    const wo2Id = (wo2.json() as { workOrder: { id: string } }).workOrder.id;
    await app.inject({
      method: "POST",
      url: `/api/v1/work-orders/${wo2Id}/parts`,
      headers: sellerH(),
      payload: { partId, quantity: 99 },
    });
    await app.inject({ method: "PATCH", url: `/api/v1/work-orders/${wo2Id}`, headers: sellerH(), payload: { status: "dispatched" } });
    await app.inject({ method: "PATCH", url: `/api/v1/work-orders/${wo2Id}`, headers: sellerH(), payload: { status: "in_progress" } });
    const completeBlocked = await app.inject({
      method: "PATCH",
      url: `/api/v1/work-orders/${wo2Id}`,
      headers: sellerH(),
      payload: { status: "completed" },
    });
    expect(completeBlocked.statusCode).toBe(409);
  }, 90_000);

  it("KB approval workflow: submit → writer publish blocked → approver publish; versions + ratings", async () => {
    const created = await app.inject({
      method: "POST",
      url: "/api/v1/knowledge/articles",
      headers: sellerH(),
      payload: { title: "V9 Guide", content: "draft v1" },
    });
    expect(created.statusCode).toBe(201);
    const articleId = (created.json() as { article: { id: string } }).article.id;

    const submit = await app.inject({ method: "POST", url: `/api/v1/knowledge/articles/${articleId}/submit-review`, headers: sellerH() });
    expect(submit.statusCode).toBe(200);
    expect((submit.json() as { article: { status: string } }).article.status).toBe("pending_review");

    const writerPublish = await app.inject({ method: "POST", url: `/api/v1/knowledge/articles/${articleId}/publish`, headers: sellerH() });
    expect(writerPublish.statusCode).toBe(403);

    const approverPublish = await app.inject({ method: "POST", url: `/api/v1/knowledge/articles/${articleId}/publish`, headers: approverH() });
    expect(approverPublish.statusCode).toBe(200);
    expect((approverPublish.json() as { article: { status: string } }).article.status).toBe("published");

    const patched = await app.inject({
      method: "PATCH",
      url: `/api/v1/knowledge/articles/${articleId}`,
      headers: sellerH(),
      payload: { content: "draft v2" },
    });
    expect(patched.statusCode).toBe(200);
    const versions = await app.inject({ method: "GET", url: `/api/v1/knowledge/articles/${articleId}/versions`, headers: sellerH() });
    expect((versions.json() as { versions: Array<{ content: string }> }).versions.some((v) => v.content === "draft v1")).toBe(true);

    const rate = await app.inject({
      method: "POST",
      url: `/api/v1/knowledge/articles/${articleId}/ratings`,
      headers: sellerH(),
      payload: { helpful: true },
    });
    expect(rate.statusCode).toBe(200);
  }, 90_000);

  it("chatter groups + hashtags: member posting, feed inclusion, tag search, non-member blocked", async () => {
    const group = await app.inject({
      method: "POST",
      url: "/api/v1/chatter/groups",
      headers: sellerH(),
      payload: { name: "Launch crew" },
    });
    expect(group.statusCode).toBe(201);
    const groupId = (group.json() as { group: { id: string } }).group.id;

    const addMember = await app.inject({
      method: "POST",
      url: `/api/v1/chatter/groups/${groupId}/members`,
      headers: sellerH(),
      payload: { userId: approverId },
    });
    expect(addMember.statusCode).toBe(200);

    const post = await app.inject({
      method: "POST",
      url: "/api/v1/chatter/posts",
      headers: sellerH(),
      payload: { recordType: "group", recordId: groupId, content: "launch checklist #launch" },
    });
    expect(post.statusCode).toBe(201);
    expect((post.json() as { post: { tags: string[] } }).post.tags).toContain("launch");

    const feed = await app.inject({ method: "GET", url: "/api/v1/chatter/feed", headers: approverH() });
    const feedPosts = (feed.json() as { posts: { recordType: string; recordId: string }[] }).posts;
    expect(feedPosts.some((p) => p.recordType === "group" && p.recordId === groupId)).toBe(true);

    const byTag = await app.inject({ method: "GET", url: "/api/v1/chatter/hashtags/launch", headers: approverH() });
    expect((byTag.json() as { posts: { id: string }[] }).posts.length).toBeGreaterThanOrEqual(1);

    const outsider = await app.inject({
      method: "POST",
      url: "/api/v1/chatter/posts",
      headers: adminH(),
      payload: { recordType: "group", recordId: groupId, content: "intruder" },
    });
    expect(outsider.statusCode).toBe(403);
  }, 90_000);

  it("territory quotas + hierarchy attainment + transfer", async () => {
    const parent = await app.inject({
      method: "POST",
      url: "/api/v1/territories",
      headers: adminH(),
      payload: { name: "V9 APAC", type: "region", criteria: [{ field: "region", op: "equals", value: "APAC" }], ownerId: approverId },
    });
    expect(parent.statusCode).toBe(201);
    const parentId = (parent.json() as { territory: { id: string } }).territory.id;

    const child = await app.inject({
      method: "POST",
      url: "/api/v1/territories",
      headers: adminH(),
      payload: { name: "V9 SG", type: "region", criteria: [{ field: "region", op: "equals", value: "Singapore" }], parentId, ownerId: sellerId },
    });
    expect(child.statusCode).toBe(201);
    const childId = (child.json() as { territory: { id: string } }).territory.id;

    const quota = await app.inject({
      method: "PUT",
      url: `/api/v1/territories/${childId}/quota`,
      headers: adminH(),
      payload: { periodType: "month", quotaUsd: 40000 },
    });
    expect(quota.statusCode).toBe(200);

    const sgAccountId = await withTenant(appPool, tenantId, async (db) => {
      const account = await createEntity(db, { tenantId, entityType: "account", name: "SG V9 Co" });
      await setField(db, fld(account.id, "region", "Singapore"));
      await setField(db, fld(account.id, "ownerId", sellerId));
      const deal = await createEntity(db, { tenantId, entityType: "deal", name: "SG V9 Deal" });
      await setField(db, fld(deal.id, "stage", "closed"));
      await setField(db, fld(deal.id, "amountUsd", 20000));
      await setField(db, fld(deal.id, "accountId", account.id));
      await setField(db, fld(deal.id, "expectedCloseDate", new Date().toISOString().slice(0, 10)));
      return account.id;
    });

    const attainment = await app.inject({ method: "GET", url: `/api/v1/territories/${childId}/attainment`, headers: sellerH() });
    const attBody = attainment.json() as { wonUsd: number; quotaUsd: number | null; attainmentPct: number | null };
    expect(attBody.wonUsd).toBeGreaterThanOrEqual(20000);
    expect(attBody.quotaUsd).toBe(40000);
    expect(attBody.attainmentPct).toBeGreaterThanOrEqual(50);

    const transfer = await app.inject({
      method: "POST",
      url: `/api/v1/territories/${childId}/transfer`,
      headers: adminH(),
      payload: { accountIds: [sgAccountId], toTerritoryId: parentId },
    });
    expect(transfer.statusCode).toBe(200);
    expect((transfer.json() as { transferred: number }).transferred).toBe(1);
    const stamped = await withTenant(appPool, tenantId, (db) =>
      getCurrentField(db, tenantId, sgAccountId, "territoryId"),
    );
    expect(stamped?.value).toBe(parentId);
  }, 90_000);

  it("omnichannel skill routing + queue cases; einstein narrative", async () => {
    await adminPool.query("UPDATE users SET skills = $1 WHERE tenant_id = $2 AND id = $3", [["billing"], tenantId, sellerId]);

    const queueRes = await app.inject({
      method: "POST",
      url: "/api/v1/omnichannel/queues",
      headers: adminH(),
      payload: { name: "Billing", type: "billing", isDefault: false, firstResponseHours: 4, resolutionHours: 24 },
    });
    expect(queueRes.statusCode).toBe(201);
    const queueId = (queueRes.json() as { queue: { id: string } }).queue.id;

    const rule = await app.inject({
      method: "POST",
      url: "/api/v1/omnichannel/rules",
      headers: adminH(),
      payload: {
        queueId,
        conditionField: "subject",
        conditionOp: "contains",
        conditionValue: "invoice",
        assigneeType: "skill",
        priority: 1,
      },
    });
    expect(rule.statusCode).toBe(201);

    const caseRes = await app.inject({
      method: "POST",
      url: "/api/v1/cases",
      headers: approverH(),
      payload: { subject: "Invoice question", priority: "medium", accountId },
    });
    expect(caseRes.statusCode).toBe(201);
    const caseId = (caseRes.json() as { case: { id: string } }).case.id;

    const owner = await withTenant(appPool, tenantId, (db) =>
      getCurrentField(db, tenantId, caseId, "ownerId"),
    );
    expect(owner?.value).toBe(sellerId);

    const queueCases = await app.inject({ method: "GET", url: `/api/v1/omnichannel/queues/${queueId}/cases`, headers: sellerH() });
    expect(queueCases.statusCode).toBe(200);
    expect((queueCases.json() as { cases: { id: string }[] }).cases.some((c) => c.id === caseId)).toBe(true);

    const narrative = await app.inject({
      method: "POST",
      url: "/api/v1/einstein/narrative",
      headers: sellerH(),
      payload: { entityType: "deal", entityId: dealId },
    });
    expect(narrative.statusCode).toBe(200);
    const narrativeBody = narrative.json() as { narrative: string; source: string };
    expect(narrativeBody.narrative.length).toBeGreaterThan(10);
    expect(["template", "model"]).toContain(narrativeBody.source);
  }, 90_000);

  it("portal counter-offers: submit, admin accept applies price, reject path", async () => {
    const product = await app.inject({
      method: "POST",
      url: "/api/v1/products",
      headers: sellerH(),
      payload: { sku: "V9-WIDGET", name: "Widget9", unitPriceUsd: 500 },
    });
    expect(product.statusCode).toBe(201);
    const productId = (product.json() as { product: { id: string } }).product.id;

    const quoteRes = await app.inject({
      method: "POST",
      url: "/api/v1/quotes",
      headers: sellerH(),
      payload: { accountId, dealId, contactEmail: JANE, lines: [{ productId, qty: 2 }] },
    });
    expect(quoteRes.statusCode).toBe(201);
    const quoteId = (quoteRes.json() as { quote: { id: string } }).quote.id;
    await app.inject({ method: "PATCH", url: `/api/v1/quotes/${quoteId}`, headers: sellerH(), payload: { status: "in_review" } });
    await app.inject({ method: "PATCH", url: `/api/v1/quotes/${quoteId}`, headers: approverH(), payload: { status: "approved" } });
    await app.inject({ method: "PATCH", url: `/api/v1/quotes/${quoteId}`, headers: sellerH(), payload: { status: "sent" } });

    const counter = await app.inject({
      method: "POST",
      url: `/api/v1/portal/quotes/${quoteId}/counter${portalQ()}`,
      payload: { email: JANE, message: "Can you do 800 total?", proposedTotalUsd: 800 },
    });
    expect(counter.statusCode).toBe(201);
    const counterId = (counter.json() as { counter: { id: string; status: string } }).counter.id;
    expect((counter.json() as { counter: { status: string } }).counter.status).toBe("pending");

    const accept = await app.inject({
      method: "PATCH",
      url: `/api/v1/admin/portal-quote-counters/${counterId}`,
      headers: adminH(),
      payload: { decision: "accept" },
    });
    expect(accept.statusCode).toBe(200);
    const total = await withTenant(appPool, tenantId, (db) =>
      getCurrentField(db, tenantId, quoteId, "totalUsd"),
    );
    expect(total?.value).toBe(800);

    const decideAgain = await app.inject({
      method: "PATCH",
      url: `/api/v1/admin/portal-quote-counters/${counterId}`,
      headers: adminH(),
      payload: { decision: "reject" },
    });
    expect(decideAgain.statusCode).toBe(409);
  }, 90_000);
});
