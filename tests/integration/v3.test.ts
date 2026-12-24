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
  type EntityRecord,
} from "../../packages/db/src/index.js";

const ADMIN_URL = process.env.DATABASE_URL ?? "";
const APP_URL = process.env.APP_DATABASE_URL ?? "";
const shouldRun = ADMIN_URL.length > 0 && APP_URL.length > 0;

function isoDateShift(days: number): string {
  const d = new Date(Date.now() + days * 86_400_000);
  return d.toISOString().slice(0, 10);
}

describe.skipIf(!shouldRun)("V3: gamification, subscriptions, plan (integration)", () => {
  let app: FastifyInstance;
  let adminPool: Pool;
  let appPool: Pool;
  let tenantId = "";
  let adminId = "";
  let sellerId = "";
  let northAccountId = "";
  let questId = "";

  const headersFor = (userId: string, role: string) => ({
    "x-tenant-id": tenantId,
    "x-user-id": userId,
    "x-user-roles": role,
  });
  const adminH = () => headersFor(adminId, "admin");
  const sellerH = () => headersFor(sellerId, "seller");

  function field(tenant: string, entityId: string, name: string, value: unknown) {
    return { tenantId: tenant, entityId, field: name, value, sourceId: "test/setup", confidence: 1, model: "test", promptVersion: "v1" };
  }

  async function makeAccount(name: string, region: string): Promise<EntityRecord> {
    return withTenant(appPool, tenantId, async (db) => {
      const entity = await createEntity(db, { tenantId, entityType: "account", name });
      await setField(db, field(tenantId, entity.id, "region", region));
      await setField(db, field(tenantId, entity.id, "ownerId", sellerId));
      return entity;
    });
  }

  async function makeDeal(name: string, accountId: string): Promise<EntityRecord> {
    return withTenant(appPool, tenantId, async (db) => {
      const entity = await createEntity(db, { tenantId, entityType: "deal", name });
      await setField(db, field(tenantId, entity.id, "stage", "discovery"));
      await setField(db, field(tenantId, entity.id, "amountUsd", 9000));
      await setField(db, field(tenantId, entity.id, "accountId", accountId));
      await setField(db, field(tenantId, entity.id, "ownerId", sellerId));
      return entity;
    });
  }

  beforeAll(async () => {
    await runMigrations(ADMIN_URL);
    adminPool = createPool(ADMIN_URL);
    appPool = createAppPool(APP_URL);
    const tenant = await insertTenant(adminPool, "V3 Test Tenant");
    tenantId = tenant.id;
    const passwordHash = await hashPassword("password123");
    const admin = await createUser(adminPool, { tenantId, email: "v3-admin@demo.test", passwordHash, roles: ["admin"] });
    const approver = await createUser(adminPool, { tenantId, email: "v3-approver@demo.test", passwordHash, roles: ["approver"] });
    const seller = await createUser(adminPool, { tenantId, email: "v3-seller@demo.test", passwordHash, roles: ["seller"] });
    adminId = admin.id;
    sellerId = seller.id;
    void approver;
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

  it("gamification disabled: gameplay endpoints 403, admin can read settings", async () => {
    const leader = await app.inject({ method: "GET", url: "/api/v1/gamification/leaderboard", headers: sellerH() });
    expect(leader.statusCode).toBe(403);
    const me = await app.inject({ method: "GET", url: "/api/v1/gamification/me", headers: sellerH() });
    expect(me.statusCode).toBe(403);
    const sellerSettings = await app.inject({ method: "GET", url: "/api/v1/gamification/settings", headers: sellerH() });
    expect(sellerSettings.statusCode).toBe(403);
    const adminSettings = await app.inject({ method: "GET", url: "/api/v1/gamification/settings", headers: adminH() });
    expect(adminSettings.statusCode).toBe(200);
    expect((adminSettings.json() as { settings: { enabled: boolean } }).settings.enabled).toBe(false);
  });

  it("gamification lifecycle: enable, quest, deal-close points + first-deal badge, claim, activity points, leaderboard, contest", async () => {
    const sellerPut = await app.inject({
      method: "PUT",
      url: "/api/v1/gamification/settings",
      headers: sellerH(),
      payload: { enabled: true },
    });
    expect(sellerPut.statusCode).toBe(403);

    const enable = await app.inject({
      method: "PUT",
      url: "/api/v1/gamification/settings",
      headers: adminH(),
      payload: { enabled: true, leaderboardReset: "lifetime", dealClosePoints: 100 },
    });
    expect(enable.statusCode).toBe(200);

    const quest = await app.inject({
      method: "POST",
      url: "/api/v1/gamification/quests",
      headers: adminH(),
      payload: { name: "Close 1 deal", metric: "deals_closed", target: 1, rewardPoints: 50, badgeName: "Closer", periodType: "all_time" },
    });
    expect(quest.statusCode).toBe(201);
    questId = (quest.json() as { quest: { id: string } }).quest.id;

    const earlyClaim = await app.inject({
      method: "POST",
      url: `/api/v1/gamification/quests/${questId}/claim`,
      headers: sellerH(),
    });
    expect(earlyClaim.statusCode).toBe(400);

    const account = await makeAccount("Northwind Traders", "North");
    northAccountId = account.id;
    const deal = await makeDeal("North Deal", northAccountId);

    const close = await app.inject({
      method: "POST",
      url: `/api/v1/deals/${deal.id}/stage`,
      headers: sellerH(),
      payload: { stage: "closed" },
    });
    expect(close.statusCode).toBe(200);

    const meAfterClose = await app.inject({ method: "GET", url: "/api/v1/gamification/me", headers: sellerH() });
    const meBody = meAfterClose.json() as {
      points: number;
      lifetimePoints: number;
      badges: { badgeKey: string }[];
      quests: { quest: { id: string }; claimable: boolean }[];
    };
    expect(meBody.lifetimePoints).toBe(100);
    expect(meBody.badges.some((b) => b.badgeKey === "first-deal")).toBe(true);
    expect(meBody.quests.find((q) => q.quest.id === questId)?.claimable).toBe(true);

    // Re-closing is idempotent — no double points.
    await app.inject({
      method: "POST",
      url: `/api/v1/deals/${deal.id}/stage`,
      headers: sellerH(),
      payload: { stage: "closed" },
    });
    const meAfterReclose = await app.inject({ method: "GET", url: "/api/v1/gamification/me", headers: sellerH() });
    expect((meAfterReclose.json() as { lifetimePoints: number }).lifetimePoints).toBe(100);

    const claim = await app.inject({
      method: "POST",
      url: `/api/v1/gamification/quests/${questId}/claim`,
      headers: sellerH(),
    });
    expect(claim.statusCode).toBe(201);
    expect((claim.json() as { pointsAwarded: number }).pointsAwarded).toBe(50);

    const claimAgain = await app.inject({
      method: "POST",
      url: `/api/v1/gamification/quests/${questId}/claim`,
      headers: sellerH(),
    });
    expect(claimAgain.statusCode).toBe(409);

    const activity = await app.inject({
      method: "POST",
      url: "/api/v1/activities",
      headers: sellerH(),
      payload: { note: "Called Northwind", accountId: northAccountId },
    });
    expect(activity.statusCode).toBe(201);

    const meFinal = await app.inject({ method: "GET", url: "/api/v1/gamification/me", headers: sellerH() });
    const meFinalBody = meFinal.json() as { lifetimePoints: number; badges: { badgeKey: string }[] };
    expect(meFinalBody.lifetimePoints).toBe(155); // 100 close + 50 quest + 5 activity
    expect(meFinalBody.badges.some((b) => b.badgeKey === "closer")).toBe(true);

    const leader = await app.inject({ method: "GET", url: "/api/v1/gamification/leaderboard", headers: sellerH() });
    const leaderBody = leader.json() as { rows: { userId: string; points: number; dealsClosed: number; rank: number }[] };
    const sellerRow = leaderBody.rows.find((r) => r.userId === sellerId);
    expect(sellerRow?.points).toBe(155);
    expect(sellerRow?.dealsClosed).toBe(1);
    expect(sellerRow?.rank).toBe(1);

    // Manual points are idempotent.
    const manualBody = { userId: sellerId, points: 25, reason: "Kudos", idempotencyKey: "manual-1" };
    const m1 = await app.inject({ method: "POST", url: "/api/v1/gamification/points", headers: adminH(), payload: manualBody });
    expect(m1.statusCode).toBe(201);
    const m2 = await app.inject({ method: "POST", url: "/api/v1/gamification/points", headers: adminH(), payload: manualBody });
    expect(m2.statusCode).toBe(200);
    expect((m2.json() as { created: boolean }).created).toBe(false);

    const badge = await app.inject({
      method: "POST",
      url: "/api/v1/gamification/badges",
      headers: adminH(),
      payload: { userId: sellerId, badgeName: "Top Seller" },
    });
    expect(badge.statusCode).toBe(201);
    const badgeAgain = await app.inject({
      method: "POST",
      url: "/api/v1/gamification/badges",
      headers: adminH(),
      payload: { userId: sellerId, badgeName: "Top Seller" },
    });
    expect((badgeAgain.json() as { duplicate: boolean }).duplicate).toBe(true);

    const contest = await app.inject({
      method: "POST",
      url: "/api/v1/gamification/contests",
      headers: adminH(),
      payload: {
        name: "North Takeover",
        territory: "North",
        prize: "Team lunch",
        pointsPerDeal: 10,
        startsAt: isoDateShift(-1),
        endsAt: isoDateShift(6),
      },
    });
    expect(contest.statusCode).toBe(201);
    const contestId = (contest.json() as { contest: { id: string } }).contest.id;
    const standings = await app.inject({ method: "GET", url: `/api/v1/gamification/contests/${contestId}`, headers: sellerH() });
    const standingsBody = standings.json() as {
      winner: { userId: string; points: number } | null;
      standings: { userId: string; points: number }[];
    };
    expect(standingsBody.winner?.userId).toBe(sellerId);
    expect(standingsBody.winner?.points).toBe(10);
  }, 60_000);

  it("subscriptions: create, MRR, renewals, lifecycle transitions", async () => {
    const contractId = await withTenant(appPool, tenantId, async (db) => {
      const contract = await createEntity(db, { tenantId, entityType: "contract", name: "Northwind MSA" });
      await setField(db, field(tenantId, contract.id, "accountId", northAccountId));
      return contract.id;
    });

    const created = await app.inject({
      method: "POST",
      url: "/api/v1/subscriptions",
      headers: sellerH(),
      payload: {
        accountId: northAccountId,
        contractId,
        planName: "Pro",
        mrrUsd: 1000,
        billingCycle: "annual",
        status: "active",
        startDate: isoDateShift(-30),
        renewalDate: isoDateShift(10),
      },
    });
    expect(created.statusCode).toBe(201);
    const sub = (created.json() as { subscription: { id: string; arrUsd: number } }).subscription;
    expect(sub.arrUsd).toBe(12000);

    const mrr = await app.inject({ method: "GET", url: "/api/v1/subscriptions/mrr", headers: sellerH() });
    const mrrBody = mrr.json() as { mrrUsd: number; arrUsd: number; activeCount: number };
    expect(mrrBody.mrrUsd).toBe(1000);
    expect(mrrBody.arrUsd).toBe(12000);
    expect(mrrBody.activeCount).toBe(1);

    const renewals = await app.inject({ method: "GET", url: "/api/v1/subscriptions/renewals?withinDays=30", headers: sellerH() });
    const renewalRows = (renewals.json() as { renewals: { id: string }[] }).renewals;
    expect(renewalRows.some((r) => r.id === sub.id)).toBe(true);

    const patch = (status: string, headers: Record<string, string>) =>
      app.inject({ method: "PATCH", url: `/api/v1/subscriptions/${sub.id}/status`, headers, payload: { status } });

    expect((await patch("past_due", sellerH())).statusCode).toBe(200);
    expect((await patch("cancelled", sellerH())).statusCode).toBe(200);
    expect((await patch("active", sellerH())).statusCode).toBe(409);
    expect((await patch("active", adminH())).statusCode).toBe(200); // admin reactivation

    const list = await app.inject({ method: "GET", url: "/api/v1/subscriptions?status=active", headers: sellerH() });
    const listBody = list.json() as { subscriptions: { id: string; renewingSoon: boolean }[] };
    const found = listBody.subscriptions.find((s) => s.id === sub.id);
    expect(found?.renewingSoon).toBe(true);
  }, 60_000);

  it("plan enforcement: trial user/webhook limits, upgrade lifts them", async () => {
    // Tenant currently has admin+approver+seller = 3 users; trial max is 5.
    const mkUser = (n: number) =>
      app.inject({
        method: "POST",
        url: "/api/v1/users",
        headers: adminH(),
        payload: { email: `v3-user${n}@demo.test`, password: "password123", roles: ["seller"] },
      });
    expect((await mkUser(4)).statusCode).toBe(201);
    expect((await mkUser(5)).statusCode).toBe(201);
    const sixth = await mkUser(6);
    expect(sixth.statusCode).toBe(403);
    expect((sixth.json() as { message: string }).message).toContain("trial");

    const mkWebhook = (name: string) =>
      app.inject({
        method: "POST",
        url: "/api/v1/integrations/webhooks",
        headers: adminH(),
        payload: { name, url: "https://example.com/hook", events: ["quote.accepted"] },
      });
    expect((await mkWebhook("one")).statusCode).toBe(201);
    expect((await mkWebhook("two")).statusCode).toBe(403);

    const upgrade = await app.inject({
      method: "PUT",
      url: "/api/v1/admin/plan",
      headers: adminH(),
      payload: { plan: "pro" },
    });
    expect(upgrade.statusCode).toBe(200);

    expect((await mkWebhook("two")).statusCode).toBe(201);
    expect((await mkUser(6)).statusCode).toBe(201);

    const plan = await app.inject({ method: "GET", url: "/api/v1/admin/plan", headers: sellerH() });
    const planBody = plan.json() as { plan: string; limits: { maxUsers: number | null }; usage: { users: number } };
    expect(planBody.plan).toBe("pro");
    expect(planBody.limits.maxUsers).toBe(50);
    expect(planBody.usage.users).toBeGreaterThanOrEqual(6);
  }, 60_000);
});
