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

describe.skipIf(!shouldRun)("V8: packs, refresh tokens, work orders (integration)", () => {
  let app: FastifyInstance;
  let adminPool: Pool;
  let appPool: Pool;
  let tenantId = "";
  let adminId = "";
  let sellerId = "";
  let accountId = "";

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

  beforeAll(async () => {
    await runMigrations(ADMIN_URL);
    adminPool = createPool(ADMIN_URL);
    appPool = createAppPool(APP_URL);
    const tenant = await insertTenant(adminPool, "V8 Test Tenant");
    tenantId = tenant.id;
    const passwordHash = await hashPassword("password123");
    const admin = await createUser(adminPool, { tenantId, email: "v8-admin@demo.test", passwordHash, roles: ["admin"] });
    const seller = await createUser(adminPool, { tenantId, email: "v8-seller@demo.test", passwordHash, roles: ["seller"] });
    adminId = admin.id;
    sellerId = seller.id;
    accountId = await withTenant(appPool, tenantId, async (db) => {
      const account = await createEntity(db, { tenantId, entityType: "account", name: "V8 Co" });
      await setField(db, fld(account.id, "name", "V8 Co"));
      await setField(db, fld(account.id, "ownerId", sellerId));
      return account.id;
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

  it("packs: distribution/healthcare/logistics listed and selectable; unknown rejected", async () => {
    const packs = await app.inject({ method: "GET", url: "/api/v1/meta/packs", headers: sellerH() });
    const ids = (packs.json() as { packs: { id: string }[] }).packs.map((p) => p.id);
    expect(ids).toContain("distribution");
    expect(ids).toContain("healthcare");
    expect(ids).toContain("logistics");

    const apply = await app.inject({
      method: "PUT",
      url: "/api/v1/admin/pack",
      headers: adminH(),
      payload: { packId: "logistics" },
    });
    expect(apply.statusCode).toBe(200);
    expect((apply.json() as { seededFields: number }).seededFields).toBeGreaterThan(0);

    const bad = await app.inject({
      method: "PUT",
      url: "/api/v1/admin/pack",
      headers: adminH(),
      payload: { packId: "nope" },
    });
    expect(bad.statusCode).toBe(400);
  }, 60_000);

  it("refresh tokens: login issues, rotation works, reuse revokes all, logout revokes", async () => {
    const login = await app.inject({
      method: "POST",
      url: "/api/v1/auth/login",
      payload: { email: "v8-seller@demo.test", password: "password123" },
    });
    expect(login.statusCode).toBe(200);
    const loginBody = login.json() as { token: string; refreshToken: string };
    expect(loginBody.refreshToken).toBeTruthy();

    const rotated = await app.inject({
      method: "POST",
      url: "/api/v1/auth/refresh",
      payload: { refreshToken: loginBody.refreshToken },
    });
    expect(rotated.statusCode).toBe(200);
    const rotatedBody = rotated.json() as { token: string; refreshToken: string };
    expect(rotatedBody.refreshToken).toBeTruthy();
    expect(rotatedBody.refreshToken).not.toBe(loginBody.refreshToken);

    const me = await app.inject({
      method: "GET",
      url: "/api/v1/accounts?limit=1",
      headers: { authorization: `Bearer ${rotatedBody.token}` },
    });
    expect(me.statusCode).toBe(200);

    // Reusing the rotated-out token triggers theft detection: all tokens die.
    const reuse = await app.inject({
      method: "POST",
      url: "/api/v1/auth/refresh",
      payload: { refreshToken: loginBody.refreshToken },
    });
    expect(reuse.statusCode).toBe(401);
    const afterReuse = await app.inject({
      method: "POST",
      url: "/api/v1/auth/refresh",
      payload: { refreshToken: rotatedBody.refreshToken },
    });
    expect(afterReuse.statusCode).toBe(401);

    // Fresh login + logout revokes the refresh token.
    const login2 = await app.inject({
      method: "POST",
      url: "/api/v1/auth/login",
      payload: { email: "v8-seller@demo.test", password: "password123" },
    });
    const rt2 = (login2.json() as { refreshToken: string }).refreshToken;
    const logout = await app.inject({
      method: "POST",
      url: "/api/v1/auth/logout",
      payload: { refreshToken: rt2 },
    });
    expect(logout.statusCode).toBe(200);
    const afterLogout = await app.inject({
      method: "POST",
      url: "/api/v1/auth/refresh",
      payload: { refreshToken: rt2 },
    });
    expect(afterLogout.statusCode).toBe(401);
  }, 90_000);

  it("work orders: create/schedule with conflict detection, transitions, dispatch board, calendar", async () => {
    const start = new Date(Date.now() + 3_600_000);
    const startIso = start.toISOString();

    const created = await app.inject({
      method: "POST",
      url: "/api/v1/work-orders",
      headers: sellerH(),
      payload: {
        title: "Install pump",
        accountId,
        technicianId: sellerId,
        scheduledAt: startIso,
        durationHours: 2,
        priority: "high",
        address: "1 Factory Rd",
      },
    });
    expect(created.statusCode).toBe(201);
    const woId = (created.json() as { workOrder: { id: string; status: string; scheduledEnd: string } }).workOrder.id;
    expect((created.json() as { workOrder: { status: string } }).workOrder.status).toBe("scheduled");

    // Overlapping booking for same technician → 409.
    const overlapStart = new Date(start.getTime() + 30 * 60_000).toISOString();
    const conflict = await app.inject({
      method: "POST",
      url: "/api/v1/work-orders",
      headers: sellerH(),
      payload: { title: "Overlap job", technicianId: sellerId, scheduledAt: overlapStart, durationHours: 1 },
    });
    expect(conflict.statusCode).toBe(409);
    expect((conflict.json() as { conflictingId: string }).conflictingId).toBe(woId);

    // Non-overlapping booking for same technician succeeds.
    const laterStart = new Date(start.getTime() + 3 * 3_600_000).toISOString();
    const later = await app.inject({
      method: "POST",
      url: "/api/v1/work-orders",
      headers: sellerH(),
      payload: { title: "Later job", technicianId: sellerId, scheduledAt: laterStart, durationHours: 1 },
    });
    expect(later.statusCode).toBe(201);
    const laterId = (later.json() as { workOrder: { id: string } }).workOrder.id;

    // Invalid transition: scheduled → completed directly.
    const skip = await app.inject({
      method: "PATCH",
      url: `/api/v1/work-orders/${woId}`,
      headers: sellerH(),
      payload: { status: "completed" },
    });
    expect(skip.statusCode).toBe(409);

    const dispatchIt = await app.inject({
      method: "PATCH",
      url: `/api/v1/work-orders/${woId}`,
      headers: sellerH(),
      payload: { status: "dispatched" },
    });
    expect(dispatchIt.statusCode).toBe(200);
    const startJob = await app.inject({
      method: "PATCH",
      url: `/api/v1/work-orders/${woId}`,
      headers: sellerH(),
      payload: { status: "in_progress" },
    });
    expect(startJob.statusCode).toBe(200);
    const complete = await app.inject({
      method: "PATCH",
      url: `/api/v1/work-orders/${woId}`,
      headers: sellerH(),
      payload: { status: "completed" },
    });
    expect(complete.statusCode).toBe(200);

    const day = startIso.slice(0, 10);
    const dispatch = await app.inject({ method: "GET", url: `/api/v1/work-orders/dispatch?date=${day}`, headers: sellerH() });
    expect(dispatch.statusCode).toBe(200);
    const dispatchBody = dispatch.json() as { technicians: Array<{ technicianId: string; orders: { id: string }[] }>; unassigned: unknown[] };
    const techRow = dispatchBody.technicians.find((t) => t.technicianId === sellerId);
    expect(techRow?.orders.some((o) => o.id === woId)).toBe(true);

    const month = day.slice(0, 7);
    const calendar = await app.inject({ method: "GET", url: `/api/v1/calendar?month=${month}`, headers: sellerH() });
    const events = (calendar.json() as { events: Array<{ kind: string; entityId: string }> }).events;
    expect(events.some((e) => e.kind === "work_order" && e.entityId === laterId)).toBe(true);

    // Reschedule the later job onto the first slot but with a free technician.
    const reschedule = await app.inject({
      method: "POST",
      url: `/api/v1/work-orders/${laterId}/schedule`,
      headers: sellerH(),
      payload: { scheduledAt: startIso, durationHours: 1, technicianId: adminId },
    });
    // adminId has no bookings → succeeds and moves assignment.
    expect(reschedule.statusCode).toBe(200);
  }, 90_000);
});
