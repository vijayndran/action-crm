import { createServer, type Server } from "node:http";
import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "../../apps/server/src/index.js";
import {
  createAppPool,
  createEntity,
  createPool,
  createUser,
  hashPassword,
  insertTenant,
  runMigrations,
  setField,
  withTenant,
} from "../../packages/db/src/index.js";

const ADMIN_URL = process.env.DATABASE_URL ?? "";
const APP_URL = process.env.APP_DATABASE_URL ?? "";
const shouldRun = ADMIN_URL.length > 0 && APP_URL.length > 0;
const TENANT_NAME = "V10 Test Tenant";
const JANE = "jane@v10.test";

interface CapturedMail {
  to: string;
  subject: string;
}

describe.skipIf(!shouldRun)("V10: worker digests, auto-response + breach emails, KB views, document history (integration)", () => {
  let app: FastifyInstance;
  let adminPool: Pool;
  let appPool: Pool;
  let mailServer: Server;
  const sentMail: CapturedMail[] = [];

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
    const admin = await createUser(adminPool, { tenantId, email: "v10-admin@demo.test", passwordHash, roles: ["admin"] });
    const approver = await createUser(adminPool, { tenantId, email: "v10-approver@demo.test", passwordHash, roles: ["approver"] });
    const seller = await createUser(adminPool, { tenantId, email: "v10-seller@demo.test", passwordHash, roles: ["seller"] });
    adminId = admin.id;
    sellerId = seller.id;
    void approver;
    await withTenant(appPool, tenantId, async (db) => {
      const account = await createEntity(db, { tenantId, entityType: "account", name: "V10 Co" });
      await setField(db, fld(account.id, "name", "V10 Co"));
      await setField(db, fld(account.id, "ownerId", sellerId));
      accountId = account.id;
      const deal = await createEntity(db, { tenantId, entityType: "deal", name: "V10 Deal" });
      await setField(db, fld(deal.id, "stage", "discovery"));
      await setField(db, fld(deal.id, "amountUsd", 10000));
      await setField(db, fld(deal.id, "accountId", account.id));
      await setField(db, fld(deal.id, "contactEmail", JANE));
      await setField(db, fld(deal.id, "ownerId", sellerId));
      dealId = deal.id;
      const person = await createEntity(db, { tenantId, entityType: "person", name: "Jane V10" });
      await setField(db, fld(person.id, "email", JANE));
      await setField(db, fld(person.id, "accountId", account.id));
    });

    mailServer = createServer((req, res) => {
      const chunks: Buffer[] = [];
      req.on("data", (c: Buffer) => chunks.push(c));
      req.on("end", () => {
        try {
          const body = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}") as { to?: string; subject?: string };
          sentMail.push({ to: body.to ?? "", subject: body.subject ?? "" });
        } catch {
          // ignore malformed captures
        }
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({ id: "mock-mail-1" }));
      });
    });
    await new Promise<void>((resolve) => mailServer.listen(0, "127.0.0.1", resolve));
    const addr = mailServer.address();
    if (!addr || typeof addr === "string") throw new Error("mail server has no port");
    process.env.EMAIL_API_URL = `http://127.0.0.1:${addr.port}/send`;

    app = buildApp({ pool: appPool, adminPool });
  }, 60_000);

  afterAll(async () => {
    if (app) await app.close();
    if (mailServer) await new Promise<void>((r) => mailServer.close(() => r()));
    delete process.env.EMAIL_API_URL;
    if (adminPool) {
      if (tenantId) await adminPool.query("DELETE FROM tenants WHERE id = $1", [tenantId]);
      await adminPool.end();
    }
    if (appPool) await appPool.end();
  });

  it("worker digests: due schedule emails + stamps, not-due untouched, manual trigger tenant-scoped", async () => {
    const sched = await app.inject({
      method: "PUT",
      url: "/api/v1/reports/digest",
      headers: sellerH(),
      payload: { frequency: "daily" },
    });
    expect(sched.statusCode).toBe(200);

    const notDue = await app.inject({ method: "POST", url: "/api/v1/admin/digests/process", headers: adminH() });
    expect(notDue.statusCode).toBe(200);
    expect((notDue.json() as { processed: number }).processed).toBe(0);

    await adminPool.query(
      "UPDATE digest_schedules SET last_sent_at = now() - interval '2 days' WHERE tenant_id = $1 AND user_id = $2",
      [tenantId, sellerId],
    );
    const before = sentMail.length;
    const processed = await app.inject({ method: "POST", url: "/api/v1/admin/digests/process", headers: adminH() });
    expect(processed.statusCode).toBe(200);
    const body = processed.json() as { processed: number; sent: number; failed: number };
    expect(body.processed).toBe(1);
    expect(body.sent).toBe(1);
    const digestMail = sentMail.slice(before).find((m) => m.to === "v10-seller@demo.test");
    expect(digestMail?.subject).toContain("daily");

    const again = await app.inject({ method: "POST", url: "/api/v1/admin/digests/process", headers: adminH() });
    expect((again.json() as { processed: number }).processed).toBe(0);
  }, 90_000);

  it("auto-response emails: portal lead + contact submission acknowledge by mail", async () => {
    const before = sentMail.length;
    const lead = await app.inject({
      method: "POST",
      url: `/api/v1/portal/leads${portalQ()}`,
      payload: { firstName: "Jane", lastName: "V10", company: "V10 Co", email: JANE, description: "interested" },
    });
    expect(lead.statusCode).toBe(201);
    const leadMail = sentMail.slice(before).find((m) => m.to === JANE && m.subject.includes("received your request"));
    expect(leadMail).toBeTruthy();

    const beforeContact = sentMail.length;
    const contact = await app.inject({
      method: "POST",
      url: `/api/v1/portal/contacts${portalQ()}`,
      payload: { firstName: "John", lastName: "V10", email: "john@v10.test", description: "hello" },
    });
    expect(contact.statusCode).toBe(201);
    const contactMail = sentMail.slice(beforeContact).find((m) => m.to === "john@v10.test");
    expect(contactMail?.subject).toContain("Thanks for contacting us");
  }, 90_000);

  it("SLA breach escalation emails the case owner", async () => {
    const queueRes = await app.inject({
      method: "POST",
      url: "/api/v1/omnichannel/queues",
      headers: adminH(),
      payload: { name: "V10 Support", type: "support", isDefault: true, firstResponseHours: 1, resolutionHours: 2 },
    });
    expect(queueRes.statusCode).toBe(201);

    const caseRes = await app.inject({
      method: "POST",
      url: "/api/v1/cases",
      headers: sellerH(),
      payload: { subject: "V10 breach case", priority: "high", accountId },
    });
    expect(caseRes.statusCode).toBe(201);
    const caseId = (caseRes.json() as { case: { id: string } }).case.id;

    await adminPool.query(
      "UPDATE sla_records SET first_response_due = now() - interval '2 hours', resolution_due = now() - interval '1 hour' WHERE tenant_id = $1 AND case_id = $2",
      [tenantId, caseId],
    );
    const assign = await app.inject({
      method: "POST",
      url: `/api/v1/omnichannel/cases/${caseId}/assign`,
      headers: adminH(),
      payload: { userId: sellerId },
    });
    expect(assign.statusCode).toBe(200);

    const before = sentMail.length;
    const escalate = await app.inject({ method: "POST", url: "/api/v1/omnichannel/sla/escalate", headers: adminH() });
    expect(escalate.statusCode).toBe(200);
    expect((escalate.json() as { created: number }).created).toBeGreaterThanOrEqual(1);
    const breachMail = sentMail.slice(before).find((m) => m.subject.includes("SLA breach"));
    expect(breachMail?.to).toBe("v10-seller@demo.test");
  }, 90_000);

  it("KB view analytics: portal reads increment the counter", async () => {
    const created = await app.inject({
      method: "POST",
      url: "/api/v1/knowledge/articles",
      headers: sellerH(),
      payload: { title: "V10 analytics guide", content: "hello views", category: "Ops" },
    });
    expect(created.statusCode).toBe(201);
    const articleId = (created.json() as { article: { id: string } }).article.id;
    const publish = await app.inject({ method: "POST", url: `/api/v1/knowledge/articles/${articleId}/publish`, headers: sellerH() });
    expect(publish.statusCode).toBe(200);

    const first = await app.inject({ method: "GET", url: `/api/v1/portal/knowledge/${articleId}${portalQ()}` });
    expect(first.statusCode).toBe(200);
    expect((first.json() as { article: { viewCount: number } }).article.viewCount).toBe(1);

    const second = await app.inject({ method: "GET", url: `/api/v1/portal/knowledge/${articleId}${portalQ()}` });
    expect((second.json() as { article: { viewCount: number } }).article.viewCount).toBe(2);

    const internal = await app.inject({ method: "GET", url: `/api/v1/knowledge/articles/${articleId}`, headers: sellerH() });
    expect((internal.json() as { article: { viewCount: number } }).article.viewCount).toBe(2);
  }, 90_000);

  it("document version history: field lineage with provenance, oldest first", async () => {
    const doc = await app.inject({
      method: "POST",
      url: "/api/v1/documents",
      headers: sellerH(),
      payload: { title: "V10 History Doc", kind: "contract", accountId, url: "https://example.com/v10.pdf", notes: "first draft" },
    });
    expect(doc.statusCode).toBe(201);
    const docId = (doc.json() as { document: { id: string } }).document.id;

    const patch1 = await app.inject({
      method: "PATCH",
      url: `/api/v1/documents/${docId}`,
      headers: sellerH(),
      payload: { notes: "second draft" },
    });
    expect(patch1.statusCode).toBe(200);
    const patch2 = await app.inject({
      method: "PATCH",
      url: `/api/v1/documents/${docId}`,
      headers: sellerH(),
      payload: { notes: "final draft" },
    });
    expect(patch2.statusCode).toBe(200);

    const history = await app.inject({ method: "GET", url: `/api/v1/documents/${docId}/history`, headers: sellerH() });
    expect(history.statusCode).toBe(200);
    const body = history.json() as { history: Array<{ field: string; versions: Array<{ value: unknown }> }> };
    const notesEntry = body.history.find((h) => h.field === "notes");
    expect(notesEntry).toBeTruthy();
    expect(notesEntry?.versions.map((v) => v.value)).toEqual(["first draft", "second draft", "final draft"]);

    const missing = await app.inject({
      method: "GET",
      url: `/api/v1/documents/00000000-0000-4000-8000-000000000000/history`,
      headers: sellerH(),
    });
    expect(missing.statusCode).toBe(404);
    void dealId;
  }, 90_000);
});
