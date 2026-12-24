import { createHmac } from "node:crypto";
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
const TENANT_NAME = "V7 Test Tenant";
const JANE = "jane@v7.test";

const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
function base32Decode(input: string): Buffer {
  const bits: number[] = [];
  let value = 0;
  let length = 0;
  for (const ch of input.replace(/=+$/, "").toUpperCase()) {
    const idx = B32.indexOf(ch);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    length += 5;
    if (length >= 8) {
      bits.push((value >>> (length - 8)) & 0xff);
      length -= 8;
    }
  }
  return Buffer.from(bits);
}
function totpCode(secretB32: string, counter: number): string {
  const key = base32Decode(secretB32);
  const buf = Buffer.alloc(8);
  buf.writeBigUInt64BE(BigInt(counter));
  const hmac = createHmac("sha1", key).update(buf).digest();
  const offset = (hmac[hmac.length - 1] ?? 0) & 0x0f;
  const code =
    (((hmac[offset] ?? 0) & 0x7f) << 24) |
    (((hmac[offset + 1] ?? 0) & 0xff) << 16) |
    (((hmac[offset + 2] ?? 0) & 0xff) << 8) |
    ((hmac[offset + 3] ?? 0) & 0xff);
  return String(code % 1_000_000).padStart(6, "0");
}

describe.skipIf(!shouldRun)("V7: parity gaps — throttle, projects/tasks, calendar, studio, security groups, portal auth (integration)", () => {
  let app: FastifyInstance;
  let adminPool: Pool;
  let appPool: Pool;
  let tenantId = "";
  let adminId = "";
  let approverId = "";
  let sellerId = "";
  let accountId = "";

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
    const admin = await createUser(adminPool, { tenantId, email: "v7-admin@demo.test", passwordHash, roles: ["admin"] });
    const approver = await createUser(adminPool, { tenantId, email: "v7-approver@demo.test", passwordHash, roles: ["approver"] });
    const seller = await createUser(adminPool, { tenantId, email: "v7-seller@demo.test", passwordHash, roles: ["seller"] });
    adminId = admin.id;
    approverId = approver.id;
    sellerId = seller.id;

    await withTenant(appPool, tenantId, async (db) => {
      const account = await createEntity(db, { tenantId, entityType: "account", name: "V7 Co" });
      await setField(db, fld(account.id, "name", "V7 Co"));
      await setField(db, fld(account.id, "ownerId", adminId));
      accountId = account.id;
      const person = await createEntity(db, { tenantId, entityType: "person", name: "Jane V7" });
      await setField(db, fld(person.id, "email", JANE));
      await setField(db, fld(person.id, "accountId", account.id));
      await setField(db, fld(person.id, "phone", "555-0100"));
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

  it("campaign throttle: rate caps sends per minute, remaining sends on later approval", async () => {
    const created = await app.inject({
      method: "POST",
      url: "/api/v1/campaigns",
      headers: sellerH(),
      payload: {
        name: "Throttled blast",
        subject: "Hello",
        bodyText: "Offer for {{name}}",
        recipientEmails: ["a1@demo.test", "a2@demo.test", "a3@demo.test", "a4@demo.test"],
        sendRatePerMinute: 2,
      },
    });
    expect(created.statusCode).toBe(201);
    const campaignId = (created.json() as { campaign: { id: string; sendRatePerMinute: number } }).campaign.id;
    expect((created.json() as { campaign: { sendRatePerMinute: number } }).campaign.sendRatePerMinute).toBe(2);

    const first = await app.inject({ method: "POST", url: `/api/v1/campaigns/${campaignId}/approve`, headers: approverH() });
    expect(first.statusCode).toBe(200);
    const firstBody = first.json() as { sent: number; throttled: boolean; remaining: number; campaign: { status: string } };
    expect(firstBody.sent).toBe(2);
    expect(firstBody.throttled).toBe(true);
    expect(firstBody.remaining).toBe(2);
    expect(firstBody.campaign.status).toBe("proposed");

    const second = await app.inject({ method: "POST", url: `/api/v1/campaigns/${campaignId}/approve`, headers: approverH() });
    expect((second.json() as { sent: number }).sent).toBe(0);

    // Age the executed actions out of the rolling minute window.
    await adminPool.query(
      `UPDATE actions SET executed_at = now() - interval '2 minutes'
       WHERE tenant_id = $1 AND payload->>'campaignId' = $2`,
      [tenantId, campaignId],
    );

    const third = await app.inject({ method: "POST", url: `/api/v1/campaigns/${campaignId}/approve`, headers: approverH() });
    const thirdBody = third.json() as { sent: number; throttled: boolean; campaign: { status: string } };
    expect(thirdBody.sent).toBe(2);
    expect(thirdBody.throttled).toBe(false);
    expect(thirdBody.campaign.status).toBe("executed");
  }, 90_000);

  it("projects + tasks: CRUD, linkage counts, filters", async () => {
    const project = await app.inject({
      method: "POST",
      url: "/api/v1/projects",
      headers: sellerH(),
      payload: { name: "V7 Launch", accountId, status: "active" },
    });
    expect(project.statusCode).toBe(201);
    const projectId = (project.json() as { project: { id: string } }).project.id;

    const task1 = await app.inject({
      method: "POST",
      url: "/api/v1/tasks",
      headers: sellerH(),
      payload: { title: "Draft plan", projectId, priority: "high" },
    });
    expect(task1.statusCode).toBe(201);
    const task1Id = (task1.json() as { task: { id: string; assigneeId: string | null } }).task.id;
    expect((task1.json() as { task: { assigneeId: string | null } }).task.assigneeId).toBe(sellerId);

    const task2 = await app.inject({
      method: "POST",
      url: "/api/v1/tasks",
      headers: sellerH(),
      payload: { title: "Ship it", projectId, priority: "urgent", dueAt: new Date().toISOString() },
    });
    expect(task2.statusCode).toBe(201);

    const done = await app.inject({
      method: "PATCH",
      url: `/api/v1/tasks/${task1Id}`,
      headers: sellerH(),
      payload: { status: "done" },
    });
    expect(done.statusCode).toBe(200);

    const detail = await app.inject({ method: "GET", url: `/api/v1/projects/${projectId}`, headers: sellerH() });
    const detailBody = detail.json() as { project: { taskCount: number; doneCount: number }; tasks: { id: string }[] };
    expect(detailBody.project.taskCount).toBe(2);
    expect(detailBody.project.doneCount).toBe(1);
    expect(detailBody.tasks).toHaveLength(2);

    const filtered = await app.inject({ method: "GET", url: `/api/v1/tasks?projectId=${projectId}&status=todo`, headers: sellerH() });
    const filteredRows = (filtered.json() as { tasks: { id: string }[] }).tasks;
    expect(filteredRows).toHaveLength(1);
  }, 90_000);

  it("calendar aggregates activities, cases, tasks, and deals by month", async () => {
    const now = new Date();
    const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const dueIso = now.toISOString();

    const caseRes = await app.inject({
      method: "POST",
      url: "/api/v1/cases",
      headers: sellerH(),
      payload: { subject: "V7 calendar case", priority: "high", accountId, dueAt: dueIso },
    });
    expect(caseRes.statusCode).toBe(201);

    const activity = await app.inject({
      method: "POST",
      url: "/api/v1/activities",
      headers: sellerH(),
      payload: { note: "V7 calendar activity", accountId },
    });
    expect(activity.statusCode).toBe(201);

    await withTenant(appPool, tenantId, async (db) => {
      const deal = await createEntity(db, { tenantId, entityType: "deal", name: "V7 Cal Deal" });
      await setField(db, fld(deal.id, "stage", "discovery"));
      await setField(db, fld(deal.id, "amountUsd", 1000));
      await setField(db, fld(deal.id, "accountId", accountId));
      await setField(db, fld(deal.id, "expectedCloseDate", dueIso.slice(0, 10)));
    });

    const calendar = await app.inject({ method: "GET", url: `/api/v1/calendar?month=${month}`, headers: sellerH() });
    expect(calendar.statusCode).toBe(200);
    const kinds = (calendar.json() as { events: Array<{ kind: string; title: string }> }).events.map((e) => e.kind);
    expect(kinds).toContain("case");
    expect(kinds).toContain("activity");
    expect(kinds).toContain("deal");
    expect(kinds).toContain("task");
  }, 90_000);

  it("studio: field builder CRUD + records PATCH validation", async () => {
    const sellerCreate = await app.inject({
      method: "POST",
      url: "/api/v1/studio/fields",
      headers: sellerH(),
      payload: { entityType: "account", key: "loyalty_tier", type: "enum", options: ["gold", "silver"] },
    });
    expect(sellerCreate.statusCode).toBe(403);

    const created = await app.inject({
      method: "POST",
      url: "/api/v1/studio/fields",
      headers: adminH(),
      payload: { entityType: "account", key: "loyalty_tier", type: "enum", options: ["gold", "silver"] },
    });
    expect(created.statusCode).toBe(201);

    const dup = await app.inject({
      method: "POST",
      url: "/api/v1/studio/fields",
      headers: adminH(),
      payload: { entityType: "account", key: "loyalty_tier", type: "enum", options: ["gold"] },
    });
    expect(dup.statusCode).toBe(409);

    const setValue = await app.inject({
      method: "PATCH",
      url: `/api/v1/records/${accountId}/fields`,
      headers: sellerH(),
      payload: { fields: { "custom.loyalty_tier": "gold" } },
    });
    expect(setValue.statusCode).toBe(200);

    const stored = await withTenant(appPool, tenantId, (db) =>
      getCurrentField(db, tenantId, accountId, "custom.loyalty_tier"),
    );
    expect(stored?.value).toBe("gold");

    const unknown = await app.inject({
      method: "PATCH",
      url: `/api/v1/records/${accountId}/fields`,
      headers: sellerH(),
      payload: { fields: { "custom.nope": 1 } },
    });
    expect(unknown.statusCode).toBe(400);

    const list = await app.inject({ method: "GET", url: "/api/v1/studio/fields?entityType=account", headers: sellerH() });
    expect((list.json() as { fields: { key: string }[] }).fields.some((f) => f.key === "loyalty_tier")).toBe(true);
  }, 90_000);

  it("security groups: restrictive ACL on account detail", async () => {
    const group = await app.inject({
      method: "POST",
      url: "/api/v1/security-groups",
      headers: adminH(),
      payload: { name: "Finance only" },
    });
    expect(group.statusCode).toBe(201);
    const groupId = (group.json() as { group: { id: string } }).group.id;

    const addMember = await app.inject({
      method: "POST",
      url: `/api/v1/security-groups/${groupId}/members`,
      headers: adminH(),
      payload: { userId: sellerId },
    });
    expect(addMember.statusCode).toBe(200);

    const restrict = await app.inject({
      method: "POST",
      url: `/api/v1/records/${accountId}/security-group`,
      headers: sellerH(),
      payload: { groupId },
    });
    expect(restrict.statusCode).toBe(200);

    const memberRead = await app.inject({ method: "GET", url: `/api/v1/accounts/${accountId}/record`, headers: sellerH() });
    expect(memberRead.statusCode).toBe(200);

    const approverRead = await app.inject({ method: "GET", url: `/api/v1/accounts/${accountId}/record`, headers: approverH() });
    expect(approverRead.statusCode).toBe(403);

    const adminRead = await app.inject({ method: "GET", url: `/api/v1/accounts/${accountId}/record`, headers: adminH() });
    expect(adminRead.statusCode).toBe(200);

    const clear = await app.inject({
      method: "POST",
      url: `/api/v1/records/${accountId}/security-group`,
      headers: sellerH(),
      payload: { groupId: null },
    });
    expect(clear.statusCode).toBe(200);
    const approverAfter = await app.inject({ method: "GET", url: `/api/v1/accounts/${accountId}/record`, headers: approverH() });
    expect(approverAfter.statusCode).toBe(200);
  }, 90_000);

  it("customer portal auth: register/link, login, session-scoped quotes/profile, MFA, logout", async () => {
    const reg = await app.inject({
      method: "POST",
      url: `/api/v1/portal/auth/register${portalQ()}`,
      payload: { email: JANE, password: "customerpass1" },
    });
    expect(reg.statusCode).toBe(201);

    const dup = await app.inject({
      method: "POST",
      url: `/api/v1/portal/auth/register${portalQ()}`,
      payload: { email: JANE, password: "customerpass1" },
    });
    expect(dup.statusCode).toBe(409);

    const unknownPerson = await app.inject({
      method: "POST",
      url: `/api/v1/portal/auth/register${portalQ()}`,
      payload: { email: "nobody@nowhere.test", password: "customerpass1" },
    });
    expect(unknownPerson.statusCode).toBe(404);

    const badLogin = await app.inject({
      method: "POST",
      url: `/api/v1/portal/auth/login${portalQ()}`,
      payload: { email: JANE, password: "wrong-password" },
    });
    expect(badLogin.statusCode).toBe(401);

    const login = await app.inject({
      method: "POST",
      url: `/api/v1/portal/auth/login${portalQ()}`,
      payload: { email: JANE, password: "customerpass1" },
    });
    expect(login.statusCode).toBe(200);
    const token = (login.json() as { token: string }).token;
    const authH = { authorization: `Bearer ${token}` };

    // Session-scoped profile without email param.
    const profile = await app.inject({ method: "GET", url: `/api/v1/portal/profile${portalQ()}`, headers: authH });
    expect(profile.statusCode).toBe(200);
    expect((profile.json() as { person: { email: string } }).person.email).toBe(JANE);

    // Quotes list with token only (no email param).
    const product = await app.inject({
      method: "POST",
      url: "/api/v1/products",
      headers: sellerH(),
      payload: { sku: "V7-WIDGET", name: "Widget7", unitPriceUsd: 10 },
    });
    expect(product.statusCode).toBe(201);
    const productId = (product.json() as { product: { id: string } }).product.id;
    const quoteRes = await app.inject({
      method: "POST",
      url: "/api/v1/quotes",
      headers: sellerH(),
      payload: { accountId, contactEmail: JANE, lines: [{ productId, qty: 1 }] },
    });
    expect(quoteRes.statusCode).toBe(201);
    const quoteId = (quoteRes.json() as { quote: { id: string } }).quote.id;
    await app.inject({ method: "PATCH", url: `/api/v1/quotes/${quoteId}`, headers: sellerH(), payload: { status: "in_review" } });
    await app.inject({ method: "PATCH", url: `/api/v1/quotes/${quoteId}`, headers: approverH(), payload: { status: "approved" } });
    await app.inject({ method: "PATCH", url: `/api/v1/quotes/${quoteId}`, headers: sellerH(), payload: { status: "sent" } });

    const quotes = await app.inject({ method: "GET", url: `/api/v1/portal/quotes${portalQ()}`, headers: authH });
    expect(quotes.statusCode).toBe(200);
    expect((quotes.json() as { quotes: { id: string }[] }).quotes.some((q) => q.id === quoteId)).toBe(true);

    // MFA enroll → login challenge → mfa token.
    const enroll = await app.inject({ method: "POST", url: "/api/v1/portal/auth/mfa/enroll", headers: authH });
    expect(enroll.statusCode).toBe(200);
    const secret = (enroll.json() as { secret: string }).secret;
    const stepNow = Math.floor(Date.now() / 30_000);
    const confirm = await app.inject({
      method: "POST",
      url: "/api/v1/portal/auth/mfa/confirm",
      headers: authH,
      payload: { code: totpCode(secret, stepNow - 1) },
    });
    expect(confirm.statusCode).toBe(200);

    const login2 = await app.inject({
      method: "POST",
      url: `/api/v1/portal/auth/login${portalQ()}`,
      payload: { email: JANE, password: "customerpass1" },
    });
    const login2Body = login2.json() as { mfaRequired?: boolean; challengeToken?: string };
    expect(login2Body.mfaRequired).toBe(true);
    const mfa = await app.inject({
      method: "POST",
      url: `/api/v1/portal/auth/mfa${portalQ()}`,
      payload: { challengeToken: login2Body.challengeToken, code: totpCode(secret, stepNow) },
    });
    expect(mfa.statusCode).toBe(200);
    const token2 = (mfa.json() as { token: string }).token;

    const profile2 = await app.inject({
      method: "GET",
      url: `/api/v1/portal/profile${portalQ()}`,
      headers: { authorization: `Bearer ${token2}` },
    });
    expect(profile2.statusCode).toBe(200);

    const logout = await app.inject({
      method: "POST",
      url: `/api/v1/portal/auth/logout${portalQ()}`,
      headers: { authorization: `Bearer ${token2}` },
    });
    expect(logout.statusCode).toBe(200);
    const afterLogout = await app.inject({
      method: "GET",
      url: `/api/v1/portal/profile${portalQ()}`,
      headers: { authorization: `Bearer ${token2}` },
    });
    expect(afterLogout.statusCode).toBe(400); // no session, no email param → bad request (legacy flow needs email)
  }, 90_000);
});
