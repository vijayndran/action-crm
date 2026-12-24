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

const TID = "41111111-1111-4111-8111-111111111111";
const OID = "42222222-2222-4222-8222-222222222222";
const ACCT_UAT = "c4111111-1111-4111-8111-111111111111";

// Fulfillment lite: shipments on paid orders, lifecycle transitions.
describe.skipIf(!shouldRun)("fulfillment (integration)", () => {
  let app: FastifyInstance;
  let adminPool: Pool;
  let appPool: Pool;
  let sellerToken = "";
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
      .replaceAll("c1111111-1111-4111-8111-111111111111", "c4111111-1111-4111-8111-111111111111")
      .replaceAll("c2222222-2222-4222-8222-222222222222", "c4222222-2222-4222-8222-222222222222")
      .replaceAll("c3333333-3333-4333-8333-333333333333", "c4333333-3333-4333-8333-333333333333")
      .replaceAll("c4444444-4444-4444-8444-444444444444", "c4444444-4444-4444-8444-444444444444")
  .replaceAll("a@uat.test", "a@uat4.test")
  .replaceAll("admin@uat.test", "admin@uat4.test")
  .replaceAll("approver@uat.test", "approver@uat4.test")
  .replaceAll("jane@uat.test", "jane@uat4.test")
  .replaceAll("ops@uat.test", "ops@uat4.test")
  .replaceAll("seller@other.test", "seller@other4.test")
  .replaceAll("seller@uat.test", "seller@uat4.test")
  .replaceAll("viewer@uat.test", "viewer@uat4.test");
    await adminPool.query(scopedSeedSql);

    await ensureUser("seller@uat4.test", "seller-pw", ["seller"], TID);
    await ensureUser("viewer@uat4.test", "viewer-pw", ["viewer"], TID);

    app = buildApp({ pool: appPool, adminPool });
    const loginSeller = await app.inject({
      method: "POST",
      url: "/api/v1/auth/login",
      payload: { email: "seller@uat4.test", password: "seller-pw" },
    });
    sellerToken = (loginSeller.json() as { token: string }).token;
    const loginViewer = await app.inject({
      method: "POST",
      url: "/api/v1/auth/login",
      payload: { email: "viewer@uat4.test", password: "viewer-pw" },
    });
    viewerToken = (loginViewer.json() as { token: string }).token;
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

  let orderId = "";
  let shipmentId = "";

  it("walks product → order → invoice → pay → shipment lifecycle", async () => {
    const productRes = await app.inject({
      method: "POST",
      url: "/api/v1/products",
      headers: auth(sellerToken),
      payload: { sku: "ADRONE-X4", name: "X4 Drone", unitPriceUsd: 8999 },
    });
    expect(productRes.statusCode).toBe(201);
    const productId = (productRes.json() as { product: { id: string } }).product.id;

    const orderRes = await app.inject({
      method: "POST",
      url: "/api/v1/orders",
      headers: auth(sellerToken),
      payload: { accountId: ACCT_UAT, lines: [{ productId, qty: 2 }] },
    });
    expect(orderRes.statusCode).toBe(201);
    orderId = (orderRes.json() as { order: { id: string } }).order.id;

    // Shipment before payment is refused.
    const early = await app.inject({
      method: "POST",
      url: `/api/v1/orders/${orderId}/shipments`,
      headers: auth(sellerToken),
      payload: { carrier: "DHL", trackingRef: "TRK1" },
    });
    expect(early.statusCode).toBe(409);

    const invoiceRes = await app.inject({
      method: "POST",
      url: `/api/v1/orders/${orderId}/invoice`,
      headers: auth(sellerToken),
      payload: {},
    });
    const invoiceId = (invoiceRes.json() as { invoice: { id: string } }).invoice.id;

    const payRes = await app.inject({
      method: "POST",
      url: `/api/v1/invoices/${invoiceId}/payments`,
      headers: auth(sellerToken),
      payload: { gateway: "mock" },
    });
    expect(payRes.statusCode).toBe(201);
    const paymentId = (payRes.json() as { payment: { id: string } }).payment.id;
    const completeRes = await app.inject({
      method: "POST",
      url: `/api/v1/payments/${paymentId}/complete`,
      headers: auth(sellerToken),
    });
    expect(completeRes.statusCode).toBe(200);

    // Viewer cannot create shipments.
    const viewerShip = await app.inject({
      method: "POST",
      url: `/api/v1/orders/${orderId}/shipments`,
      headers: auth(viewerToken),
      payload: { carrier: "DHL", trackingRef: "TRK1" },
    });
    expect(viewerShip.statusCode).toBe(403);

    const shipRes = await app.inject({
      method: "POST",
      url: `/api/v1/orders/${orderId}/shipments`,
      headers: auth(sellerToken),
      payload: { carrier: "DHL", trackingRef: "TRK-100" },
    });
    expect(shipRes.statusCode).toBe(201);
    const shipBody = shipRes.json() as {
      shipment: { id: string; status: string; packedAt: string };
    };
    shipmentId = shipBody.shipment.id;
    expect(shipBody.shipment.status).toBe("packed");
    expect(shipBody.shipment.packedAt).toBeTruthy();

    const orderAfter = await app.inject({
      method: "GET",
      url: `/api/v1/orders/${orderId}`,
      headers: auth(sellerToken),
    });
    expect((orderAfter.json() as { order: { status: string } }).order.status).toBe("fulfilled");

    const list = await app.inject({
      method: "GET",
      url: `/api/v1/orders/${orderId}/shipments`,
      headers: auth(sellerToken),
    });
    expect(list.statusCode).toBe(200);
    expect((list.json() as { shipments: unknown[] }).shipments).toHaveLength(1);
  });

  it("advances shipped → delivered and rejects backwards moves", async () => {
    const shipped = await app.inject({
      method: "POST",
      url: `/api/v1/shipments/${shipmentId}/status`,
      headers: auth(sellerToken),
      payload: { status: "shipped" },
    });
    expect(shipped.statusCode).toBe(200);
    expect((shipped.json() as { shipment: { status: string; shippedAt: string | null } }).shipment.shippedAt).toBeTruthy();

    const delivered = await app.inject({
      method: "POST",
      url: `/api/v1/shipments/${shipmentId}/status`,
      headers: auth(sellerToken),
      payload: { status: "delivered" },
    });
    expect(delivered.statusCode).toBe(200);
    const deliveredBody = delivered.json() as {
      shipment: { status: string; deliveredAt: string | null };
    };
    expect(deliveredBody.shipment.status).toBe("delivered");
    expect(deliveredBody.shipment.deliveredAt).toBeTruthy();

    const backwards = await app.inject({
      method: "POST",
      url: `/api/v1/shipments/${shipmentId}/status`,
      headers: auth(sellerToken),
      payload: { status: "shipped" },
    });
    expect(backwards.statusCode).toBe(409);
  });
});
