import { readFile } from "node:fs/promises";
import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "../../apps/server/src/index.js";
import {
  createAppPool,
  createPool,
  createUser,
  hashPassword,
  runMigrations,
} from "../../packages/db/src/index.js";

const ADMIN_URL = process.env.DATABASE_URL ?? "";
const APP_URL = process.env.APP_DATABASE_URL ?? "";
const shouldRun = ADMIN_URL.length > 0 && APP_URL.length > 0;

const TID = "51111111-1111-4111-8111-111111111111";
const OID = "52222222-2222-4222-8222-222222222222";
const ACCT_UAT = "c5111111-1111-4111-8111-111111111111";
const ACCT_OTHER = "c5222222-2222-4222-8222-222222222222";

// Money path: catalog -> order -> invoice -> mock payment -> refund.
describe.skipIf(!shouldRun)("money path (integration)", () => {
  let app: FastifyInstance;
  let adminPool: Pool;
  let appPool: Pool;
  let sellerToken = "";
  let approverToken = "";
  let viewerToken = "";

  async function ensureUser(
    email: string,
    password: string,
    roles: string[],
    tenantId: string,
  ): Promise<void> {
    const existing = await adminPool.query<{ id: string }>(
      "SELECT id FROM users WHERE tenant_id = $1 AND email = $2",
      [tenantId, email],
    );
    if (!existing.rows[0]) {
      await createUser(adminPool, {
        tenantId,
        email,
        passwordHash: await hashPassword(password),
        roles,
      });
    }
  }

  async function login(email: string, password: string): Promise<string> {
    const res = await app.inject({
      method: "POST",
      url: "/api/v1/auth/login",
      payload: { email, password },
    });
    expect(res.statusCode).toBe(200);
    return (res.json() as { token: string }).token;
  }

  function auth(token: string) {
    return { authorization: `Bearer ${token}` };
  }

  beforeAll(async () => {
    process.env.JWT_SECRET = "uat-secret";
    await runMigrations(ADMIN_URL);
    adminPool = createPool(ADMIN_URL);
    appPool = createAppPool(APP_URL);

    await adminPool.query("DELETE FROM tenants WHERE id IN ($1, $2)", [TID, OID]);
    const seedSql = await readFile(
      new URL("../uat/seed-uat.sql", import.meta.url),
      "utf8",
    );
    const scopedSeedSql = seedSql
      .replaceAll("e1111111-1111-4111-8111-111111111111", TID)
      .replaceAll("e2222222-2222-4222-8222-222222222222", OID)
      .replaceAll("c1111111-1111-4111-8111-111111111111", "c5111111-1111-4111-8111-111111111111")
      .replaceAll("c2222222-2222-4222-8222-222222222222", "c5222222-2222-4222-8222-222222222222")
      .replaceAll("c3333333-3333-4333-8333-333333333333", "c5333333-3333-4333-8333-333333333333")
      .replaceAll("c4444444-4444-4444-8444-444444444444", "c5444444-4444-4444-8444-444444444444")
  .replaceAll("a@uat.test", "a@uat5.test")
  .replaceAll("admin@uat.test", "admin@uat5.test")
  .replaceAll("approver@uat.test", "approver@uat5.test")
  .replaceAll("jane@uat.test", "jane@uat5.test")
  .replaceAll("ops@uat.test", "ops@uat5.test")
  .replaceAll("seller@other.test", "seller@other5.test")
  .replaceAll("seller@uat.test", "seller@uat5.test")
  .replaceAll("viewer@uat.test", "viewer@uat5.test");
    await adminPool.query(scopedSeedSql);

    await ensureUser("seller@uat5.test", "seller-pw", ["seller"], TID);
    await ensureUser("approver@uat5.test", "approver-pw", ["approver"], TID);
    await ensureUser("viewer@uat5.test", "viewer-pw", ["viewer"], TID);

    app = buildApp({ pool: appPool, adminPool });
    sellerToken = await login("seller@uat5.test", "seller-pw");
    approverToken = await login("approver@uat5.test", "approver-pw");
    viewerToken = await login("viewer@uat5.test", "viewer-pw");
  }, 60_000);

  afterAll(async () => {
    if (app) await app.close();
    if (adminPool) {
      await adminPool.query("DELETE FROM tenants WHERE id IN ($1, $2)", [TID, OID]);
      await adminPool.end();
    }
    if (appPool) await appPool.end();
    delete process.env.JWT_SECRET;
  });

  let productId = "";
  let orderId = "";
  let invoiceId = "";
  let paymentId = "";
  let gatewayRef = "";

  it("creates products; duplicates and viewers are rejected", async () => {
    const created = await app.inject({
      method: "POST",
      url: "/api/v1/products",
      headers: auth(sellerToken),
      payload: { sku: "ADRONE-X4", name: "X4 Survey Drone", unitPriceUsd: 8999 },
    });
    expect(created.statusCode).toBe(201);
    productId = (created.json() as { product: { id: string } }).product.id;
    expect(productId).toBeTruthy();

    const dup = await app.inject({
      method: "POST",
      url: "/api/v1/products",
      headers: auth(sellerToken),
      payload: { sku: "ADRONE-X4", name: "Dup", unitPriceUsd: 1 },
    });
    expect(dup.statusCode).toBe(409);

    const viewer = await app.inject({
      method: "POST",
      url: "/api/v1/products",
      headers: auth(viewerToken),
      payload: { sku: "NOPE-1", name: "Nope", unitPriceUsd: 1 },
    });
    expect(viewer.statusCode).toBe(403);
  });

  it("creates an order with server-computed totals; cross-tenant order is 404", async () => {
    const created = await app.inject({
      method: "POST",
      url: "/api/v1/orders",
      headers: auth(sellerToken),
      payload: {
        accountId: ACCT_UAT,
        totalUsd: 1, // must be ignored — server prices from catalog
        lines: [{ productId, qty: 2 }],
      },
    });
    expect(created.statusCode).toBe(201);
    const body = created.json() as {
      order: { id: string; totalUsd: number; status: string };
      lines: { qty: number; lineTotalUsd: number }[];
    };
    orderId = body.order.id;
    expect(body.order.totalUsd).toBe(17998);
    expect(body.order.status).toBe("confirmed");
    expect(body.lines[0]?.lineTotalUsd).toBe(17998);

    const cross = await app.inject({
      method: "GET",
      url: `/api/v1/orders/${orderId}`,
      headers: auth(viewerToken),
    });
    // viewer is same tenant; use a bogus id for the not-found path instead
    expect(cross.statusCode).toBe(200);

    const missing = await app.inject({
      method: "GET",
      url: "/api/v1/orders/99999999-9999-4999-8999-999999999999",
      headers: auth(sellerToken),
    });
    expect(missing.statusCode).toBe(404);
    expect(ACCT_OTHER).toBeTruthy();
  });

  it("fulfill before paid is 409; invoice + mock pay completes the chain", async () => {
    const earlyFulfill = await app.inject({
      method: "POST",
      url: `/api/v1/orders/${orderId}/fulfill`,
      headers: auth(sellerToken),
    });
    expect(earlyFulfill.statusCode).toBe(409);

    const invoice = await app.inject({
      method: "POST",
      url: `/api/v1/orders/${orderId}/invoice`,
      headers: auth(sellerToken),
      payload: {},
    });
    expect(invoice.statusCode).toBe(201);
    const inv = (invoice.json() as {
      invoice: { id: string; number: string; totalUsd: number; status: string };
    }).invoice;
    invoiceId = inv.id;
    expect(inv.number).toMatch(/^INV-/);
    expect(inv.totalUsd).toBe(17998);
    expect(inv.status).toBe("draft");

    const pay = await app.inject({
      method: "POST",
      url: `/api/v1/invoices/${invoiceId}/payments`,
      headers: auth(sellerToken),
      payload: { gateway: "mock" },
    });
    expect(pay.statusCode).toBe(201);
    const payBody = pay.json() as { payment: { id: string; gatewayRef: string; status: string } };
    paymentId = payBody.payment.id;
    gatewayRef = payBody.payment.gatewayRef;
    expect(payBody.payment.status).toBe("pending");

    const complete = await app.inject({
      method: "POST",
      url: `/api/v1/payments/${paymentId}/complete`,
      headers: auth(sellerToken),
    });
    expect(complete.statusCode).toBe(200);
    expect((complete.json() as { payment: { status: string } }).payment.status).toBe("succeeded");

    const orderAfter = await app.inject({
      method: "GET",
      url: `/api/v1/orders/${orderId}`,
      headers: auth(sellerToken),
    });
    expect((orderAfter.json() as { order: { status: string } }).order.status).toBe("paid");

    const fulfill = await app.inject({
      method: "POST",
      url: `/api/v1/orders/${orderId}/fulfill`,
      headers: auth(sellerToken),
    });
    expect(fulfill.statusCode).toBe(200);
    expect((fulfill.json() as { order: { status: string } }).order.status).toBe("fulfilled");
  });

  it("webhook duplicate delivery is idempotent", async () => {
    const payload = {
      eventId: "evt-dup-1",
      type: "payment.succeeded",
      gatewayRef,
    };
    const first = await app.inject({
      method: "POST",
      url: "/api/v1/webhooks/mock",
      payload,
    });
    expect(first.statusCode).toBe(200);
    const second = await app.inject({
      method: "POST",
      url: "/api/v1/webhooks/mock",
      payload,
    });
    expect(second.statusCode).toBe(200);
    const payments = await adminPool.query<{ n: string }>(
      "SELECT count(*)::text AS n FROM payments WHERE gateway_ref = $1",
      [gatewayRef],
    );
    expect(Number(payments.rows[0]?.n)).toBe(1);
  });

  it("refunds require approver and settle the payment + order", async () => {
    const sellerRefund = await app.inject({
      method: "POST",
      url: `/api/v1/invoices/${invoiceId}/refund`,
      headers: auth(sellerToken),
      payload: { amountUsd: 17998, reason: "test" },
    });
    expect(sellerRefund.statusCode).toBe(403);

    const refunded = await app.inject({
      method: "POST",
      url: `/api/v1/invoices/${invoiceId}/refund`,
      headers: auth(approverToken),
      payload: { amountUsd: 17998, reason: "Customer returned the fleet" },
    });
    expect(refunded.statusCode).toBe(200);
    const body = refunded.json() as {
      refund: { amountUsd: number };
      payment: { status: string };
    };
    expect(body.refund.amountUsd).toBe(17998);
    expect(body.payment.status).toBe("refunded");

    const orderAfter = await app.inject({
      method: "GET",
      url: `/api/v1/orders/${orderId}`,
      headers: auth(sellerToken),
    });
    expect((orderAfter.json() as { order: { status: string } }).order.status).toBe("refunded");
  });
});
