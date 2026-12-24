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
const TENANT_NAME = `v14-test-tenant-${SUFFIX}`;

describe.skipIf(!shouldRun)("V14: recycle bin, record history, field validation, forecast categories, price books, mass ops, duplicates (integration)", () => {
  let app: FastifyInstance;
  let adminPool: Pool;
  let appPool: Pool;
  let tenantId = "";
  let adminId = "";
  let sellerId = "";
  let accountId = "";
  let prevAuthDevHeaders: string | undefined;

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

  // Deals are created via the API (contract payload plus the canonical
  // amountUsd/contactEmail keys the existing route accepts); canonical field
  // values are then set the same way v12 seeds fields, so forecast
  // categorization sees stage, amountUsd and daysSinceReply.
  async function createDealViaApi(input: {
    name: string;
    stage: string;
    amount: number;
    fields: Record<string, unknown>;
  }): Promise<string> {
    const email = typeof input.fields.email === "string" ? input.fields.email : undefined;
    const res = await app.inject({
      method: "POST",
      url: "/api/v1/deals",
      headers: sellerH(),
      payload: {
        name: input.name,
        stage: input.stage,
        amount: input.amount,
        amountUsd: input.amount,
        fields: input.fields,
        accountId,
        ...(email ? { contactEmail: email } : {}),
      },
    });
    expect(res.statusCode, res.body).toBe(201);
    const body = res.json() as { deal?: { id: string }; id?: string };
    const id = body.deal?.id ?? body.id ?? "";
    expect(id).toBeTruthy();
    await withTenant(appPool, tenantId, async (db) => {
      await setField(db, fld(id, "stage", input.stage));
      await setField(db, fld(id, "amountUsd", input.amount));
      await setField(db, fld(id, "amount", input.amount));
      for (const [key, value] of Object.entries(input.fields)) {
        await setField(db, fld(id, key, value));
      }
      if (email) await setField(db, fld(id, "contactEmail", email));
    });
    return id;
  }

  // Persons are created via POST /api/v1/people (the v12 pattern; it sets the
  // canonical email field). segment_tag is sent both top-level and inside
  // fields so the helper still succeeds if/when required-field validation is
  // enforced on person creation after the validation test registers
  // person.segment_tag as required — the current route ignores both extras.
  async function createPersonViaApi(name: string, email?: string): Promise<string> {
    const res = await app.inject({
      method: "POST",
      url: "/api/v1/people",
      headers: sellerH(),
      payload: {
        name,
        ...(email ? { email } : {}),
        accountId,
        segment_tag: "smb",
        fields: { ...(email ? { email } : {}), segment_tag: "smb" },
      },
    });
    expect(res.statusCode, res.body).toBe(201);
    const body = res.json() as { person?: { id: string }; id?: string };
    const id = body.person?.id ?? body.id ?? "";
    expect(id).toBeTruthy();
    if (email) {
      await withTenant(appPool, tenantId, async (db) => {
        await setField(db, fld(id, "email", email));
      });
    }
    return id;
  }

  async function getPersonRecord(id: string): Promise<{ id: string; fields: Record<string, unknown> }> {
    const res = await app.inject({ method: "GET", url: `/api/v1/modules/person/records/${id}`, headers: sellerH() });
    expect(res.statusCode, res.body).toBe(200);
    return (res.json() as { record: { id: string; fields: Record<string, unknown> } }).record;
  }

  interface TrashEntry {
    id: string;
    entityId?: string;
    entityType?: string;
    name?: string | null;
    deletedAt?: string;
  }

  async function listRecycleBin(): Promise<TrashEntry[]> {
    const res = await app.inject({ method: "GET", url: "/api/v1/recycle-bin", headers: sellerH() });
    expect(res.statusCode, res.body).toBe(200);
    return (res.json() as { records: TrashEntry[] }).records;
  }

  function findInRecycleBin(records: TrashEntry[], entityId: string): TrashEntry | undefined {
    return records.find((r) => r.id === entityId || r.entityId === entityId);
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
    const admin = await createUser(adminPool, { tenantId, email: "v14-admin@demo.test", passwordHash, roles: ["admin"] });
    const seller = await createUser(adminPool, { tenantId, email: "v14-seller@demo.test", passwordHash, roles: ["seller"] });
    adminId = admin.id;
    sellerId = seller.id;
    await withTenant(appPool, tenantId, async (db) => {
      const account = await createEntity(db, { tenantId, entityType: "account", name: "V14 Co" });
      await setField(db, fld(account.id, "name", "V14 Co"));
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

  // Order matters: this runs before validation registers required person
  // fields, so module-record deletes here are not entangled with them.
  it("recycle bin: module delete soft-deletes, restore brings it back, admin permanent delete removes it", async () => {
    const victimName = `Recycle Victim ${SUFFIX}`;
    const victimId = await createPersonViaApi(victimName, `recycle-${SUFFIX}@example.com`);

    const del = await app.inject({ method: "DELETE", url: `/api/v1/modules/person/records/${victimId}`, headers: sellerH() });
    expect(del.statusCode, del.body).toBe(200);
    expect((del.json() as { ok: boolean }).ok).toBe(true);

    const bin1 = await listRecycleBin();
    const trashed = findInRecycleBin(bin1, victimId);
    expect(trashed).toBeTruthy();
    expect(trashed?.entityType).toBe("person");
    expect(trashed?.name).toBe(victimName);
    expect(trashed?.deletedAt).toBeTruthy();
    const recycleId = trashed?.id ?? victimId;

    const restore = await app.inject({ method: "POST", url: `/api/v1/recycle-bin/${recycleId}/restore`, headers: sellerH() });
    expect(restore.statusCode, restore.body).toBe(200);
    expect((restore.json() as { ok: boolean }).ok).toBe(true);

    const restored = await app.inject({ method: "GET", url: `/api/v1/modules/person/records/${victimId}`, headers: sellerH() });
    expect(restored.statusCode, restored.body).toBe(200);
    expect((restored.json() as { record: { id: string } }).record.id).toBe(victimId);
    expect(findInRecycleBin(await listRecycleBin(), victimId)).toBeUndefined();

    // Trash it again, then exercise the admin-only permanent delete path.
    const del2 = await app.inject({ method: "DELETE", url: `/api/v1/modules/person/records/${victimId}`, headers: sellerH() });
    expect(del2.statusCode, del2.body).toBe(200);
    expect(findInRecycleBin(await listRecycleBin(), victimId)).toBeTruthy();

    const sellerPermanent = await app.inject({ method: "DELETE", url: `/api/v1/recycle-bin/${recycleId}/permanent`, headers: sellerH() });
    expect(sellerPermanent.statusCode).toBe(403);
    expect(findInRecycleBin(await listRecycleBin(), victimId)).toBeTruthy();

    const permanent = await app.inject({ method: "DELETE", url: `/api/v1/recycle-bin/${recycleId}/permanent`, headers: adminH() });
    expect(permanent.statusCode, permanent.body).toBe(200);
    expect((permanent.json() as { ok: boolean }).ok).toBe(true);

    expect(findInRecycleBin(await listRecycleBin(), victimId)).toBeUndefined();
    const gone = await app.inject({ method: "GET", url: `/api/v1/modules/person/records/${victimId}`, headers: sellerH() });
    expect(gone.statusCode).toBe(404);
  }, 90_000);

  it("history: newest first, superseded flag flips on the older phone value", async () => {
    const personId = await createPersonViaApi(`History Person ${SUFFIX}`, `history-${SUFFIX}@example.com`);
    const oldPhone = `+1-555-${SUFFIX}-old`;
    const newPhone = `+1-555-${SUFFIX}-new`;
    await withTenant(appPool, tenantId, async (db) => {
      await setField(db, fld(personId, "phone", oldPhone));
      await setField(db, fld(personId, "phone", newPhone));
    });

    const res = await app.inject({ method: "GET", url: `/api/v1/records/${personId}/history`, headers: sellerH() });
    expect(res.statusCode, res.body).toBe(200);
    const history = (res.json() as {
      history: Array<{ field: string; value: unknown; sourceId: string | null; superseded: boolean; observedAt: string }>;
    }).history;
    expect(Array.isArray(history)).toBe(true);
    expect(history.length).toBeGreaterThanOrEqual(2);

    const phoneEntries = history.filter((h) => h.field === "phone");
    expect(phoneEntries.length).toBeGreaterThanOrEqual(2);
    // Newest first: the current phone value leads, the old one follows and
    // is flagged superseded.
    expect(String(phoneEntries[0]?.value)).toBe(newPhone);
    expect(phoneEntries[0]?.superseded).not.toBe(true);
    expect(String(phoneEntries[1]?.value)).toBe(oldPhone);
    expect(phoneEntries[1]?.superseded).toBe(true);
    expect(phoneEntries[0]?.sourceId).toBeTruthy();
    expect(phoneEntries[0]?.observedAt).toBeTruthy();
    expect(history[0]?.field).toBe("phone");
    expect(String(history[0]?.value)).toBe(newPhone);
  }, 90_000);

  // Runs before mass ops / duplicates so their person creation can include
  // the required segment_tag value. Within the test, the required def is
  // registered last, after the enum/number PATCH checks on a person created
  // before any required def existed.
  it("validation: enum + number custom fields reject bad values, required field gates module create", async () => {
    // Studio field creation is admin-only (existing route: POST
    // /api/v1/studio/fields -> 201 {field:{id,entityType,key,type,required,options}}).
    const tierPayload = { entityType: "person", key: "tier", type: "enum", options: ["gold", "silver"] };
    const sellerCreate = await app.inject({ method: "POST", url: "/api/v1/studio/fields", headers: sellerH(), payload: tierPayload });
    expect(sellerCreate.statusCode).toBe(403);

    const tierRes = await app.inject({ method: "POST", url: "/api/v1/studio/fields", headers: adminH(), payload: tierPayload });
    expect(tierRes.statusCode, tierRes.body).toBe(201);
    const tierField = (tierRes.json() as {
      field: { id: string; entityType: string; key: string; type: string; required: boolean; options?: string[]; validation?: { options?: string[] } };
    }).field;
    expect(tierField.id).toBeTruthy();
    expect(tierField.entityType).toBe("person");
    expect(tierField.key).toBe("tier");
    expect(tierField.type).toBe("enum");
    expect(tierField.options ?? tierField.validation?.options).toEqual(["gold", "silver"]);

    const personId = await createPersonViaApi(`Validation Person ${SUFFIX}`, `validation-${SUFFIX}@example.com`);

    const badTier = await app.inject({
      method: "PATCH",
      url: `/api/v1/records/${personId}/fields`,
      headers: sellerH(),
      payload: { fields: { "custom.tier": "platinum" } },
    });
    expect(badTier.statusCode, badTier.body).toBe(400);

    const goodTier = await app.inject({
      method: "PATCH",
      url: `/api/v1/records/${personId}/fields`,
      headers: sellerH(),
      payload: { fields: { "custom.tier": "gold" } },
    });
    expect(goodTier.statusCode, goodTier.body).toBe(200);
    const afterTier = await getPersonRecord(personId);
    expect(afterTier.fields.tier ?? afterTier.fields["custom.tier"]).toBe("gold");

    const scoreRes = await app.inject({
      method: "POST",
      url: "/api/v1/studio/fields",
      headers: adminH(),
      payload: { entityType: "person", key: "score_band", type: "number" },
    });
    expect(scoreRes.statusCode, scoreRes.body).toBe(201);
    const scoreField = (scoreRes.json() as { field: { id: string; key: string; type: string } }).field;
    expect(scoreField.id).toBeTruthy();
    expect(scoreField.key).toBe("score_band");
    expect(scoreField.type).toBe("number");

    const badScore = await app.inject({
      method: "PATCH",
      url: `/api/v1/records/${personId}/fields`,
      headers: sellerH(),
      payload: { fields: { "custom.score_band": "abc" } },
    });
    expect(badScore.statusCode, badScore.body).toBe(400);

    const goodScore = await app.inject({
      method: "PATCH",
      url: `/api/v1/records/${personId}/fields`,
      headers: sellerH(),
      payload: { fields: { "custom.score_band": 42 } },
    });
    expect(goodScore.statusCode, goodScore.body).toBe(200);
    const afterScore = await getPersonRecord(personId);
    expect(Number(afterScore.fields.score_band ?? afterScore.fields["custom.score_band"])).toBe(42);

    // Required def last: from here on, module person creates must carry it.
    const segmentRes = await app.inject({
      method: "POST",
      url: "/api/v1/studio/fields",
      headers: adminH(),
      payload: { entityType: "person", key: "segment_tag", type: "text", required: true },
    });
    expect(segmentRes.statusCode, segmentRes.body).toBe(201);
    const segmentField = (segmentRes.json() as { field: { id: string; key: string; type: string; required: boolean } }).field;
    expect(segmentField.id).toBeTruthy();
    expect(segmentField.key).toBe("segment_tag");
    expect(segmentField.required).toBe(true);

    const missingRequired = await app.inject({
      method: "POST",
      url: "/api/v1/modules/person/records",
      headers: sellerH(),
      payload: { name: `No Segment ${SUFFIX}` },
    });
    expect(missingRequired.statusCode, missingRequired.body).toBe(400);

    // segment_tag is sent both top-level and inside fields: the existing
    // module route reads fields.*, a top-level read would also be satisfied.
    const withRequired = await app.inject({
      method: "POST",
      url: "/api/v1/modules/person/records",
      headers: sellerH(),
      payload: { name: `With Segment ${SUFFIX}`, segment_tag: "smb", fields: { segment_tag: "smb" } },
    });
    expect(withRequired.statusCode, withRequired.body).toBe(201);
    const createdRecord = (withRequired.json() as { record: { id: string; fields: Record<string, unknown> } }).record;
    expect(createdRecord.id).toBeTruthy();
    expect(createdRecord.fields.segment_tag ?? createdRecord.fields["custom.segment_tag"]).toBe("smb");
  }, 90_000);

  it("forecast categories: negotiation lands in commit, pipeline override moves the total, closed/lost map straight", async () => {
    interface Bucket { count: number; totalUsd: number }
    async function getCategories(): Promise<Record<string, Bucket>> {
      const res = await app.inject({ method: "GET", url: "/api/v1/forecast/categories", headers: sellerH() });
      expect(res.statusCode, res.body).toBe(200);
      return (res.json() as { categories: Record<string, Bucket> }).categories;
    }

    const dealId = await createDealViaApi({
      name: `V14 negotiation deal ${SUFFIX}`,
      stage: "negotiation",
      amount: 30000,
      fields: { daysSinceReply: 2, email: `forecast-${SUFFIX}@example.com` },
    });

    const before = await getCategories();
    for (const key of ["pipeline", "best_case", "commit", "closed", "omitted"]) {
      expect(before[key], key).toBeTruthy();
      expect(Number(before[key]?.count)).toBeGreaterThanOrEqual(0);
      expect(Number(before[key]?.totalUsd)).toBeGreaterThanOrEqual(0);
    }
    expect(before.commit?.count).toBeGreaterThanOrEqual(1);
    expect(Number(before.commit?.totalUsd)).toBeGreaterThanOrEqual(30000);

    const put = await app.inject({
      method: "PUT",
      url: `/api/v1/deals/${dealId}/forecast-category`,
      headers: sellerH(),
      payload: { category: "pipeline" },
    });
    expect(put.statusCode, put.body).toBe(200);
    expect((put.json() as { category: string }).category).toBe("pipeline");

    const after = await getCategories();
    expect(Number(after.commit?.totalUsd)).toBe(Number(before.commit?.totalUsd) - 30000);
    expect(after.commit?.count).toBe((before.commit?.count ?? 0) - 1);
    expect(Number(after.pipeline?.totalUsd)).toBe(Number(before.pipeline?.totalUsd) + 30000);
    expect(after.pipeline?.count).toBe((before.pipeline?.count ?? 0) + 1);

    const invalid = await app.inject({
      method: "PUT",
      url: `/api/v1/deals/${dealId}/forecast-category`,
      headers: sellerH(),
      payload: { category: "bogus" },
    });
    expect(invalid.statusCode).toBe(400);

    await createDealViaApi({
      name: `V14 closed deal ${SUFFIX}`,
      stage: "closed",
      amount: 17000,
      fields: { email: `forecast-closed-${SUFFIX}@example.com` },
    });
    const afterClosed = await getCategories();
    expect(afterClosed.closed?.count).toBeGreaterThanOrEqual(1);
    expect(Number(afterClosed.closed?.totalUsd)).toBeGreaterThanOrEqual(17000);

    await createDealViaApi({
      name: `V14 lost deal ${SUFFIX}`,
      stage: "lost",
      amount: 9000,
      fields: { email: `forecast-lost-${SUFFIX}@example.com` },
    });
    const afterLost = await getCategories();
    expect(afterLost.omitted?.count).toBeGreaterThanOrEqual(1);
    expect(Number(afterLost.omitted?.totalUsd)).toBeGreaterThanOrEqual(9000);
  }, 90_000);

  it("price books: admin creates book + entry, catalog price surfaces, seller forbidden, entry/book delete", async () => {
    // Product creation mirrors the v13 helper: POST /api/v1/products.
    const catalogPrice = 100;
    const productRes = await app.inject({
      method: "POST",
      url: "/api/v1/products",
      headers: sellerH(),
      payload: { sku: `V14-PB-${SUFFIX}`, name: `V14 price book widget ${SUFFIX}`, unitPriceUsd: catalogPrice },
    });
    expect(productRes.statusCode, productRes.body).toBe(201);
    const product = (productRes.json() as { product: { id: string; sku: string } }).product;
    expect(product.id).toBeTruthy();
    const productId = product.id;

    const bookName = `V14 standard ${SUFFIX}`;
    const sellerCreate = await app.inject({
      method: "POST",
      url: "/api/v1/price-books",
      headers: sellerH(),
      payload: { name: bookName },
    });
    expect(sellerCreate.statusCode).toBe(403);

    const bookRes = await app.inject({
      method: "POST",
      url: "/api/v1/price-books",
      headers: adminH(),
      payload: { name: bookName },
    });
    expect(bookRes.statusCode, bookRes.body).toBe(201);
    const priceBook = (bookRes.json() as { priceBook: { id: string; name: string } }).priceBook;
    expect(priceBook.id).toBeTruthy();
    expect(priceBook.name).toBe(bookName);
    const priceBookId = priceBook.id;

    const entryRes = await app.inject({
      method: "POST",
      url: `/api/v1/price-books/${priceBookId}/entries`,
      headers: adminH(),
      payload: { productId, unitPriceUsd: 42.5 },
    });
    expect(entryRes.statusCode, entryRes.body).toBe(201);
    const entry = (entryRes.json() as { entry: { id: string; productId: string; unitPriceUsd: number } }).entry;
    expect(entry.id).toBeTruthy();
    expect(entry.productId).toBe(productId);
    expect(Number(entry.unitPriceUsd)).toBe(42.5);

    const detail = await app.inject({ method: "GET", url: `/api/v1/price-books/${priceBookId}`, headers: sellerH() });
    expect(detail.statusCode, detail.body).toBe(200);
    const detailBody = detail.json() as {
      priceBook: { id: string; name: string };
      entries: Array<{ id: string; productId: string; unitPriceUsd: number; catalogPriceUsd: number | null }>;
    };
    expect(detailBody.priceBook.id).toBe(priceBookId);
    const listed = detailBody.entries.find((e) => e.productId === productId);
    expect(listed).toBeTruthy();
    expect(Number(listed?.unitPriceUsd)).toBe(42.5);
    expect(Number(listed?.catalogPriceUsd)).toBe(catalogPrice);

    // Entry delete route follows the settings UI: DELETE
    // /api/v1/price-books/entries/:entryId (apps/server/src/pages.ts).
    const entryId = entry.id;
    const delEntry = await app.inject({ method: "DELETE", url: `/api/v1/price-books/entries/${entryId}`, headers: adminH() });
    expect([200, 204]).toContain(delEntry.statusCode);

    const afterEntryDelete = await app.inject({ method: "GET", url: `/api/v1/price-books/${priceBookId}`, headers: sellerH() });
    expect(afterEntryDelete.statusCode, afterEntryDelete.body).toBe(200);
    const remaining = (afterEntryDelete.json() as { entries: Array<{ id: string; productId: string }> }).entries;
    expect(remaining.some((e) => e.id === entryId || e.productId === productId)).toBe(false);

    const delBook = await app.inject({ method: "DELETE", url: `/api/v1/price-books/${priceBookId}`, headers: adminH() });
    expect([200, 204]).toContain(delBook.statusCode);

    const gone = await app.inject({ method: "GET", url: `/api/v1/price-books/${priceBookId}`, headers: sellerH() });
    expect(gone.statusCode).toBe(404);
  }, 90_000);

  it("mass ops: update ownerId on two persons, transfer one to admin, delete one into the recycle bin", async () => {
    const p1 = await createPersonViaApi(`Mass One ${SUFFIX}`, `mass-one-${SUFFIX}@example.com`);
    const p2 = await createPersonViaApi(`Mass Two ${SUFFIX}`, `mass-two-${SUFFIX}@example.com`);

    const updated = await app.inject({
      method: "POST",
      url: "/api/v1/mass-update",
      headers: sellerH(),
      payload: { entityType: "person", entityIds: [p1, p2], field: "ownerId", value: sellerId },
    });
    expect(updated.statusCode, updated.body).toBe(200);
    expect((updated.json() as { updated: number }).updated).toBe(2);

    const p1AfterUpdate = await getPersonRecord(p1);
    expect(p1AfterUpdate.fields.ownerId ?? p1AfterUpdate.fields["custom.ownerId"]).toBe(sellerId);
    const p2AfterUpdate = await getPersonRecord(p2);
    expect(p2AfterUpdate.fields.ownerId ?? p2AfterUpdate.fields["custom.ownerId"]).toBe(sellerId);

    const transferred = await app.inject({
      method: "POST",
      url: "/api/v1/mass-transfer",
      headers: sellerH(),
      payload: { entityType: "person", entityIds: [p1], toUserId: adminId },
    });
    expect(transferred.statusCode, transferred.body).toBe(200);
    expect((transferred.json() as { transferred: number }).transferred).toBe(1);

    const p1AfterTransfer = await getPersonRecord(p1);
    expect(p1AfterTransfer.fields.ownerId ?? p1AfterTransfer.fields["custom.ownerId"]).toBe(adminId);

    const deleted = await app.inject({
      method: "POST",
      url: "/api/v1/mass-delete",
      headers: sellerH(),
      payload: { entityType: "person", entityIds: [p2] },
    });
    expect(deleted.statusCode, deleted.body).toBe(200);
    expect((deleted.json() as { deleted: number }).deleted).toBe(1);

    expect(findInRecycleBin(await listRecycleBin(), p2)).toBeTruthy();
    const p2Gone = await app.inject({ method: "GET", url: `/api/v1/modules/person/records/${p2}`, headers: sellerH() });
    expect(p2Gone.statusCode).toBe(404);
  }, 90_000);

  it("duplicates: same-email persons cluster, dismiss hides the pair, merge folds the third into the first", async () => {
    interface DupCluster {
      entityIds?: string[];
      ids?: string[];
      records?: Array<{ id: string; name?: string } | string>;
    }
    function clusterEntityIds(cluster: DupCluster): string[] {
      const fromRecords = (cluster.records ?? []).map((r) => (typeof r === "string" ? r : r.id)).filter(Boolean);
      return [...fromRecords, ...(cluster.entityIds ?? []), ...(cluster.ids ?? [])];
    }
    function pairPresent(clusters: DupCluster[], a: string, b: string): boolean {
      return clusters.some((c) => {
        const ids = clusterEntityIds(c);
        return ids.includes(a) && ids.includes(b);
      });
    }
    async function listDuplicateClusters(): Promise<DupCluster[]> {
      const res = await app.inject({ method: "GET", url: "/api/v1/duplicates?type=person", headers: sellerH() });
      expect(res.statusCode, res.body).toBe(200);
      return (res.json() as { clusters: DupCluster[] }).clusters;
    }

    const dupEmail = `dup-${SUFFIX}@example.com`;
    const p1 = await createPersonViaApi(`Dup One ${SUFFIX}`, dupEmail);
    const p2 = await createPersonViaApi(`Dup Two ${SUFFIX}`, dupEmail);
    await withTenant(appPool, tenantId, async (db) => {
      await setField(db, fld(p2, "phone", `+1-555-${SUFFIX}-two`));
    });

    const clusters1 = await listDuplicateClusters();
    expect(pairPresent(clusters1, p1, p2)).toBe(true);

    // Role is unspecified for dismiss/merge in the contract; admin headers
    // satisfy both requireWriter and requireAdmin implementations.
    const dismissed = await app.inject({
      method: "POST",
      url: "/api/v1/duplicates/dismiss",
      headers: adminH(),
      payload: { entityA: p1, entityB: p2 },
    });
    expect([200, 201]).toContain(dismissed.statusCode);
    const dismissBody = dismissed.json() as { ok?: boolean };
    if ("ok" in dismissBody) expect(dismissBody.ok).toBe(true);

    const clusters2 = await listDuplicateClusters();
    expect(pairPresent(clusters2, p1, p2)).toBe(false);

    const p3 = await createPersonViaApi(`Dup Three ${SUFFIX}`, dupEmail);
    const uniqueValue = `merged-marker-${SUFFIX}`;
    await withTenant(appPool, tenantId, async (db) => {
      await setField(db, fld(p3, "phone", uniqueValue));
      await setField(db, fld(p3, "custom.merge_marker", uniqueValue));
    });

    const merged = await app.inject({
      method: "POST",
      url: "/api/v1/duplicates/merge",
      headers: adminH(),
      payload: { primaryId: p1, duplicateIds: [p3] },
    });
    expect(merged.statusCode, merged.body).toBe(200);
    expect((merged.json() as { merged: number }).merged).toBe(1);

    const primary = await getPersonRecord(p1);
    const primaryValues = Object.values(primary.fields).map((v) => String(v));
    expect(primaryValues).toContain(uniqueValue);

    expect(findInRecycleBin(await listRecycleBin(), p3)).toBeTruthy();
  }, 90_000);
});
