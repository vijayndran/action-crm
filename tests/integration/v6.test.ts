import { createHash, createHmac } from "node:crypto";
import { inflateRawSync } from "node:zlib";
import { SignedXml } from "xml-crypto";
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
const TENANT_NAME = "V6 Test Tenant";
const JANE = "jane@v6.test";

// Throwaway test IdP keypair (self-signed, CN=Test IdP). Only trusted when
// SAML_IDP_CERT is pointed at IDP_CERT below in this test process.
const IDP_CERT = `-----BEGIN CERTIFICATE-----
MIIDBzCCAe+gAwIBAgIUaGHIUcP/PbX0gODZI3qXoGlF960wDQYJKoZIhvcNAQEL
BQAwEzERMA8GA1UEAwwIVGVzdCBJZFAwHhcNMjYxMjI0MDQxMTEzWhcNMzYxMjIx
MDQxMTEzWjATMREwDwYDVQQDDAhUZXN0IElkUDCCASIwDQYJKoZIhvcNAQEBBQAD
ggEPADCCAQoCggEBAKKcQIORKJMLSV0oBf+D37A4n3srF6RCyllidlakvTZpyDBA
2VncEDbcGM8CGJCvlES9JJ7hhU4Bb1L7SDHmIbVmftWNycwbLfb509neHSTK5xfY
AVn2pTTHHxUQtXjIQraiLQmFxFVNDShn1L8FAh0xIPdmvzE8Q7LUn77aeA4Y8cLX
4D1gUfywoUFfEY0RzbTAMYqqgbKRRhmYb9Db33G6NPSXr3+H0LJPt6ZXFbRttGAy
XrvrIMXBN4BkhGMZlRZvV1aEXLLJKNhQj9O5Hnb4F21TYoWRfIj2ZnYZFKg57zTl
bHPePqTqpRO9uH8oBprrxZGpTyOTXwFHYbQ591MCAwEAAaNTMFEwHQYDVR0OBBYE
FJWXqztGTUCeC9d3vRm8mwTpWCtJMB8GA1UdIwQYMBaAFJWXqztGTUCeC9d3vRm8
mwTpWCtJMA8GA1UdEwEB/wQFMAMBAf8wDQYJKoZIhvcNAQELBQADggEBABjjw2sy
WgiAAK5nbfFo0/9CrVoaAO/QH0VCbiUOYSfYZfdCHlnS3XZFuRHYC22XirFMrz73
7a36EMpFHMKwp1GjeQj7f+GFyXdTe8V+sNXOsJns+mcEzq+vpblkj9BQtUc1Gxu/
B5wya0Tujr+hUo2cqOqX2k99r6itcl+k6ulgrY+s6IkNl2bHNqKrr3aF/n2Ypob6
UC4qFNZvKTzd5eKYl2CR2OzifMRTGfDFEE5AeTtAj8N208m45Wgg/DMPYSsfuygr
Uhhae9ql+pCc/r5a5SctBTNN2bD2HuQLVFKCJ45VVgSe6xATy5m5czJxdJhiHAPl
lgoWTqq08Oe0DIg=
-----END CERTIFICATE-----`;
const IDP_KEY = `-----BEGIN PRIVATE KEY-----
MIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQCinECDkSiTC0ld
KAX/g9+wOJ97KxekQspZYnZWpL02acgwQNlZ3BA23BjPAhiQr5REvSSe4YVOAW9S
+0gx5iG1Zn7VjcnMGy32+dPZ3h0kyucX2AFZ9qU0xx8VELV4yEK2oi0JhcRVTQ0o
Z9S/BQIdMSD3Zr8xPEOy1J++2ngOGPHC1+A9YFH8sKFBXxGNEc20wDGKqoGykUYZ
mG/Q299xujT0l69/h9CyT7emVxW0bbRgMl676yDFwTeAZIRjGZUWb1dWhFyyySjY
UI/TuR52+BdtU2KFkXyI9mZ2GRSoOe805Wxz3j6k6qUTvbh/KAaa68WRqU8jk18B
R2G0OfdTAgMBAAECggEAB33yfP1VpLy64xdie1zMlBZvxqF8I93N6+Nc9238p8Kk
7hA202yPtK9cV0FN93CXgLlENCvI1Ai949FfCKmFORHhWx5+wzAnZH8rMxkIN7c/
gXo6ybXS88UO2g4chlWXuUlskMlAe/uiVQ+/nhNxfv3R+oQZ3/9aUSV5vLXdHS0X
MP+pu9tpiqmZBYroQOANs9Rhxyp1ffc6RzfS5ltLurOBTirrUnsEfzJAOaDcXl5z
EIgWd5GrM7+yD1gvOIoGJCtZDV1DzDhmKV37Q+Pz5nQKIBDxFI4fKopY8sudppDe
jLfDJz9lp2rkdVEoeRm08/GXBV7k7aRHMkC3LYY+sQKBgQDbOnNch8c033e/V+jg
4pP52HhgiBZo55n2PcBq7XWe9j7v2637jd+5kfg/xnrOx/o/X3mK+zSOS+v689Tn
fL4+LgJPzSM2mwhaalTX8uhBgW0t5wH8LcrlOV3P+w+JAW4bs6h6cJs1OObzndiI
+1cm4LwpZIFAVLnhSVuO3gBT4wKBgQC94qfasbpmO4Ug5K1xammZtbKMVRgMChw2
xI/8kHc+UhaBcpfuaOqamwAmMm5ba+TmvWRXfblDIHBRyJvGCutpX8IBPqjRhhSf
pk8XJFOSnPNFwkDa1X2d/rZunu/nSScKxoVnGJ9qWAB7ZOL06JB6MBJyrcdA6Ui9
N7znCXuJ0QKBgQCPF/repb2QNGC8I0xdJWeDCBmioJFIDgv/n1TuNmq0xHRWKWTJ
slQakz2fmxTjzcH5BX+XCNrIGqRAHFGWe2TNv0hBAFwAs3bjVU5l2iZhQ3KZKJSy
Hs21ixlBvNTqD2XobP8GVGPqfGa7EweYeb3sIXqP5gs7i1H8y94YRa2fEwKBgCqv
4oZCgCHtbX84iVk+z+CTPUFY+9/xAei6BZiErZngAFk3drpM8bix8bWkjrSUq8/H
ceBNTjGuADIShBpgaA23TjjTakY3+zjsvUj5jKQgDnx3L/dCGUxEb6SsrEf1ZQaC
HIlRurzAbdNPmcnu4lPlrLAFKw8HoqeO+TODKTeRAoGAaBkxRecP2WazbsrMdVaP
DUm1q2Pa0KJ2DP7xGWOQPGBuUBMRVrj4iwq69dZoXW9wwp6DegAEL74h7iMuwl6S
Qj4tvveMIKaN4D2nDRZj3i+pBZmfQ4uTwoSNux+DALotvT1LvQkFJVWh/N33791p
YtO43b0W44dU7GUvQJP4F7o=
-----END PRIVATE KEY-----`;

function sha256Hex(s: string): string {
  return createHash("sha256").update(s).digest("hex");
}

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

describe.skipIf(!shouldRun)("V6: portal security, catalog ops, commissions, collab deferred, routing, portal signing, shares, sync, CPQ HTTP, SAML (integration)", () => {
  let app: FastifyInstance;
  let adminPool: Pool;
  let appPool: Pool;
  let samlIdp: Server;
  let samlIdpUrl = "";
  let cpqMock: Server;
  let cpqMockUrl = "";

  let tenantId = "";
  let adminId = "";
  let approverId = "";
  let sellerId = "";
  let accountId = "";
  let dealId = "";
  let vendorToken = "";
  let vendorId = "";
  let partnerToken = "";
  let partnerId = "";

  const headersFor = (userId: string, role: string) => ({
    "x-tenant-id": tenantId,
    "x-user-id": userId,
    "x-user-roles": role,
  });
  const adminH = () => headersFor(adminId, "admin");
  const approverH = () => headersFor(approverId, "approver");
  const sellerH = () => headersFor(sellerId, "seller");
  const vendorH = () => ({ authorization: `Bearer ${vendorToken}` });
  const partnerH = () => ({ authorization: `Bearer ${partnerToken}` });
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
    const admin = await createUser(adminPool, { tenantId, email: "v6-admin@demo.test", passwordHash, roles: ["admin"] });
    const approver = await createUser(adminPool, { tenantId, email: "v6-approver@demo.test", passwordHash, roles: ["approver"] });
    const seller = await createUser(adminPool, { tenantId, email: "v6-seller@demo.test", passwordHash, roles: ["seller"] });
    adminId = admin.id;
    approverId = approver.id;
    sellerId = seller.id;

    await withTenant(appPool, tenantId, async (db) => {
      const account = await createEntity(db, { tenantId, entityType: "account", name: "V6 Co" });
      await setField(db, fld(account.id, "name", "V6 Co"));
      await setField(db, fld(account.id, "ownerId", sellerId));
      accountId = account.id;
      const deal = await createEntity(db, { tenantId, entityType: "deal", name: "V6 Deal" });
      await setField(db, fld(deal.id, "stage", "discovery"));
      await setField(db, fld(deal.id, "amountUsd", 60000));
      await setField(db, fld(deal.id, "accountId", account.id));
      await setField(db, fld(deal.id, "ownerId", sellerId));
      await setField(db, fld(deal.id, "contactEmail", JANE));
      await setField(db, fld(deal.id, "hasChampion", true));
      dealId = deal.id;
      const person = await createEntity(db, { tenantId, entityType: "person", name: "Jane V6" });
      await setField(db, fld(person.id, "email", JANE));
      await setField(db, fld(person.id, "accountId", account.id));
    });

    // Mock SAML IdP host (only the SSO URL path matters; assertions are crafted in-test)
    samlIdp = createServer((_req, res) => {
      res.writeHead(404);
      res.end();
    });
    await new Promise<void>((resolve) => samlIdp.listen(0, "127.0.0.1", resolve));
    const sAddr = samlIdp.address();
    if (!sAddr || typeof sAddr === "string") throw new Error("saml idp has no port");
    samlIdpUrl = `http://127.0.0.1:${sAddr.port}`;
    process.env.SAML_IDP_SSO_URL = `${samlIdpUrl}/sso`;
    process.env.SAML_ALLOW_UNSIGNED = "true";
    process.env.SAML_IDP_CERT = IDP_CERT;
    process.env.SAML_ACS_URL = "http://localhost:3000/api/v1/auth/saml/acs";
    process.env.CRM_SYNC_KEY = "v6-sync-key";

    // Mock external CPQ
    cpqMock = createServer((req, res) => {
      const chunks: Buffer[] = [];
      req.on("data", (c: Buffer) => chunks.push(c));
      req.on("end", () => {
        const url = req.url ?? "";
        if (url.startsWith("/quotes") && req.method === "POST") {
          let body: unknown = {};
          try {
            body = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
          } catch {
            body = {};
          }
          const b = body as { dealId?: string; lines?: Array<{ qty: number; unitPriceUsd: number }>; discountPct?: number };
          const subtotal = (b.lines ?? []).reduce((s, l) => s + l.qty * l.unitPriceUsd, 0);
          const pct = b.discountPct ?? 0;
          res.writeHead(201, { "content-type": "application/json" });
          res.end(JSON.stringify({
            id: "EXT-QUOTE-1",
            dealId: b.dealId ?? "",
            lines: b.lines ?? [],
            subtotalUsd: subtotal,
            discountPct: pct,
            totalUsd: Math.round(subtotal * (1 - pct / 100) * 100) / 100,
            status: "draft",
          }));
          return;
        }
        res.writeHead(404);
        res.end();
      });
    });
    await new Promise<void>((resolve) => cpqMock.listen(0, "127.0.0.1", resolve));
    const cAddr = cpqMock.address();
    if (!cAddr || typeof cAddr === "string") throw new Error("cpq mock has no port");
    cpqMockUrl = `http://127.0.0.1:${cAddr.port}`;

    app = buildApp({ pool: appPool, adminPool });
  }, 60_000);

  afterAll(async () => {
    if (app) await app.close();
    if (samlIdp) await new Promise<void>((r) => samlIdp.close(() => r()));
    if (cpqMock) await new Promise<void>((r) => cpqMock.close(() => r()));
    delete process.env.SAML_IDP_SSO_URL;
    delete process.env.SAML_ALLOW_UNSIGNED;
    delete process.env.SAML_IDP_CERT;
    delete process.env.SAML_ACS_URL;
    delete process.env.CRM_SYNC_KEY;
    if (adminPool) {
      if (tenantId) await adminPool.query("DELETE FROM tenants WHERE id = $1", [tenantId]);
      await adminPool.end();
    }
    if (appPool) await appPool.end();
  });

  it("vendor security: verification token, reset flow, TOTP MFA enroll/confirm/login-challenge/replay/disable", async () => {
    const reg = await app.inject({
      method: "POST",
      url: `/api/v1/vendor/auth/register${portalQ()}`,
      payload: { email: "v6vendor@demo.test", password: "vendorpass1", companyName: "V6 Supply", contactName: "Vera" },
    });
    expect(reg.statusCode).toBe(201);
    vendorId = (reg.json() as { vendor: { id: string; emailVerified: boolean } }).vendor.id;
    expect((reg.json() as { vendor: { emailVerified: boolean } }).vendor.emailVerified).toBe(false);

    // Plant a known verification token hash (email delivery is exercised elsewhere).
    await adminPool.query(
      "UPDATE vendor_users SET verification_token_hash = $1 WHERE tenant_id = $2 AND id = $3",
      [sha256Hex("verify-token-1"), tenantId, vendorId],
    );
    const verify = await app.inject({
      method: "POST",
      url: `/api/v1/vendor/auth/verify-email${portalQ()}`,
      payload: { token: "verify-token-1" },
    });
    expect(verify.statusCode).toBe(200);

    const login = await app.inject({
      method: "POST",
      url: `/api/v1/vendor/auth/login${portalQ()}`,
      payload: { email: "v6vendor@demo.test", password: "vendorpass1" },
    });
    expect(login.statusCode).toBe(200);
    vendorToken = (login.json() as { token: string }).token;

    // MFA enroll + confirm
    const enroll = await app.inject({ method: "POST", url: "/api/v1/vendor/auth/mfa/enroll", headers: vendorH() });
    expect(enroll.statusCode).toBe(200);
    const secret = (enroll.json() as { secret: string }).secret;
    const stepNow = Math.floor(Date.now() / 30_000);
    const confirm = await app.inject({
      method: "POST",
      url: "/api/v1/vendor/auth/mfa/confirm",
      headers: vendorH(),
      payload: { code: totpCode(secret, stepNow - 1) },
    });
    expect(confirm.statusCode).toBe(200);

    // Login now demands MFA.
    const login2 = await app.inject({
      method: "POST",
      url: `/api/v1/vendor/auth/login${portalQ()}`,
      payload: { email: "v6vendor@demo.test", password: "vendorpass1" },
    });
    const login2Body = login2.json() as { mfaRequired?: boolean; challengeToken?: string; token?: string };
    expect(login2Body.mfaRequired).toBe(true);
    expect(login2Body.token).toBeUndefined();

    const challenge = login2Body.challengeToken as string;
    const nextStepCode = totpCode(secret, stepNow);
    const mfa = await app.inject({
      method: "POST",
      url: "/api/v1/vendor/auth/mfa",
      headers: vendorH(),
      payload: { challengeToken: challenge, code: nextStepCode },
    });
    // vendorH carries the pre-MFA session token; endpoint must still work — but token may rotate below.
    expect(mfa.statusCode).toBe(200);
    const afterMfa = mfa.json() as { token: string };
    vendorToken = afterMfa.token;

    // Replaying the same code/step is rejected.
    const replay = await app.inject({
      method: "POST",
      url: "/api/v1/vendor/auth/mfa",
      headers: vendorH(),
      payload: { challengeToken: challenge, code: nextStepCode },
    });
    expect(replay.statusCode).toBe(401);

    // Password reset request is enumeration-safe, then plant a known token
    // (the request endpoint regenerates the stored hash + emails it).
    const resetReq = await app.inject({
      method: "POST",
      url: `/api/v1/vendor/auth/request-reset${portalQ()}`,
      payload: { email: "v6vendor@demo.test" },
    });
    expect(resetReq.statusCode).toBe(200);
    await adminPool.query(
      "UPDATE vendor_users SET reset_token_hash = $1, reset_expires_at = now() + interval '1 hour' WHERE tenant_id = $2 AND id = $3",
      [sha256Hex("reset-token-1"), tenantId, vendorId],
    );
    const reset = await app.inject({
      method: "POST",
      url: `/api/v1/vendor/auth/reset${portalQ()}`,
      payload: { token: "reset-token-1", password: "newpassword1" },
    });
    expect(reset.statusCode).toBe(200);

    const relogin = await app.inject({
      method: "POST",
      url: `/api/v1/vendor/auth/login${portalQ()}`,
      payload: { email: "v6vendor@demo.test", password: "newpassword1" },
    });
    expect(relogin.statusCode).toBe(200);
    expect((relogin.json() as { mfaRequired?: boolean }).mfaRequired).toBe(true);

    // Disable MFA with the new password needs a full session: complete MFA once more with next step.
    const challenge2 = (relogin.json() as { challengeToken: string }).challengeToken;
    const mfa2 = await app.inject({
      method: "POST",
      url: "/api/v1/vendor/auth/mfa",
      payload: { challengeToken: challenge2, code: totpCode(secret, stepNow + 1) },
    });
    expect(mfa2.statusCode).toBe(200);
    vendorToken = (mfa2.json() as { token: string }).token;
    const disable = await app.inject({
      method: "POST",
      url: "/api/v1/vendor/auth/mfa/disable",
      headers: vendorH(),
      payload: { password: "newpassword1" },
    });
    expect(disable.statusCode).toBe(200);
  }, 90_000);

  it("catalog import applies small changes and queues >20% price moves for approval", async () => {
    const mkProduct = async (sku: string, price: number) => {
      const res = await app.inject({
        method: "POST",
        url: "/api/v1/admin/vendor/catalog",
        headers: adminH(),
        payload: { vendorUserId: vendorId, sku, name: sku, priceUsd: price, inventoryCount: 10 },
      });
      expect(res.statusCode).toBe(201);
      return (res.json() as { product: { id: string } }).product.id;
    };
    const p1 = await mkProduct("IMP-1", 100);
    const p2 = await mkProduct("IMP-2", 100);
    void p2;

    const csv = [
      "sku,price_usd,inventory_count",
      "IMP-1,110,42",
      "IMP-2,200,7",
      "UNKNOWN-SKU,50,1",
    ].join("\n");
    const imp = await app.inject({
      method: "POST",
      url: "/api/v1/vendor/catalog/import",
      headers: vendorH(),
      payload: { csvText: csv },
    });
    expect(imp.statusCode).toBe(200);
    const impBody = imp.json() as { updated: number; pendingApproval: number; skipped: number };
    expect(impBody.updated).toBe(2);
    expect(impBody.pendingApproval).toBe(1);
    expect(impBody.skipped).toBe(1);

    const catalog = await app.inject({ method: "GET", url: "/api/v1/vendor/catalog", headers: vendorH() });
    const rows = (catalog.json() as { products: Array<{ sku: string; priceUsd: number; pendingPriceUsd: number | null; inventoryCount: number }> }).products;
    const r1 = rows.find((r) => r.sku === "IMP-1");
    const r2 = rows.find((r) => r.sku === "IMP-2");
    expect(r1?.priceUsd).toBe(110);
    expect(r1?.inventoryCount).toBe(42);
    expect(r2?.priceUsd).toBe(100);
    expect(r2?.pendingPriceUsd).toBe(200);

    const pending = await app.inject({ method: "GET", url: "/api/v1/admin/vendor/catalog/pending", headers: adminH() });
    expect((pending.json() as { products: { id: string }[] }).products.some((p) => p.id === p2)).toBe(true);

    const approve = await app.inject({
      method: "POST",
      url: `/api/v1/admin/vendor/catalog/${p2}/price-decision`,
      headers: adminH(),
      payload: { decision: "approve" },
    });
    expect(approve.statusCode).toBe(200);
    expect((approve.json() as { product: { priceUsd: number; pendingPriceUsd: number | null } }).product.priceUsd).toBe(200);
    expect((approve.json() as { product: { pendingPriceUsd: number | null } }).product.pendingPriceUsd).toBeNull();
  }, 90_000);

  it("partner commissions: approval links deal, closing earns commission", async () => {
    const reg = await app.inject({
      method: "POST",
      url: `/api/v1/partner/auth/register${portalQ()}`,
      payload: { email: "v6partner@demo.test", password: "partnerpass1", companyName: "V6 Partners", tier: "gold" },
    });
    expect(reg.statusCode).toBe(201);
    partnerId = (reg.json() as { partner: { id: string } }).partner.id;
    const login = await app.inject({
      method: "POST",
      url: `/api/v1/partner/auth/login${portalQ()}`,
      payload: { email: "v6partner@demo.test", password: "partnerpass1" },
    });
    partnerToken = (login.json() as { token: string }).token;

    const deal = await app.inject({
      method: "POST",
      url: "/api/v1/partner/deals",
      headers: partnerH(),
      payload: { dealName: "V6 partner deal", expectedAmountUsd: 100000, stage: "discovery" },
    });
    expect(deal.statusCode).toBe(201);
    const partnerDealId = (deal.json() as { deal: { id: string } }).deal.id;

    const decide = await app.inject({
      method: "PATCH",
      url: `/api/v1/admin/partner-deals/${partnerDealId}`,
      headers: adminH(),
      payload: { status: "approved" },
    });
    expect(decide.statusCode).toBe(200);
    const crmDealId = (decide.json() as { deal: { crmDealId: string } }).deal.crmDealId;

    const before = await app.inject({ method: "GET", url: "/api/v1/partner/commissions", headers: partnerH() });
    const beforeBody = before.json() as { totalEarnedUsd: number; totalProjectedUsd: number; ratePct: number };
    expect(beforeBody.ratePct).toBe(10);
    expect(beforeBody.totalProjectedUsd).toBe(10000);
    expect(beforeBody.totalEarnedUsd).toBe(0);

    const close = await app.inject({
      method: "POST",
      url: `/api/v1/deals/${crmDealId}/stage`,
      headers: sellerH(),
      payload: { stage: "closed" },
    });
    expect(close.statusCode).toBe(200);

    const after = await app.inject({ method: "GET", url: "/api/v1/partner/commissions", headers: partnerH() });
    expect((after.json() as { totalEarnedUsd: number }).totalEarnedUsd).toBe(10000);
  }, 90_000);

  it("knowledge versions + ratings + attachments", async () => {
    const created = await app.inject({
      method: "POST",
      url: "/api/v1/knowledge/articles",
      headers: sellerH(),
      payload: { title: "V6 Guide", content: "version one", category: "Ops", attachments: ["https://example.com/g.pdf"] },
    });
    expect(created.statusCode).toBe(201);
    const articleId = (created.json() as { article: { id: string; attachments: string[] } }).article.id;
    expect((created.json() as { article: { attachments: string[] } }).article.attachments).toEqual(["https://example.com/g.pdf"]);

    const patched = await app.inject({
      method: "PATCH",
      url: `/api/v1/knowledge/articles/${articleId}`,
      headers: sellerH(),
      payload: { content: "version two" },
    });
    expect(patched.statusCode).toBe(200);
    expect((patched.json() as { article: { version: number } }).article.version).toBe(2);

    const versions = await app.inject({ method: "GET", url: `/api/v1/knowledge/articles/${articleId}/versions`, headers: sellerH() });
    const versionRows = (versions.json() as { versions: Array<{ version: number; content: string }> }).versions;
    expect(versionRows.some((v) => v.version === 1 && v.content === "version one")).toBe(true);

    const rate = await app.inject({
      method: "POST",
      url: `/api/v1/knowledge/articles/${articleId}/ratings`,
      headers: approverH(),
      payload: { helpful: true },
    });
    expect(rate.statusCode).toBe(200);
    expect((rate.json() as { summary: { helpful: number } }).summary.helpful).toBe(1);
  }, 60_000);

  it("territory hierarchy, quota attainment, transfer", async () => {
    const parent = await app.inject({
      method: "POST",
      url: "/api/v1/territories",
      headers: adminH(),
      payload: { name: "APAC", type: "region", criteria: [{ field: "region", op: "equals", value: "APAC" }], ownerId: approverId },
    });
    expect(parent.statusCode).toBe(201);
    const parentId = (parent.json() as { territory: { id: string } }).territory.id;

    const child = await app.inject({
      method: "POST",
      url: "/api/v1/territories",
      headers: adminH(),
      payload: { name: "Singapore", type: "region", criteria: [{ field: "region", op: "equals", value: "Singapore" }], parentId, ownerId: sellerId },
    });
    expect(child.statusCode).toBe(201);
    const childId = (child.json() as { territory: { id: string; parentId: string } }).territory.id;
    expect((child.json() as { territory: { parentId: string } }).territory.parentId).toBe(parentId);

    const quota = await app.inject({
      method: "PUT",
      url: `/api/v1/territories/${childId}/quota`,
      headers: adminH(),
      payload: { periodType: "month", quotaUsd: 50000 },
    });
    expect(quota.statusCode).not.toBe(404);
    expect(quota.statusCode).toBe(200);

    // Account in Singapore with a closed deal this month.
    const accId = await withTenant(appPool, tenantId, async (db) => {
      const account = await createEntity(db, { tenantId, entityType: "account", name: "SG Co" });
      await setField(db, fld(account.id, "region", "Singapore"));
      const d = await createEntity(db, { tenantId, entityType: "deal", name: "SG Deal" });
      await setField(db, fld(d.id, "stage", "closed"));
      await setField(db, fld(d.id, "amountUsd", 25000));
      await setField(db, fld(d.id, "accountId", account.id));
      await setField(db, fld(d.id, "expectedCloseDate", new Date().toISOString().slice(0, 10)));
      return account.id;
    });

    const attainment = await app.inject({ method: "GET", url: `/api/v1/territories/${childId}/attainment`, headers: sellerH() });
    expect(attainment.statusCode).toBe(200);
    const attBody = attainment.json() as { wonUsd: number; quotaUsd: number | null; attainmentPct: number | null; accounts: number };
    expect(attBody.wonUsd).toBeGreaterThanOrEqual(25000);
    expect(attBody.quotaUsd).toBe(50000);
    expect(attBody.attainmentPct).not.toBeNull();

    // Parent attainment includes child accounts (subtree).
    const parentAtt = await app.inject({ method: "GET", url: `/api/v1/territories/${parentId}/attainment`, headers: sellerH() });
    expect((parentAtt.json() as { wonUsd: number }).wonUsd).toBeGreaterThanOrEqual(25000);

    const transfer = await app.inject({
      method: "POST",
      url: `/api/v1/territories/${childId}/transfer`,
      headers: adminH(),
      payload: { accountIds: [accId], toTerritoryId: parentId },
    });
    expect(transfer.statusCode).toBe(200);
    expect((transfer.json() as { transferred: number }).transferred).toBe(1);
  }, 90_000);

  it("omnichannel least-busy balances assignees; SLA escalation creates actions once", async () => {
    const queueRes = await app.inject({
      method: "POST",
      url: "/api/v1/omnichannel/queues",
      headers: adminH(),
      payload: { name: "LB Queue", type: "support", isDefault: false, firstResponseHours: 1, resolutionHours: 2 },
    });
    expect(queueRes.statusCode).toBe(201);
    const lbQueueId = (queueRes.json() as { queue: { id: string } }).queue.id;

    const rule = await app.inject({
      method: "POST",
      url: "/api/v1/omnichannel/rules",
      headers: adminH(),
      payload: {
        queueId: lbQueueId,
        conditionField: "priority",
        conditionOp: "equals",
        conditionValue: "low",
        assigneeType: "least_busy",
        roundRobinUserIds: [sellerId, approverId],
        priority: 5,
      },
    });
    expect(rule.statusCode).toBe(201);

    const owners: string[] = [];
    for (let i = 0; i < 2; i++) {
      const created = await app.inject({
        method: "POST",
        url: "/api/v1/cases",
        headers: sellerH(),
        payload: { subject: `LB case ${i}`, priority: "low", accountId },
      });
      expect(created.statusCode).toBe(201);
      const caseId = (created.json() as { case: { id: string } }).case.id;
      const ownerField = await withTenant(appPool, tenantId, async (db) => {
        const res = await db.query<{ value: unknown }>(
          `SELECT value FROM entity_fields WHERE tenant_id = $1 AND entity_id = $2 AND field = 'ownerId'
           ORDER BY created_at DESC LIMIT 1`,
          [tenantId, caseId],
        );
        return res.rows[0]?.value;
      });
      owners.push(String(ownerField));
    }
    expect(new Set(owners).size).toBe(2);

    // Backdate the newest SLA record to force a breach, then escalate.
    await adminPool.query(
      `UPDATE sla_records SET first_response_due = now() - interval '2 hours', resolution_due = now() - interval '1 hour'
       WHERE tenant_id = $1 AND case_id IN (SELECT case_id FROM sla_records WHERE tenant_id = $1 ORDER BY created_at DESC LIMIT 1)`,
      [tenantId],
    );
    const escalate = await app.inject({ method: "POST", url: "/api/v1/omnichannel/sla/escalate", headers: adminH() });
    expect(escalate.statusCode).toBe(200);
    expect((escalate.json() as { created: number }).created).toBeGreaterThanOrEqual(1);
    const escalateAgain = await app.inject({ method: "POST", url: "/api/v1/omnichannel/sla/escalate", headers: adminH() });
    expect((escalateAgain.json() as { created: number }).created).toBe(0);
  }, 90_000);

  it("einstein real-time rescore on stage change", async () => {
    const before = await adminPool.query<{ n: string }>(
      "SELECT count(*)::text AS n FROM ai_scores WHERE tenant_id = $1 AND entity_id = $2 AND score_type = 'win_probability'",
      [tenantId, dealId],
    );
    const move = await app.inject({
      method: "POST",
      url: `/api/v1/deals/${dealId}/stage`,
      headers: sellerH(),
      payload: { stage: "evaluation" },
    });
    expect(move.statusCode).toBe(200);
    const after = await adminPool.query<{ n: string }>(
      "SELECT count(*)::text AS n FROM ai_scores WHERE tenant_id = $1 AND entity_id = $2 AND score_type = 'win_probability'",
      [tenantId, dealId],
    );
    expect(Number(after.rows[0]?.n ?? 0)).toBeGreaterThan(Number(before.rows[0]?.n ?? 0));
  }, 90_000);

  it("portal signing + document download log and expiry", async () => {
    const product = await app.inject({
      method: "POST",
      url: "/api/v1/products",
      headers: sellerH(),
      payload: { sku: "V6-WIDGET", name: "Widget6", unitPriceUsd: 100 },
    });
    expect(product.statusCode).toBe(201);
    const productId = (product.json() as { product: { id: string } }).product.id;

    const quoteRes = await app.inject({
      method: "POST",
      url: "/api/v1/quotes",
      headers: sellerH(),
      payload: { accountId, dealId, contactEmail: JANE, lines: [{ productId, qty: 1 }] },
    });
    expect(quoteRes.statusCode).toBe(201);
    const quoteId = (quoteRes.json() as { quote: { id: string } }).quote.id;

    const sign = await app.inject({
      method: "POST",
      url: `/api/v1/portal/quotes/${quoteId}/sign${portalQ()}`,
      payload: { email: JANE, typedName: "Jane Portal" },
    });
    expect(sign.statusCode).toBe(201);

    const sigs = await app.inject({ method: "GET", url: `/api/v1/admin/portal-signatures?quoteId=${quoteId}`, headers: adminH() });
    expect((sigs.json() as { signatures: { typedName: string }[] }).signatures.some((s) => s.typedName === "Jane Portal")).toBe(true);

    const doc = await app.inject({
      method: "POST",
      url: "/api/v1/documents",
      headers: sellerH(),
      payload: { title: "V6 Contract", kind: "contract", accountId, url: "https://example.com/contract.pdf" },
    });
    expect(doc.statusCode).toBe(201);
    const docId = (doc.json() as { document: { id: string } }).document.id;

    const download = await app.inject({
      method: "GET",
      url: `/api/v1/portal/documents/${docId}/download${portalQ(`&email=${encodeURIComponent(JANE)}`)}`,
    });
    expect(download.statusCode).toBe(200);
    expect((download.json() as { url: string | null }).url).toBe("https://example.com/contract.pdf");

    const log = await app.inject({ method: "GET", url: `/api/v1/admin/portal-document-access?documentId=${docId}`, headers: adminH() });
    expect((log.json() as { accessLog: { email: string }[] }).accessLog.some((a) => a.email === JANE)).toBe(true);

    // Expire the document: list hides it and download returns 410.
    await withTenant(appPool, tenantId, (db) => setField(db, fld(docId, "expiresAt", "2020-01-01")));
    const listAfter = await app.inject({ method: "GET", url: `/api/v1/portal/documents${portalQ(`&email=${encodeURIComponent(JANE)}`)}` });
    expect((listAfter.json() as { documents: { id: string }[] }).documents.some((d) => d.id === docId)).toBe(false);
    const downloadExpired = await app.inject({
      method: "GET",
      url: `/api/v1/portal/documents/${docId}/download${portalQ(`&email=${encodeURIComponent(JANE)}`)}`,
    });
    expect(downloadExpired.statusCode).toBe(410);
  }, 90_000);

  it("record shares + inbound sync + CPQ HTTP provider", async () => {
    const share = await app.inject({
      method: "POST",
      url: `/api/v1/records/${dealId}/shares`,
      headers: sellerH(),
      payload: { userId: approverId },
    });
    expect(share.statusCode).toBe(201);
    const mine = await app.inject({ method: "GET", url: "/api/v1/records/shared-with-me", headers: approverH() });
    expect((mine.json() as { shares: { entityId: string }[] }).shares.some((s) => s.entityId === dealId)).toBe(true);
    const unshare = await app.inject({ method: "DELETE", url: `/api/v1/records/${dealId}/shares/${approverId}`, headers: sellerH() });
    expect(unshare.statusCode).toBe(200);
    const mineAfter = await app.inject({ method: "GET", url: "/api/v1/records/shared-with-me", headers: approverH() });
    expect((mineAfter.json() as { shares: { entityId: string }[] }).shares.some((s) => s.entityId === dealId)).toBe(false);

    const syncHeaders = { "x-sync-key": "v6-sync-key" };
    const syncBad = await app.inject({
      method: "POST",
      url: `/api/v1/integrations/sync/inbound${portalQ()}`,
      headers: { "x-sync-key": "wrong" },
      payload: { sourceSystem: "salesforce", entityType: "account", externalId: "ext-1", fields: { name: "Synced Co" } },
    });
    expect(syncBad.statusCode).toBe(401);
    const sync1 = await app.inject({
      method: "POST",
      url: `/api/v1/integrations/sync/inbound${portalQ()}`,
      headers: syncHeaders,
      payload: { sourceSystem: "salesforce", entityType: "account", externalId: "ext-1", fields: { name: "Synced Co", region: "South" } },
    });
    expect(sync1.statusCode).toBe(201);
    const syncedId = (sync1.json() as { entityId: string }).entityId;
    const sync2 = await app.inject({
      method: "POST",
      url: `/api/v1/integrations/sync/inbound${portalQ()}`,
      headers: syncHeaders,
      payload: { sourceSystem: "salesforce", entityType: "account", externalId: "ext-1", fields: { region: "East" } },
    });
    expect(sync2.statusCode).toBe(200);
    expect((sync2.json() as { entityId: string }).entityId).toBe(syncedId);

    // CPQ HTTP delegation
    const cfg = await app.inject({
      method: "PUT",
      url: "/api/v1/cpq/config",
      headers: adminH(),
      payload: { endpointUrl: cpqMockUrl, apiKey: "cpq-key-1" },
    });
    expect(cfg.statusCode).toBe(200);
    const gen = await app.inject({
      method: "POST",
      url: "/api/v1/cpq/generate-quote",
      headers: sellerH(),
      payload: { dealId, lines: [{ sku: "WIDGET-1", qty: 2, unitPriceUsd: 100 }], idempotencyKey: "v6-cpq-http-1" },
    });
    expect(gen.statusCode).toBe(201);
    const genActionId = (gen.json() as { action: { id: string } }).action.id;
    const exec = await app.inject({
      method: "POST",
      url: `/api/v1/actions/${genActionId}/execute`,
      headers: sellerH(),
    });
    expect(exec.statusCode).toBe(200);
    const execBody = exec.json() as { resultRef: { quoteId?: string } };
    expect(execBody.resultRef.quoteId).toBe("EXT-QUOTE-1");
  }, 90_000);

  it("saml: metadata + login redirect + ACS unsigned assertion provisions user; tampered state rejected", async () => {
    const metadata = await app.inject({ method: "GET", url: "/api/v1/auth/saml/metadata" });
    expect(metadata.statusCode).toBe(200);
    expect(metadata.body).toContain("entityID");

    const login = await app.inject({ method: "GET", url: `/api/v1/auth/saml/login${portalQ()}` });
    expect(login.statusCode).toBe(302);
    const location = login.headers.location as string;
    const locUrl = new URL(location);
    const relayState = locUrl.searchParams.get("RelayState") as string;
    const samlRequest = locUrl.searchParams.get("SAMLRequest") as string;
    expect(relayState).toBeTruthy();
    const requestXml = inflateRawSync(Buffer.from(samlRequest, "base64")).toString("utf8");
    const requestId = /ID="([^"]+)"/.exec(requestXml)?.[1] as string;
    expect(requestId).toBeTruthy();

    const now = new Date();
    const fmt = (d: Date) => d.toISOString().replace(/\.\d{3}Z$/, "Z");
    const responseXml =
      `<samlp:Response xmlns:samlp="urn:oasis:names:tc:SAML:2.0:protocol" ID="_resp1" Version="2.0" IssueInstant="${fmt(now)}" Destination="http://localhost:3000/api/v1/auth/saml/acs" InResponseTo="${requestId}">` +
      `<saml:Issuer xmlns:saml="urn:oasis:names:tc:SAML:2.0:assertion">https://idp.example.com/saml</saml:Issuer>` +
      `<samlp:Status><samlp:StatusCode Value="urn:oasis:names:tc:SAML:2.0:status:Success"/></samlp:Status>` +
      `<saml:Assertion xmlns:saml="urn:oasis:names:tc:SAML:2.0:assertion" ID="_assert1" Version="2.0" IssueInstant="${fmt(now)}">` +
      `<saml:Issuer>https://idp.example.com/saml</saml:Issuer>` +
      `<saml:Subject><saml:NameID Format="urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress">saml.user@demo.test</saml:NameID>` +
      `<saml:SubjectConfirmation Method="urn:oasis:names:tc:SAML:2.0:cm:bearer"><saml:SubjectConfirmationData NotOnOrAfter="${fmt(new Date(now.getTime() + 300_000))}" Recipient="http://localhost:3000/api/v1/auth/saml/acs" InResponseTo="${requestId}"/></saml:SubjectConfirmation></saml:Subject>` +
      `<saml:Conditions NotBefore="${fmt(new Date(now.getTime() - 60_000))}" NotOnOrAfter="${fmt(new Date(now.getTime() + 300_000))}"><saml:AudienceRestriction><saml:Audience>action-crm</saml:Audience></saml:AudienceRestriction></saml:Conditions>` +
      `<saml:AttributeStatement>` +
      `<saml:Attribute Name="email"><saml:AttributeValue>saml.user@demo.test</saml:AttributeValue></saml:Attribute>` +
      `<saml:Attribute Name="roles"><saml:AttributeValue>seller</saml:AttributeValue></saml:Attribute>` +
      `</saml:AttributeStatement>` +
      `</saml:Assertion></samlp:Response>`;

    const signer = new SignedXml({
      privateKey: IDP_KEY,
      publicCert: IDP_CERT,
      signatureAlgorithm: "http://www.w3.org/2001/04/xmldsig-more#rsa-sha256",
      canonicalizationAlgorithm: "http://www.w3.org/2001/10/xml-exc-c14n#",
    });
    signer.addReference({
      xpath: "//*[local-name()='Response']",
      transforms: [
        "http://www.w3.org/2000/09/xmldsig#enveloped-signature",
        "http://www.w3.org/2001/10/xml-exc-c14n#",
      ],
      digestAlgorithm: "http://www.w3.org/2001/04/xmlenc#sha256",
      uri: "",
    });
    signer.computeSignature(responseXml, {
      location: {
        reference: "//*[local-name()='Response']/*[local-name()='Issuer']",
        action: "after",
      },
    });
    const signedXml = signer.getSignedXml();

    const acs = await app.inject({
      method: "POST",
      url: "/api/v1/auth/saml/acs",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      payload: new URLSearchParams({
        SAMLResponse: Buffer.from(signedXml).toString("base64"),
        RelayState: relayState,
      }).toString(),
    });
    expect(acs.statusCode).toBe(302);
    const acsLocation = acs.headers.location as string;
    expect(acsLocation.startsWith("/app#")).toBe(true);
    const jwt = new URLSearchParams(acsLocation.split("#")[1] ?? "").get("token") as string;
    expect(jwt).toBeTruthy();
    const accounts = await app.inject({
      method: "GET",
      url: "/api/v1/accounts?limit=1",
      headers: { authorization: `Bearer ${jwt}` },
    });
    expect(accounts.statusCode).toBe(200);

    const userRow = await adminPool.query<{ id: string }>(
      "SELECT id FROM users WHERE tenant_id = $1 AND email = 'saml.user@demo.test'",
      [tenantId],
    );
    expect(userRow.rows[0]).toBeTruthy();

    const badAcs = await app.inject({
      method: "POST",
      url: "/api/v1/auth/saml/acs",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      payload: new URLSearchParams({
        SAMLResponse: Buffer.from(responseXml).toString("base64"),
        RelayState: "tampered.state",
      }).toString(),
    });
    expect(badAcs.statusCode).toBe(401);
  }, 90_000);
});
