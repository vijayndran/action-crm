import { createSign, generateKeyPairSync } from "node:crypto";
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
  getEntity,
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
const TENANT_NAME = "V5 Test Tenant";

describe.skipIf(!shouldRun)("V5: vendor, partner, einstein, cpq, sso (integration)", () => {
  let app: FastifyInstance;
  let adminPool: Pool;
  let appPool: Pool;
  let idp: Server;
  let idpUrl = "";
  let mockNonce = "";
  const idpKeys = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const idpJwk = { ...(idpKeys.publicKey.export({ format: "jwk" }) as Record<string, unknown>), kid: "v5-test-key" };

  let tenantId = "";
  let adminId = "";
  let approverId = "";
  let sellerId = "";
  let accountId = "";
  let dealId = "";
  let leadId = "";
  let vendorToken = "";
  let vendorId = "";
  let vendor2Token = "";
  let partnerToken = "";

  const headersFor = (userId: string, role: string, extra: Record<string, string> = {}) => ({
    "x-tenant-id": tenantId,
    "x-user-id": userId,
    "x-user-roles": role,
    ...extra,
  });
  const adminH = () => headersFor(adminId, "admin");
  const approverH = () => headersFor(approverId, "approver");
  const sellerH = () => headersFor(sellerId, "seller");
  const vendorH = () => ({ authorization: `Bearer ${vendorToken}` });
  const vendor2H = () => ({ authorization: `Bearer ${vendor2Token}` });
  const partnerH = () => ({ authorization: `Bearer ${partnerToken}` });
  const portalQ = (extra = "") => `?tenant=${encodeURIComponent(TENANT_NAME)}${extra}`;

  function fld(entityId: string, name: string, value: unknown) {
    return { tenantId, entityId, field: name, value, sourceId: "test/setup", confidence: 1, model: "test", promptVersion: "v1" };
  }

  function signIdToken(payload: Record<string, unknown>): string {
    const b64 = (o: unknown) => Buffer.from(JSON.stringify(o)).toString("base64url");
    const data = `${b64({ alg: "RS256", kid: "v5-test-key", typ: "JWT" })}.${b64(payload)}`;
    const signer = createSign("RSA-SHA256");
    signer.update(data);
    return `${data}.${signer.sign(idpKeys.privateKey).toString("base64url")}`;
  }

  beforeAll(async () => {
    await runMigrations(ADMIN_URL);
    adminPool = createPool(ADMIN_URL);
    appPool = createAppPool(APP_URL);
    const tenant = await insertTenant(adminPool, TENANT_NAME);
    tenantId = tenant.id;
    const passwordHash = await hashPassword("password123");
    const admin = await createUser(adminPool, { tenantId, email: "v5-admin@demo.test", passwordHash, roles: ["admin"] });
    const approver = await createUser(adminPool, { tenantId, email: "v5-approver@demo.test", passwordHash, roles: ["approver"] });
    const seller = await createUser(adminPool, { tenantId, email: "v5-seller@demo.test", passwordHash, roles: ["seller"] });
    adminId = admin.id;
    approverId = approver.id;
    sellerId = seller.id;

    accountId = await withTenant(appPool, tenantId, async (db) => {
      const account = await createEntity(db, { tenantId, entityType: "account", name: "V5 Co" });
      await setField(db, fld(account.id, "name", "V5 Co"));
      await setField(db, fld(account.id, "ownerId", sellerId));
      const deal = await createEntity(db, { tenantId, entityType: "deal", name: "V5 Deal" });
      await setField(db, fld(deal.id, "stage", "proposal"));
      await setField(db, fld(deal.id, "amountUsd", 40000));
      await setField(db, fld(deal.id, "accountId", account.id));
      await setField(db, fld(deal.id, "ownerId", sellerId));
      await setField(db, fld(deal.id, "hasChampion", true));
      dealId = deal.id;
      const lead = await createEntity(db, { tenantId, entityType: "lead", name: "Strong Lead" });
      await setField(db, fld(lead.id, "status", "new"));
      await setField(db, fld(lead.id, "companySize", 1500));
      await setField(db, fld(lead.id, "industry", "SaaS"));
      await setField(db, fld(lead.id, "source", "referral"));
      await setField(db, fld(lead.id, "email", "jane@bigcorp.com"));
      await setField(db, fld(lead.id, "activitiesLast14d", 4));
      await setField(db, fld(lead.id, "daysSinceReply", 1));
      await setField(db, fld(lead.id, "hasChampion", true));
      leadId = lead.id;
      return account.id;
    });

    // Mock OIDC IdP
    idp = createServer((req, res) => {
      const url = new URL(req.url ?? "/", "http://localhost");
      if (url.pathname === "/.well-known/jwks.json") {
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({ keys: [idpJwk] }));
        return;
      }
      if (url.pathname === "/token" && req.method === "POST") {
        const now = Math.floor(Date.now() / 1000);
        const token = signIdToken({
          sub: "idp-user-1",
          email: "sso.user@demo.test",
          name: "SSO User",
          iss: idpUrl,
          aud: "crm-test",
          nonce: mockNonce,
          iat: now,
          exp: now + 600,
          roles: ["seller"],
        });
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({ id_token: token, access_token: "mock-at", token_type: "Bearer" }));
        return;
      }
      res.writeHead(404);
      res.end();
    });
    await new Promise<void>((resolve) => idp.listen(0, "127.0.0.1", resolve));
    const addr = idp.address();
    if (!addr || typeof addr === "string") throw new Error("idp has no port");
    idpUrl = `http://127.0.0.1:${addr.port}`;
    process.env.SSO_ISSUER_URL = idpUrl;
    process.env.SSO_CLIENT_ID = "crm-test";
    process.env.SSO_CLIENT_SECRET = "test-secret";
    process.env.SSO_REDIRECT_URI = "http://localhost:3000/api/v1/auth/sso/callback";

    app = buildApp({ pool: appPool, adminPool });
  }, 60_000);

  afterAll(async () => {
    if (app) await app.close();
    if (idp) await new Promise<void>((r) => idp.close(() => r()));
    delete process.env.SSO_ISSUER_URL;
    delete process.env.SSO_CLIENT_ID;
    delete process.env.SSO_CLIENT_SECRET;
    delete process.env.SSO_REDIRECT_URI;
    if (adminPool) {
      if (tenantId) await adminPool.query("DELETE FROM tenants WHERE id = $1", [tenantId]);
      await adminPool.end();
    }
    if (appPool) await appPool.end();
  });

  it("vendor portal: register/login, catalog ownership, invoices lifecycle, PO flow, logout", async () => {
    const reg = await app.inject({
      method: "POST",
      url: `/api/v1/vendor/auth/register${portalQ()}`,
      payload: { email: "vendor@demo.test", password: "vendorpass1", companyName: "Widget Supply Co", contactName: "Vera Vendor" },
    });
    expect(reg.statusCode).toBe(201);
    vendorId = (reg.json() as { vendor: { id: string } }).vendor.id;

    const dup = await app.inject({
      method: "POST",
      url: `/api/v1/vendor/auth/register${portalQ()}`,
      payload: { email: "vendor@demo.test", password: "vendorpass1", companyName: "Widget Supply Co" },
    });
    expect(dup.statusCode).toBe(409);

    const badLogin = await app.inject({
      method: "POST",
      url: `/api/v1/vendor/auth/login${portalQ()}`,
      payload: { email: "vendor@demo.test", password: "wrong-password" },
    });
    expect(badLogin.statusCode).toBe(401);

    const login = await app.inject({
      method: "POST",
      url: `/api/v1/vendor/auth/login${portalQ()}`,
      payload: { email: "vendor@demo.test", password: "vendorpass1" },
    });
    expect(login.statusCode).toBe(200);
    vendorToken = (login.json() as { token: string }).token;

    const product = await app.inject({
      method: "POST",
      url: "/api/v1/admin/vendor/catalog",
      headers: adminH(),
      payload: { vendorUserId: vendorId, sku: "WIDGET-1", name: "Widget", priceUsd: 25, costUsd: 10, inventoryCount: 100 },
    });
    expect(product.statusCode).toBe(201);
    const productId = (product.json() as { product: { id: string } }).product.id;

    const catalog = await app.inject({ method: "GET", url: "/api/v1/vendor/catalog", headers: vendorH() });
    expect((catalog.json() as { products: { sku: string }[] }).products.some((p) => p.sku === "WIDGET-1")).toBe(true);

    const patched = await app.inject({
      method: "PATCH",
      url: `/api/v1/vendor/catalog/${productId}`,
      headers: vendorH(),
      payload: { priceUsd: 30, inventoryCount: 90 },
    });
    expect(patched.statusCode).toBe(200);
    expect((patched.json() as { product: { priceUsd: number } }).product.priceUsd).toBe(30);

    // Second vendor cannot touch it.
    const reg2 = await app.inject({
      method: "POST",
      url: `/api/v1/vendor/auth/register${portalQ()}`,
      payload: { email: "vendor2@demo.test", password: "vendorpass2", companyName: "Other Supply" },
    });
    expect(reg2.statusCode).toBe(201);
    const login2 = await app.inject({
      method: "POST",
      url: `/api/v1/vendor/auth/login${portalQ()}`,
      payload: { email: "vendor2@demo.test", password: "vendorpass2" },
    });
    vendor2Token = (login2.json() as { token: string }).token;
    const foreign = await app.inject({
      method: "PATCH",
      url: `/api/v1/vendor/catalog/${productId}`,
      headers: vendor2H(),
      payload: { priceUsd: 1 },
    });
    expect(foreign.statusCode).toBe(404);

    const invoice = await app.inject({
      method: "POST",
      url: "/api/v1/vendor/invoices",
      headers: vendorH(),
      payload: { invoiceNumber: "INV-1", amountUsd: 1500, dueDate: "2026-12-31" },
    });
    expect(invoice.statusCode).toBe(201);
    const invoiceId = (invoice.json() as { invoice: { id: string; status: string } }).invoice.id;
    expect((invoice.json() as { invoice: { status: string } }).invoice.status).toBe("submitted");

    const payTooEarly = await app.inject({
      method: "PATCH",
      url: `/api/v1/admin/vendor-invoices/${invoiceId}/status`,
      headers: adminH(),
      payload: { status: "paid" },
    });
    expect(payTooEarly.statusCode).toBe(409);
    const approveInv = await app.inject({
      method: "PATCH",
      url: `/api/v1/admin/vendor-invoices/${invoiceId}/status`,
      headers: adminH(),
      payload: { status: "approved" },
    });
    expect(approveInv.statusCode).toBe(200);
    const payInv = await app.inject({
      method: "PATCH",
      url: `/api/v1/admin/vendor-invoices/${invoiceId}/status`,
      headers: adminH(),
      payload: { status: "paid" },
    });
    expect(payInv.statusCode).toBe(200);

    const po = await app.inject({
      method: "POST",
      url: "/api/v1/admin/purchase-orders",
      headers: sellerH(),
      payload: { vendorUserId: vendorId, poNumber: "PO-100", lines: [{ sku: "WIDGET-1", qty: 10 }], totalUsd: 300 },
    });
    expect(po.statusCode).toBe(201);
    const poId = (po.json() as { purchaseOrder: { id: string } }).purchaseOrder.id;

    const poList = await app.inject({ method: "GET", url: "/api/v1/vendor/purchase-orders", headers: vendorH() });
    expect((poList.json() as { purchaseOrders: { id: string }[] }).purchaseOrders.some((p) => p.id === poId)).toBe(true);
    const poForeign = await app.inject({ method: "GET", url: `/api/v1/vendor/purchase-orders/${poId}`, headers: vendor2H() });
    expect(poForeign.statusCode).toBe(404);

    const ack = await app.inject({ method: "PATCH", url: `/api/v1/vendor/purchase-orders/${poId}`, headers: vendorH(), payload: { status: "acknowledged" } });
    expect(ack.statusCode).toBe(200);
    const ship = await app.inject({ method: "PATCH", url: `/api/v1/vendor/purchase-orders/${poId}`, headers: vendorH(), payload: { status: "shipped", trackingNumber: "TRK-1" } });
    expect(ship.statusCode).toBe(200);
    const backwards = await app.inject({ method: "PATCH", url: `/api/v1/vendor/purchase-orders/${poId}`, headers: vendorH(), payload: { status: "acknowledged" } });
    expect(backwards.statusCode).toBe(409);

    const logout = await app.inject({ method: "POST", url: "/api/v1/vendor/auth/logout", headers: vendorH() });
    expect(logout.statusCode).toBe(200);
    const meAfter = await app.inject({ method: "GET", url: "/api/v1/vendor/auth/me", headers: vendorH() });
    expect(meAfter.statusCode).toBe(401);
  }, 90_000);

  it("partner portal: register/login, deal registration approval creates CRM deal, MDF lifecycle", async () => {
    const reg = await app.inject({
      method: "POST",
      url: `/api/v1/partner/auth/register${portalQ()}`,
      payload: { email: "partner@demo.test", password: "partnerpass1", companyName: "Channel Pros", tier: "gold" },
    });
    expect(reg.statusCode).toBe(201);
    const login = await app.inject({
      method: "POST",
      url: `/api/v1/partner/auth/login${portalQ()}`,
      payload: { email: "partner@demo.test", password: "partnerpass1" },
    });
    expect(login.statusCode).toBe(200);
    partnerToken = (login.json() as { token: string }).token;

    const deal = await app.inject({
      method: "POST",
      url: "/api/v1/partner/deals",
      headers: partnerH(),
      payload: { dealName: "Partner-sourced expansion", accountName: "V5 Co", expectedAmountUsd: 75000, stage: "discovery" },
    });
    expect(deal.statusCode).toBe(201);
    const partnerDealId = (deal.json() as { deal: { id: string; status: string } }).deal.id;
    expect((deal.json() as { deal: { status: string } }).deal.status).toBe("registered");

    const decide = await app.inject({
      method: "PATCH",
      url: `/api/v1/admin/partner-deals/${partnerDealId}`,
      headers: adminH(),
      payload: { status: "approved" },
    });
    expect(decide.statusCode).toBe(200);
    const decided = decide.json() as { deal: { status: string; crmDealId: string | null } };
    expect(decided.deal.status).toBe("approved");
    expect(decided.deal.crmDealId).toBeTruthy();
    const crmDeal = await withTenant(appPool, tenantId, (db) => getEntity(db, tenantId, decided.deal.crmDealId as string));
    expect(crmDeal?.entityType).toBe("deal");

    const decideAgain = await app.inject({
      method: "PATCH",
      url: `/api/v1/admin/partner-deals/${partnerDealId}`,
      headers: adminH(),
      payload: { status: "rejected" },
    });
    expect(decideAgain.statusCode).toBe(409);

    const mdf = await app.inject({
      method: "POST",
      url: "/api/v1/partner/mdf",
      headers: partnerH(),
      payload: { amountUsd: 2000, purpose: "Joint webinar" },
    });
    expect(mdf.statusCode).toBe(201);
    const mdfId = (mdf.json() as { mdf: { id: string } }).mdf.id;
    const payEarly = await app.inject({ method: "PATCH", url: `/api/v1/admin/partner-mdf/${mdfId}/status`, headers: adminH(), payload: { status: "paid" } });
    expect(payEarly.statusCode).toBe(409);
    const approveMdf = await app.inject({ method: "PATCH", url: `/api/v1/admin/partner-mdf/${mdfId}/status`, headers: adminH(), payload: { status: "approved" } });
    expect(approveMdf.statusCode).toBe(200);
    const payMdf = await app.inject({ method: "PATCH", url: `/api/v1/admin/partner-mdf/${mdfId}/status`, headers: adminH(), payload: { status: "paid" } });
    expect(payMdf.statusCode).toBe(200);
  }, 90_000);

  it("einstein: lead score, win probability, next best action, batch, latest", async () => {
    const lead = await app.inject({ method: "POST", url: "/api/v1/einstein/lead-score", headers: sellerH(), payload: { leadId } });
    expect(lead.statusCode).toBe(201);
    const leadScore = (lead.json() as { score: { score: number; scoreType: string } }).score;
    expect(leadScore.scoreType).toBe("lead_score");
    expect(leadScore.score).toBeGreaterThanOrEqual(80);

    const win = await app.inject({ method: "POST", url: "/api/v1/einstein/win-probability", headers: sellerH(), payload: { dealId } });
    expect(win.statusCode).toBe(201);
    const winScore = (win.json() as { score: { score: number; scoreType: string } }).score;
    expect(winScore.scoreType).toBe("win_probability");
    expect(winScore.score).toBeGreaterThanOrEqual(0);
    expect(winScore.score).toBeLessThanOrEqual(100);

    const nba = await app.inject({ method: "POST", url: "/api/v1/einstein/next-best-action", headers: sellerH(), payload: { dealId } });
    expect(nba.statusCode).toBe(200);
    const nbaBody = nba.json() as { score: { factors: { actionType: string } } | null };
    expect(nbaBody.score).not.toBeNull();
    expect(typeof nbaBody.score?.factors.actionType).toBe("string");

    const latest = await app.inject({ method: "GET", url: `/api/v1/einstein/scores/latest?entityType=deal&entityId=${dealId}`, headers: sellerH() });
    expect(latest.statusCode).toBe(200);
    const latestRows = (latest.json() as { scores: { scoreType: string }[] }).scores;
    expect(latestRows.map((s) => s.scoreType).sort()).toContain("win_probability");

    const batch = await app.inject({ method: "POST", url: "/api/v1/einstein/batch", headers: sellerH(), payload: { entityType: "lead", limit: 10 } });
    expect(batch.statusCode).toBe(200);
    expect((batch.json() as { computed: number }).computed).toBeGreaterThanOrEqual(1);
  }, 90_000);

  it("cpq: config masks key, generate-quote idempotent, discount threshold routing", async () => {
    const put = await app.inject({
      method: "PUT",
      url: "/api/v1/cpq/config",
      headers: adminH(),
      payload: { endpointUrl: "https://cpq.example.com/api", apiKey: "secret-key-123", fieldMappings: { deal: "opportunity" } },
    });
    expect(put.statusCode).toBe(200);
    const putBody = put.json() as { config: { hasApiKey: boolean; apiKey?: string } };
    expect(putBody.config.hasApiKey).toBe(true);
    expect(putBody.config.apiKey).toBeUndefined();

    const genBody = { dealId, lines: [{ sku: "WIDGET-1", qty: 2 }], idempotencyKey: "cpq-gen-1" };
    const gen1 = await app.inject({ method: "POST", url: "/api/v1/cpq/generate-quote", headers: sellerH(), payload: genBody });
    expect(gen1.statusCode).toBe(201);
    const gen2 = await app.inject({ method: "POST", url: "/api/v1/cpq/generate-quote", headers: sellerH(), payload: genBody });
    expect(gen2.statusCode).toBe(200);
    expect((gen2.json() as { duplicate: boolean }).duplicate).toBe(true);
    expect((gen2.json() as { action: { id: string } }).action.id).toBe((gen1.json() as { action: { id: string } }).action.id);

    const small = await app.inject({
      method: "POST",
      url: "/api/v1/cpq/apply-discount",
      headers: sellerH(),
      payload: { dealId, discountPct: 10 },
    });
    expect(small.statusCode).toBe(201);
    const smallBody = small.json() as { requiresApproval: boolean; action: { status: string } };
    expect(smallBody.requiresApproval).toBe(false);
    expect(smallBody.action.status).toBe("approved");

    const big = await app.inject({
      method: "POST",
      url: "/api/v1/cpq/apply-discount",
      headers: sellerH(),
      payload: { dealId, discountPct: 50 },
    });
    expect(big.statusCode).toBe(201);
    const bigBody = big.json() as { requiresApproval: boolean; action: { status: string } };
    expect(bigBody.requiresApproval).toBe(true);
    expect(bigBody.action.status).toBe("proposed");
  }, 90_000);

  it("sso: OIDC login provisions user and issues app token; bad state rejected; unconfigured 503", async () => {
    const config = await app.inject({ method: "GET", url: "/api/v1/auth/sso/config" });
    expect(config.statusCode).toBe(200);
    expect((config.json() as { enabled: boolean }).enabled).toBe(true);

    const login = await app.inject({ method: "GET", url: `/api/v1/auth/sso/login${portalQ()}` });
    expect(login.statusCode).toBe(302);
    const location = login.headers.location as string;
    expect(location).toContain("/authorize?");
    const locUrl = new URL(location);
    const state = locUrl.searchParams.get("state") as string;
    mockNonce = locUrl.searchParams.get("nonce") as string;
    expect(state).toBeTruthy();

    const callback = await app.inject({
      method: "GET",
      url: `/api/v1/auth/sso/callback?code=mock-code&state=${encodeURIComponent(state)}`,
    });
    expect(callback.statusCode).toBe(302);
    const cbLocation = callback.headers.location as string;
    expect(cbLocation.startsWith("/app#")).toBe(true);
    const fragment = new URLSearchParams(cbLocation.split("#")[1] ?? "");
    const jwt = fragment.get("token") as string;
    expect(jwt).toBeTruthy();

    const me = await app.inject({
      method: "GET",
      url: "/api/v1/gamification/me",
      headers: { authorization: `Bearer ${jwt}` },
    });
    // Gamification disabled → 403 proves token authenticated as the SSO user (not 401).
    expect(me.statusCode).toBe(403);

    const accounts = await app.inject({
      method: "GET",
      url: "/api/v1/accounts?limit=1",
      headers: { authorization: `Bearer ${jwt}` },
    });
    expect(accounts.statusCode).toBe(200);

    const userRow = await adminPool.query<{ id: string }>(
      "SELECT id FROM users WHERE tenant_id = $1 AND email = 'sso.user@demo.test'",
      [tenantId],
    );
    expect(userRow.rows[0]).toBeTruthy();

    // Second login reuses the same user.
    const login2 = await app.inject({ method: "GET", url: `/api/v1/auth/sso/login${portalQ()}` });
    const state2 = new URL(login2.headers.location as string).searchParams.get("state") as string;
    mockNonce = new URL(login2.headers.location as string).searchParams.get("nonce") as string;
    const callback2 = await app.inject({
      method: "GET",
      url: `/api/v1/auth/sso/callback?code=mock-code&state=${encodeURIComponent(state2)}`,
    });
    expect(callback2.statusCode).toBe(302);
    const countRes = await adminPool.query<{ n: string }>(
      "SELECT count(*)::text AS n FROM users WHERE tenant_id = $1 AND email = 'sso.user@demo.test'",
      [tenantId],
    );
    expect(Number(countRes.rows[0]?.n ?? 0)).toBe(1);

    const badState = await app.inject({ method: "GET", url: "/api/v1/auth/sso/callback?code=x&state=tampered.value" });
    expect(badState.statusCode).toBe(401);

    delete process.env.SSO_ISSUER_URL;
    delete process.env.SSO_CLIENT_ID;
    delete process.env.SSO_CLIENT_SECRET;
    const unconfigured = await app.inject({ method: "GET", url: `/api/v1/auth/sso/login${portalQ()}` });
    expect(unconfigured.statusCode).toBe(503);
  }, 90_000);
});
