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
const TENANT_NAME = "V11 Test Tenant";
const JANE = "jane@v11.test";

describe.skipIf(!shouldRun)("V11: portal lead scoring/assignment, portal KB ratings, escalation chains, doc folders, route sequencing, parts purchasing (integration)", () => {
  let app: FastifyInstance;
  let adminPool: Pool;
  let appPool: Pool;
  let tenantId = "";
  let adminId = "";
  let sellerId = "";
  let accountId = "";
  let dealId = "";

  const headersFor = (userId: string, role: string) => ({
    "x-tenant-id": tenantId,
    "x-user-id": userId,
    "x-user-roles": role,
  });
  const adminH = () => headersFor(adminId, "admin");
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
    const admin = await createUser(adminPool, { tenantId, email: "v11-admin@demo.test", passwordHash, roles: ["admin"] });
    const approver = await createUser(adminPool, { tenantId, email: "v11-approver@demo.test", passwordHash, roles: ["approver"] });
    const seller = await createUser(adminPool, { tenantId, email: "v11-seller@demo.test", passwordHash, roles: ["seller"] });
    adminId = admin.id;
    sellerId = seller.id;
    void approver;
    await withTenant(appPool, tenantId, async (db) => {
      const account = await createEntity(db, { tenantId, entityType: "account", name: "V11 Co" });
      await setField(db, fld(account.id, "name", "V11 Co"));
      await setField(db, fld(account.id, "ownerId", sellerId));
      accountId = account.id;
      const deal = await createEntity(db, { tenantId, entityType: "deal", name: "V11 Deal" });
      await setField(db, fld(deal.id, "stage", "discovery"));
      await setField(db, fld(deal.id, "amountUsd", 10000));
      await setField(db, fld(deal.id, "accountId", account.id));
      await setField(db, fld(deal.id, "daysSinceReply", 20));
      dealId = deal.id;
      const person = await createEntity(db, { tenantId, entityType: "person", name: "Jane V11" });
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

  it("portal lead: territory auto-assign + AI lead score on submission; internal lead scored too", async () => {
    const territory = await app.inject({
      method: "POST",
      url: "/api/v1/territories",
      headers: adminH(),
      payload: {
        name: "V11 Northwind",
        type: "industry",
        criteria: [{ field: "company", op: "contains", value: "Northwind" }],
        ownerId: sellerId,
      },
    });
    expect(territory.statusCode).toBe(201);

    const portalLead = await app.inject({
      method: "POST",
      url: `/api/v1/portal/leads${portalQ()}`,
      payload: { firstName: "Pat", lastName: "Prospect", company: "Northwind Traders", email: "pat@v11.test", source: "website" },
    });
    expect(portalLead.statusCode).toBe(201);
    const portalLeadId = (portalLead.json() as { lead: { id: string } }).lead.id;

    const owner = await withTenant(appPool, tenantId, (db) =>
      getCurrentField(db, tenantId, portalLeadId, "ownerId"),
    );
    expect(owner?.value).toBe(sellerId);

    const scores = await adminPool.query<{ n: string }>(
      "SELECT count(*)::text AS n FROM ai_scores WHERE tenant_id = $1 AND entity_id = $2 AND score_type = 'lead_score'",
      [tenantId, portalLeadId],
    );
    expect(Number(scores.rows[0]?.n ?? 0)).toBeGreaterThanOrEqual(1);

    const internal = await app.inject({
      method: "POST",
      url: "/api/v1/leads",
      headers: sellerH(),
      payload: { firstName: "Ina", lastName: "Internal", company: "Northwind Labs", email: "ina@v11.test" },
    });
    expect(internal.statusCode).toBe(201);
    const internalId = (internal.json() as { lead: { id: string } }).lead.id;
    const internalScores = await adminPool.query<{ n: string }>(
      "SELECT count(*)::text AS n FROM ai_scores WHERE tenant_id = $1 AND entity_id = $2 AND score_type = 'lead_score'",
      [tenantId, internalId],
    );
    expect(Number(internalScores.rows[0]?.n ?? 0)).toBeGreaterThanOrEqual(1);
  }, 90_000);

  it("portal KB ratings: email-keyed dedupe, session rating, analytics totals", async () => {
    const created = await app.inject({
      method: "POST",
      url: "/api/v1/knowledge/articles",
      headers: sellerH(),
      payload: { title: "V11 rated guide", content: "rate me" },
    });
    expect(created.statusCode).toBe(201);
    const articleId = (created.json() as { article: { id: string } }).article.id;
    const publish = await app.inject({ method: "POST", url: `/api/v1/knowledge/articles/${articleId}/publish`, headers: sellerH() });
    expect(publish.statusCode).toBe(200);

    const detail = await app.inject({ method: "GET", url: `/api/v1/portal/knowledge/${articleId}${portalQ()}` });
    expect(detail.statusCode).toBe(200);
    expect((detail.json() as { rating: { helpful: number } }).rating.helpful).toBe(0);

    const rate1 = await app.inject({
      method: "POST",
      url: `/api/v1/portal/knowledge/${articleId}/ratings${portalQ()}`,
      payload: { email: JANE, helpful: true },
    });
    expect(rate1.statusCode).toBe(200);
    expect((rate1.json() as { summary: { helpful: number; notHelpful: number } }).summary.helpful).toBe(1);

    const rate2 = await app.inject({
      method: "POST",
      url: `/api/v1/portal/knowledge/${articleId}/ratings${portalQ()}`,
      payload: { email: JANE, helpful: false },
    });
    const summary2 = (rate2.json() as { summary: { helpful: number; notHelpful: number } }).summary;
    expect(summary2.helpful).toBe(0);
    expect(summary2.notHelpful).toBe(1);

    const analytics = await app.inject({ method: "GET", url: "/api/v1/knowledge/analytics", headers: sellerH() });
    expect(analytics.statusCode).toBe(200);
    const analyticsBody = analytics.json() as { totalViews: number; topArticles: Array<{ id: string; viewCount: number }> };
    expect(analyticsBody.totalViews).toBeGreaterThanOrEqual(1);
    expect(analyticsBody.topArticles.some((a) => a.id === articleId)).toBe(true);
  }, 90_000);

  it("workflow escalation chain: template rule → scheduled action ages → escalation action once", async () => {
    const templates = await app.inject({ method: "GET", url: "/api/v1/workflows/templates", headers: sellerH() });
    expect((templates.json() as { templates: { id: string }[] }).templates.some((t) => t.id === "stale-deal-14d")).toBe(true);

    const applied = await app.inject({
      method: "POST",
      url: "/api/v1/workflows/from-template",
      headers: adminH(),
      payload: { templateId: "stale-deal-14d", escalationDelayHours: 1 },
    });
    expect(applied.statusCode).toBe(201);

    const processed = await app.inject({ method: "POST", url: "/api/v1/workflows/process-scheduled", headers: adminH() });
    expect(processed.statusCode).toBe(200);
    expect((processed.json() as { created: number }).created).toBeGreaterThanOrEqual(1);

    const srcAction = await adminPool.query<{ id: string }>(
      `SELECT id FROM actions WHERE tenant_id = $1 AND payload->>'workflowRuleId' IS NOT NULL ORDER BY created_at DESC LIMIT 1`,
      [tenantId],
    );
    expect(srcAction.rows[0]).toBeTruthy();
    await adminPool.query("UPDATE actions SET created_at = now() - interval '2 hours' WHERE id = $1", [srcAction.rows[0]!.id]);

    const escalated = await app.inject({ method: "POST", url: "/api/v1/workflows/process-escalations", headers: adminH() });
    expect(escalated.statusCode).toBe(200);
    expect((escalated.json() as { created: number }).created).toBeGreaterThanOrEqual(1);

    const again = await app.inject({ method: "POST", url: "/api/v1/workflows/process-escalations", headers: adminH() });
    expect((again.json() as { created: number }).created).toBe(0);
  }, 90_000);

  it("document folders: create, assign, filter list, delete", async () => {
    const folder = await app.inject({
      method: "POST",
      url: "/api/v1/documents/folders",
      headers: sellerH(),
      payload: { name: "Contracts 2026" },
    });
    expect(folder.statusCode).toBe(201);
    const folderId = (folder.json() as { folder: { id: string } }).folder.id;

    const dup = await app.inject({
      method: "POST",
      url: "/api/v1/documents/folders",
      headers: sellerH(),
      payload: { name: "Contracts 2026" },
    });
    expect(dup.statusCode).toBe(409);

    const doc = await app.inject({
      method: "POST",
      url: "/api/v1/documents",
      headers: sellerH(),
      payload: { title: "V11 folder doc", kind: "contract", accountId, url: "https://example.com/c.pdf" },
    });
    expect(doc.statusCode).toBe(201);
    const docId = (doc.json() as { document: { id: string } }).document.id;

    const assign = await app.inject({
      method: "POST",
      url: `/api/v1/documents/${docId}/folder`,
      headers: sellerH(),
      payload: { folderId },
    });
    expect(assign.statusCode).toBe(200);

    const filtered = await app.inject({ method: "GET", url: `/api/v1/documents?folderId=${folderId}`, headers: sellerH() });
    const rows = (filtered.json() as { documents: Array<{ id: string; folderId: string | null }> }).documents;
    expect(rows.some((d) => d.id === docId && d.folderId === folderId)).toBe(true);

    const del = await app.inject({ method: "DELETE", url: `/api/v1/documents/folders/${folderId}`, headers: sellerH() });
    expect(del.statusCode).toBe(200);
  }, 90_000);

  it("parts purchasing + low-stock filter; dispatch route sequencing by coordinates", async () => {
    const part = await app.inject({
      method: "POST",
      url: "/api/v1/parts",
      headers: adminH(),
      payload: { sku: "ROUTE-1", name: "Route part", quantity: 2, unitPriceUsd: 10 },
    });
    expect(part.statusCode).toBe(201);
    const partId = (part.json() as { part: { id: string } }).part.id;

    const low = await app.inject({ method: "GET", url: "/api/v1/parts?lowStock=5", headers: sellerH() });
    expect((low.json() as { parts: { id: string }[] }).parts.some((p) => p.id === partId)).toBe(true);

    const purchase = await app.inject({
      method: "POST",
      url: `/api/v1/parts/${partId}/purchase`,
      headers: adminH(),
      payload: { quantity: 10, supplierEmail: "supplier@demo.test" },
    });
    expect(purchase.statusCode).toBe(200);
    expect((purchase.json() as { part: { quantity: number } }).part.quantity).toBe(12);

    const notLow = await app.inject({ method: "GET", url: "/api/v1/parts?lowStock=5", headers: sellerH() });
    expect((notLow.json() as { parts: { id: string }[] }).parts.some((p) => p.id === partId)).toBe(false);

    const tomorrow = new Date(Date.now() + 24 * 3600_000);
    const day = tomorrow.toISOString().slice(0, 10);
    const mkWo = async (title: string, hour: number, lat: number, lng: number) => {
      const when = new Date(tomorrow);
      when.setHours(hour, 0, 0, 0);
      const res = await app.inject({
        method: "POST",
        url: "/api/v1/work-orders",
        headers: sellerH(),
        payload: { title, technicianId: sellerId, scheduledAt: when.toISOString(), durationHours: 0.5, addressLat: lat, addressLng: lng },
      });
      expect(res.statusCode).toBe(201);
      return (res.json() as { workOrder: { id: string } }).workOrder.id;
    };
    const farId = await mkWo("Far stop", 9, 3.2, 101.7);
    const nearId = await mkWo("Near stop", 10, 3.01, 101.01);
    const midId = await mkWo("Mid stop", 11, 3.05, 101.05);

    const dispatch = await app.inject({ method: "GET", url: `/api/v1/work-orders/dispatch?date=${day}`, headers: sellerH() });
    expect(dispatch.statusCode).toBe(200);
    const body = dispatch.json() as { technicians: Array<{ technicianId: string; route: string[] }> };
    const tech = body.technicians.find((t) => t.technicianId === sellerId);
    expect(tech?.route).toEqual([farId, midId, nearId]);
  }, 90_000);
});
