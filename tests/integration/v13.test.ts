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
const SUFFIX = Math.random().toString(36).slice(2, 8);
// Slug-form tenant name: identical as tenant name and as tenant slug, so both
// name-based and slug-based tenant lookups resolve to this tenant.
const TENANT_NAME = `v13-test-tenant-${SUFFIX}`;

// Catalog SKUs/prices for the CPQ rules under test. Configure prices always
// come from the catalog (see apps/server/src/index.ts cpq/configure handler):
// any unitPriceUsd sent on a configure line is ignored.
const SKU_A = `V13-A-${SUFFIX}`;
const SKU_B = `V13-B-${SUFFIX}`;
const SKU_C = `V13-C-${SUFFIX}`;
const SKU_D = `V13-D-${SUFFIX}`;
const SKU_E = `V13-E-${SUFFIX}`;
const SKU_F = `V13-F-${SUFFIX}`;
const SKU_INV = `V13-INV-${SUFFIX}`;
const PRICE_A = 100;
const PRICE_B = 100;
const PRICE_C = 50;
const PRICE_D = 30;
const PRICE_E = 40;
const PRICE_F = 60;
const INCOMPATIBLE_MESSAGE = `${SKU_E} and ${SKU_F} cannot be combined (${SUFFIX})`;

interface ConfigureBody {
  lines: Array<{
    sku: string;
    qty: number;
    unitPriceUsd: number;
    lineTotalUsd: number;
    addedByRuleId?: string;
  }>;
  warnings: Array<{ ruleId: string; message: string }>;
  appliedRules: Array<{ ruleId: string; kind: string; detail: string }>;
  subtotalUsd: number;
  discountPct: number;
  totalUsd: number;
  // ConfigureResult (apps/server/src/cpq.ts) has no ok/valid flag; asserted below.
  ok?: unknown;
  valid?: unknown;
}

interface StockBody {
  product: { id: string; sku: string; stockQuantity: number };
  quantity: number;
  movements: Array<{
    changeQty: number;
    reason: string;
    referenceType: string | null;
    referenceId: string | null;
    note: string | null;
  }>;
}

describe.skipIf(!shouldRun)("V13: CPQ rules/configure, inventory stock, PO receive, fulfill deduction/backorder (integration)", () => {
  let app: FastifyInstance;
  let adminPool: Pool;
  let appPool: Pool;
  let tenantId = "";
  let adminId = "";
  let sellerId = "";
  let accountId = "";
  let prevAuthDevHeaders: string | undefined;

  // Populated by test 1, consumed by test 2 (sequential its, shared state).
  let bundleRuleId = "";
  let requiredRuleId = "";
  let incompatibleRuleId = "";
  // Populated by test 3, consumed by tests 4-5.
  let invProductId = "";

  const headersFor = (userId: string, role: string) => ({
    "x-tenant-id": tenantId,
    "x-user-id": userId,
    "x-user-roles": role,
  });
  const adminH = () => headersFor(adminId, "admin");
  const sellerH = () => headersFor(sellerId, "seller");

  function fld(entityId: string, name: string, value: unknown) {
    return { tenantId, entityId, field: name, value, sourceId: "test/setup", confidence: 1, model: "test", promptVersion: "v1" };
  }

  async function createProductViaApi(sku: string, name: string, unitPriceUsd: number): Promise<string> {
    const res = await app.inject({
      method: "POST",
      url: "/api/v1/products",
      headers: sellerH(),
      payload: { sku, name, unitPriceUsd },
    });
    expect(res.statusCode, res.body).toBe(201);
    const product = (res.json() as { product: { id: string; sku: string } }).product;
    expect(product.id).toBeTruthy();
    expect(product.sku).toBe(sku);
    return product.id;
  }

  async function getStock(productId: string): Promise<StockBody> {
    const res = await app.inject({
      method: "GET",
      url: `/api/v1/products/${productId}/stock`,
      headers: sellerH(),
    });
    expect(res.statusCode, res.body).toBe(200);
    return res.json() as StockBody;
  }

  // Money flow mirrored from tests/integration/money.test.ts: order (server
  // prices from the catalog) -> invoice -> mock payment -> complete -> paid.
  async function createOrderViaApi(productId: string, qty: number): Promise<{ orderId: string; totalUsd: number }> {
    const created = await app.inject({
      method: "POST",
      url: "/api/v1/orders",
      headers: sellerH(),
      payload: { accountId, lines: [{ productId, qty }] },
    });
    expect(created.statusCode, created.body).toBe(201);
    const body = created.json() as {
      order: { id: string; totalUsd: number; status: string };
      lines: Array<{ qty: number }>;
    };
    expect(body.order.id).toBeTruthy();
    expect(body.order.status).toBe("confirmed");
    expect(body.lines[0]?.qty).toBe(qty);
    return { orderId: body.order.id, totalUsd: body.order.totalUsd };
  }

  async function payOrderViaApi(orderId: string, expectedTotalUsd: number): Promise<void> {
    const invoice = await app.inject({
      method: "POST",
      url: `/api/v1/orders/${orderId}/invoice`,
      headers: sellerH(),
      payload: {},
    });
    expect(invoice.statusCode, invoice.body).toBe(201);
    const inv = (invoice.json() as { invoice: { id: string; totalUsd: number; status: string } }).invoice;
    expect(inv.id).toBeTruthy();
    expect(inv.totalUsd).toBe(expectedTotalUsd);
    expect(inv.status).toBe("draft");

    const pay = await app.inject({
      method: "POST",
      url: `/api/v1/invoices/${inv.id}/payments`,
      headers: sellerH(),
      payload: { gateway: "mock" },
    });
    expect(pay.statusCode, pay.body).toBe(201);
    const payment = (pay.json() as { payment: { id: string; status: string } }).payment;
    expect(payment.status).toBe("pending");

    const complete = await app.inject({
      method: "POST",
      url: `/api/v1/payments/${payment.id}/complete`,
      headers: sellerH(),
    });
    expect(complete.statusCode, complete.body).toBe(200);
    expect((complete.json() as { payment: { status: string } }).payment.status).toBe("succeeded");

    const orderAfter = await app.inject({
      method: "GET",
      url: `/api/v1/orders/${orderId}`,
      headers: sellerH(),
    });
    expect(orderAfter.statusCode, orderAfter.body).toBe(200);
    expect((orderAfter.json() as { order: { status: string } }).order.status).toBe("paid");
  }

  beforeAll(async () => {
    prevAuthDevHeaders = process.env.AUTH_DEV_HEADERS;
    process.env.AUTH_DEV_HEADERS = "true";
    await runMigrations(ADMIN_URL);
    adminPool = createPool(ADMIN_URL);
    appPool = createAppPool(APP_URL);
    const tenant = await insertTenant(adminPool, TENANT_NAME);
    tenantId = tenant.id;
    const passwordHash = await hashPassword("password123");
    const admin = await createUser(adminPool, { tenantId, email: "v13-admin@demo.test", passwordHash, roles: ["admin"] });
    const seller = await createUser(adminPool, { tenantId, email: "v13-seller@demo.test", passwordHash, roles: ["seller"] });
    adminId = admin.id;
    sellerId = seller.id;
    await withTenant(appPool, tenantId, async (db) => {
      const account = await createEntity(db, { tenantId, entityType: "account", name: "V13 Co" });
      await setField(db, fld(account.id, "name", "V13 Co"));
      await setField(db, fld(account.id, "ownerId", sellerId));
      accountId = account.id;
    });
    app = buildApp({ pool: appPool, adminPool });
  }, 60_000);

  afterAll(async () => {
    if (app) await app.close();
    if (prevAuthDevHeaders === undefined) delete process.env.AUTH_DEV_HEADERS;
    else process.env.AUTH_DEV_HEADERS = prevAuthDevHeaders;
    if (adminPool) {
      if (tenantId) await adminPool.query("DELETE FROM tenants WHERE id = $1", [tenantId]);
      await adminPool.end();
    }
    if (appPool) await appPool.end();
  });

  it("cpq rules: seller forbidden (requireAdmin), admin creates bundle/required/incompatible, list contains all, delete works", async () => {
    // Catalog products first: /cpq/configure rejects lines whose sku is not a
    // catalog product (test 2 depends on these).
    await createProductViaApi(SKU_A, "V13 A", PRICE_A);
    await createProductViaApi(SKU_B, "V13 B", PRICE_B);
    await createProductViaApi(SKU_C, "V13 C", PRICE_C);
    await createProductViaApi(SKU_D, "V13 D", PRICE_D);
    await createProductViaApi(SKU_E, "V13 E", PRICE_E);
    await createProductViaApi(SKU_F, "V13 F", PRICE_F);

    const bundlePayload = {
      name: `V13 bundle ${SUFFIX}`,
      kind: "bundle_discount",
      triggerSku: SKU_A,
      targetSku: SKU_B,
      discountPct: 10,
      message: `Bundle discount on ${SKU_B} with ${SKU_A}`,
    };
    const sellerCreate = await app.inject({
      method: "POST",
      url: "/api/v1/cpq/rules",
      headers: sellerH(),
      payload: bundlePayload,
    });
    expect(sellerCreate.statusCode).toBe(403);

    const bundle = await app.inject({
      method: "POST",
      url: "/api/v1/cpq/rules",
      headers: adminH(),
      payload: bundlePayload,
    });
    expect(bundle.statusCode, bundle.body).toBe(201);
    const bundleRule = (bundle.json() as {
      rule: { id: string; kind: string; triggerSku: string; targetSku: string; discountPct: number | null };
    }).rule;
    bundleRuleId = bundleRule.id;
    expect(bundleRuleId).toBeTruthy();
    expect(bundleRule.kind).toBe("bundle_discount");
    expect(bundleRule.triggerSku).toBe(SKU_A);
    expect(bundleRule.targetSku).toBe(SKU_B);
    expect(bundleRule.discountPct).toBe(10);

    const required = await app.inject({
      method: "POST",
      url: "/api/v1/cpq/rules",
      headers: adminH(),
      payload: {
        name: `V13 required ${SUFFIX}`,
        kind: "required_product",
        triggerSku: SKU_C,
        targetSku: SKU_D,
        message: `${SKU_D} is required with ${SKU_C}`,
      },
    });
    expect(required.statusCode, required.body).toBe(201);
    const requiredRule = (required.json() as { rule: { id: string; kind: string; discountPct: number | null } }).rule;
    requiredRuleId = requiredRule.id;
    expect(requiredRuleId).toBeTruthy();
    expect(requiredRule.kind).toBe("required_product");
    expect(requiredRule.discountPct).toBeNull();

    const incompatible = await app.inject({
      method: "POST",
      url: "/api/v1/cpq/rules",
      headers: adminH(),
      payload: {
        name: `V13 incompatible ${SUFFIX}`,
        kind: "incompatible",
        triggerSku: SKU_E,
        targetSku: SKU_F,
        message: INCOMPATIBLE_MESSAGE,
      },
    });
    expect(incompatible.statusCode, incompatible.body).toBe(201);
    const incompatibleRule = (incompatible.json() as { rule: { id: string; kind: string } }).rule;
    incompatibleRuleId = incompatibleRule.id;
    expect(incompatibleRuleId).toBeTruthy();
    expect(incompatibleRule.kind).toBe("incompatible");

    const list = await app.inject({ method: "GET", url: "/api/v1/cpq/rules", headers: sellerH() });
    expect(list.statusCode, list.body).toBe(200);
    const rules = (list.json() as { rules: Array<{ id: string; kind: string }> }).rules;
    const ids = rules.map((r) => r.id);
    expect(ids).toContain(bundleRuleId);
    expect(ids).toContain(requiredRuleId);
    expect(ids).toContain(incompatibleRuleId);
    expect(rules.find((r) => r.id === bundleRuleId)?.kind).toBe("bundle_discount");
    expect(rules.find((r) => r.id === requiredRuleId)?.kind).toBe("required_product");
    expect(rules.find((r) => r.id === incompatibleRuleId)?.kind).toBe("incompatible");

    // DELETE is admin-only too; exercise it on a throwaway rule so the three
    // rules above stay live for the configure test.
    const temp = await app.inject({
      method: "POST",
      url: "/api/v1/cpq/rules",
      headers: adminH(),
      payload: {
        name: `V13 temp delete ${SUFFIX}`,
        kind: "incompatible",
        triggerSku: SKU_A,
        targetSku: SKU_F,
        message: "temp rule to delete",
      },
    });
    expect(temp.statusCode, temp.body).toBe(201);
    const tempId = (temp.json() as { rule: { id: string } }).rule.id;

    const sellerDelete = await app.inject({
      method: "DELETE",
      url: `/api/v1/cpq/rules/${tempId}`,
      headers: sellerH(),
    });
    expect(sellerDelete.statusCode).toBe(403);

    const del = await app.inject({
      method: "DELETE",
      url: `/api/v1/cpq/rules/${tempId}`,
      headers: adminH(),
    });
    expect(del.statusCode, del.body).toBe(200);
    expect((del.json() as { deleted: boolean }).deleted).toBe(true);

    const listAfter = await app.inject({ method: "GET", url: "/api/v1/cpq/rules", headers: sellerH() });
    expect(listAfter.statusCode, listAfter.body).toBe(200);
    const afterIds = (listAfter.json() as { rules: Array<{ id: string }> }).rules.map((r) => r.id);
    expect(afterIds).not.toContain(tempId);
    expect(afterIds).toContain(bundleRuleId);
  }, 90_000);

  it("configure: required adds D line, bundle discounts the total only when both SKUs present, incompatible warns, no-trigger unchanged", async () => {
    // Actual evaluateConfiguration contract (apps/server/src/cpq.ts):
    // - required_product: trigger present + target absent -> target appended
    //   at the trigger qty (catalog price), recorded in appliedRules (not
    //   warnings, unless the target has no catalog price).
    // - bundle_discount: only fires when BOTH trigger and target are already
    //   present; it does not add a line and does not change any line's
    //   unitPriceUsd — it sets discountPct and totalUsd = subtotal * (1-pct).
    // - incompatible: both present -> warning carrying the rule message.
    // - Response is {lines, warnings, appliedRules, subtotalUsd, discountPct,
    //   totalUsd}; there is no ok/valid flag.

    // Prompt-shaped lines [A x2, C x1]: required fires (D appended), bundle
    // does NOT (B absent), so discountPct stays 0.
    const first = await app.inject({
      method: "POST",
      url: "/api/v1/cpq/configure",
      headers: sellerH(),
      payload: {
        lines: [
          { sku: SKU_A, qty: 2, unitPriceUsd: PRICE_A },
          { sku: SKU_C, qty: 1, unitPriceUsd: PRICE_C },
        ],
      },
    });
    expect(first.statusCode, first.body).toBe(200);
    const firstBody = first.json() as ConfigureBody;
    expect(firstBody.lines.map((l) => l.sku)).toEqual([SKU_A, SKU_C, SKU_D]);
    const addedD = firstBody.lines.find((l) => l.sku === SKU_D);
    expect(addedD?.qty).toBe(1);
    expect(addedD?.unitPriceUsd).toBe(PRICE_D);
    expect(addedD?.addedByRuleId).toBe(requiredRuleId);
    expect(firstBody.discountPct).toBe(0);
    expect(firstBody.appliedRules.map((r) => r.ruleId)).toEqual([requiredRuleId]);
    expect(firstBody.appliedRules[0]?.kind).toBe("required_product");
    expect(firstBody.appliedRules[0]?.detail).toContain(SKU_D);
    expect(firstBody.warnings).toEqual([]);
    expect(firstBody.subtotalUsd).toBe(280);
    expect(firstBody.totalUsd).toBe(280);

    // With B present the bundle fires: line prices stay at catalog (B is 100,
    // not 90) and the 10% comes off the total via discountPct.
    const bundled = await app.inject({
      method: "POST",
      url: "/api/v1/cpq/configure",
      headers: sellerH(),
      payload: {
        lines: [
          { sku: SKU_A, qty: 2, unitPriceUsd: PRICE_A },
          { sku: SKU_B, qty: 1, unitPriceUsd: PRICE_B },
          { sku: SKU_C, qty: 1, unitPriceUsd: PRICE_C },
        ],
      },
    });
    expect(bundled.statusCode, bundled.body).toBe(200);
    const bundledBody = bundled.json() as ConfigureBody;
    expect(bundledBody.lines.map((l) => l.sku)).toEqual([SKU_A, SKU_B, SKU_C, SKU_D]);
    const bLine = bundledBody.lines.find((l) => l.sku === SKU_B);
    expect(bLine?.unitPriceUsd).toBe(PRICE_B);
    expect(bLine?.lineTotalUsd).toBe(PRICE_B);
    expect(bundledBody.discountPct).toBe(10);
    expect(bundledBody.subtotalUsd).toBe(2 * PRICE_A + PRICE_B + PRICE_C + PRICE_D);
    expect(bundledBody.totalUsd).toBe(342);
    expect(bundledBody.appliedRules.map((r) => r.ruleId)).toContain(bundleRuleId);
    expect(bundledBody.appliedRules.map((r) => r.ruleId)).toContain(requiredRuleId);
    expect(bundledBody.appliedRules.find((r) => r.ruleId === bundleRuleId)?.kind).toBe("bundle_discount");
    expect(bundledBody.warnings).toEqual([]);

    // No triggers: B alone fires nothing (bundle needs A, required needs C).
    const plain = await app.inject({
      method: "POST",
      url: "/api/v1/cpq/configure",
      headers: sellerH(),
      payload: { lines: [{ sku: SKU_B, qty: 1 }] },
    });
    expect(plain.statusCode, plain.body).toBe(200);
    const plainBody = plain.json() as ConfigureBody;
    expect(plainBody.lines.map((l) => l.sku)).toEqual([SKU_B]);
    expect(plainBody.lines[0]?.addedByRuleId).toBeUndefined();
    expect(plainBody.warnings).toEqual([]);
    expect(plainBody.appliedRules).toEqual([]);
    expect(plainBody.discountPct).toBe(0);
    expect(plainBody.subtotalUsd).toBe(PRICE_B);
    expect(plainBody.totalUsd).toBe(PRICE_B);

    // Incompatible pair: warning carries the exact rule message; the result
    // has no ok/valid flag and the rule is not recorded as applied.
    const clash = await app.inject({
      method: "POST",
      url: "/api/v1/cpq/configure",
      headers: sellerH(),
      payload: {
        lines: [
          { sku: SKU_E, qty: 1 },
          { sku: SKU_F, qty: 1 },
        ],
      },
    });
    expect(clash.statusCode, clash.body).toBe(200);
    const clashBody = clash.json() as ConfigureBody;
    expect(clashBody.ok).toBeUndefined();
    expect(clashBody.valid).toBeUndefined();
    expect(clashBody.warnings).toHaveLength(1);
    expect(clashBody.warnings[0]?.ruleId).toBe(incompatibleRuleId);
    expect(clashBody.warnings[0]?.message).toBe(INCOMPATIBLE_MESSAGE);
    expect(clashBody.appliedRules.map((r) => r.ruleId)).not.toContain(incompatibleRuleId);
    expect(clashBody.discountPct).toBe(0);
    expect(clashBody.subtotalUsd).toBe(PRICE_E + PRICE_F);
    expect(clashBody.totalUsd).toBe(PRICE_E + PRICE_F);
  }, 90_000);

  it("inventory: product via API, +10 adjustment, stock reads 10 with movement, -15 is 409, -4 leaves 6", async () => {
    invProductId = await createProductViaApi(SKU_INV, "V13 inventory widget", 10);

    const initial = await getStock(invProductId);
    expect(initial.quantity).toBe(0);
    expect(initial.product.stockQuantity).toBe(0);
    expect(initial.movements).toEqual([]);

    // Stock adjustments are admin-only. Payload is {quantity, note?} — the
    // delta field is `quantity`, not `delta`, and the movement reason is
    // hardcoded to "adjustment" server-side.
    const sellerAdjust = await app.inject({
      method: "POST",
      url: `/api/v1/products/${invProductId}/stock-adjustments`,
      headers: sellerH(),
      payload: { quantity: 10 },
    });
    expect(sellerAdjust.statusCode).toBe(403);

    const plus10 = await app.inject({
      method: "POST",
      url: `/api/v1/products/${invProductId}/stock-adjustments`,
      headers: adminH(),
      payload: { quantity: 10, note: `v13 initial stock ${SUFFIX}` },
    });
    expect(plus10.statusCode, plus10.body).toBe(200);
    expect((plus10.json() as { quantity: number }).quantity).toBe(10);

    const afterPlus = await getStock(invProductId);
    expect(afterPlus.product.id).toBe(invProductId);
    // GET /stock returns {product, quantity, movements} — the top-level
    // quantity field (product.stockQuantity mirrors it).
    expect(afterPlus.quantity).toBe(10);
    expect(afterPlus.product.stockQuantity).toBe(10);
    expect(
      afterPlus.movements.some(
        (m) => m.changeQty === 10 && m.reason === "adjustment" && m.note === `v13 initial stock ${SUFFIX}`,
      ),
    ).toBe(true);

    const tooMuch = await app.inject({
      method: "POST",
      url: `/api/v1/products/${invProductId}/stock-adjustments`,
      headers: adminH(),
      payload: { quantity: -15, note: "v13 overdraw" },
    });
    expect(tooMuch.statusCode, tooMuch.body).toBe(409);
    expect((await getStock(invProductId)).quantity).toBe(10);

    const minus4 = await app.inject({
      method: "POST",
      url: `/api/v1/products/${invProductId}/stock-adjustments`,
      headers: adminH(),
      payload: { quantity: -4, note: `v13 shrink ${SUFFIX}` },
    });
    expect(minus4.statusCode, minus4.body).toBe(200);
    expect((minus4.json() as { quantity: number }).quantity).toBe(6);

    const afterMinus = await getStock(invProductId);
    expect(afterMinus.quantity).toBe(6);
    expect(afterMinus.product.stockQuantity).toBe(6);
    expect(
      afterMinus.movements.some(
        (m) => m.changeQty === -4 && m.reason === "adjustment" && m.note === `v13 shrink ${SUFFIX}`,
      ),
    ).toBe(true);
  }, 90_000);

  it("po receive: admin creates PO for qty 20 (sku line), receive increases stock by 20", async () => {
    const before = (await getStock(invProductId)).quantity;
    expect(before).toBe(6);

    // PO create is requireWriter (admin qualifies); vendor is referenced by
    // vendorEmail, and receive resolves lines by sku (or productId) + qty.
    const poNumber = `PO-V13-${SUFFIX.toUpperCase()}`;
    const created = await app.inject({
      method: "POST",
      url: "/api/v1/admin/purchase-orders",
      headers: adminH(),
      payload: {
        vendorEmail: `v13-vendor-${SUFFIX}@demo.test`,
        poNumber,
        lines: [{ sku: SKU_INV, qty: 20 }],
        totalUsd: 200,
      },
    });
    expect(created.statusCode, created.body).toBe(201);
    const purchaseOrder = (created.json() as { purchaseOrder: { id: string; poNumber: string } }).purchaseOrder;
    expect(purchaseOrder.id).toBeTruthy();
    expect(purchaseOrder.poNumber).toBe(poNumber);

    const received = await app.inject({
      method: "POST",
      url: `/api/v1/admin/purchase-orders/${purchaseOrder.id}/receive`,
      headers: adminH(),
    });
    expect(received.statusCode, received.body).toBe(200);
    const receiveBody = received.json() as {
      received: Array<{ sku: string; qty: number }>;
      skipped: string[];
    };
    expect(receiveBody.received).toEqual([{ sku: SKU_INV, qty: 20 }]);
    expect(receiveBody.skipped).toEqual([]);

    const after = await getStock(invProductId);
    expect(after.quantity).toBe(before + 20);
    expect(after.quantity).toBe(26);
    expect(
      after.movements.some(
        (m) =>
          m.changeQty === 20 &&
          m.reason === "purchase" &&
          m.referenceType === "purchase_order" &&
          m.referenceId === purchaseOrder.id,
      ),
    ).toBe(true);
  }, 90_000);

  it("fulfill: paid order qty 3 deducts stock; backorder qty 999 fulfills and stock goes negative", async () => {
    const before = (await getStock(invProductId)).quantity;
    expect(before).toBe(26);

    // First order: fulfill before payment is refused (409), then the money
    // flow (invoice + mock pay) makes it fulfillable.
    const first = await createOrderViaApi(invProductId, 3);
    const earlyFulfill = await app.inject({
      method: "POST",
      url: `/api/v1/orders/${first.orderId}/fulfill`,
      headers: sellerH(),
    });
    expect(earlyFulfill.statusCode).toBe(409);

    await payOrderViaApi(first.orderId, first.totalUsd);

    const fulfill = await app.inject({
      method: "POST",
      url: `/api/v1/orders/${first.orderId}/fulfill`,
      headers: sellerH(),
    });
    expect(fulfill.statusCode, fulfill.body).toBe(200);
    expect((fulfill.json() as { order: { status: string } }).order.status).toBe("fulfilled");

    const afterFirst = await getStock(invProductId);
    expect(afterFirst.quantity).toBe(before - 3);
    expect(
      afterFirst.movements.some(
        (m) =>
          m.changeQty === -3 &&
          m.reason === "sale" &&
          m.referenceType === "order" &&
          m.referenceId === first.orderId,
      ),
    ).toBe(true);

    // Backorder: fulfillment uses allowNegative, so an oversized paid order
    // still fulfills and drives stock below zero.
    const second = await createOrderViaApi(invProductId, 999);
    await payOrderViaApi(second.orderId, second.totalUsd);

    const backorderFulfill = await app.inject({
      method: "POST",
      url: `/api/v1/orders/${second.orderId}/fulfill`,
      headers: sellerH(),
    });
    expect(backorderFulfill.statusCode, backorderFulfill.body).toBe(200);
    expect((backorderFulfill.json() as { order: { status: string } }).order.status).toBe("fulfilled");

    const afterSecond = await getStock(invProductId);
    expect(afterSecond.quantity).toBe(before - 3 - 999);
    expect(afterSecond.quantity).toBeLessThan(0);
    expect(afterSecond.product.stockQuantity).toBeLessThan(0);
  }, 90_000);
});
