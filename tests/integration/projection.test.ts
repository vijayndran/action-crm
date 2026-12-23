import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { ingestEmail } from "../../packages/capture/src/index.js";
import {
  LocalArtifactStore,
  MockEmailProvider,
} from "../../packages/connectors/src/index.js";
import {
  createAppPool,
  createPool,
  insertTenant,
  listEntities,
  runMigrations,
  withTenant,
  type EventRecord,
} from "../../packages/db/src/index.js";
import { EventBus } from "../../packages/platform-core/src/index.js";
import {
  explainEntity,
  explainField,
  projectEvent,
} from "../../packages/record-graph/src/index.js";

const ADMIN_URL = process.env.DATABASE_URL ?? "";
const APP_URL = process.env.APP_DATABASE_URL ?? "";
const shouldRun = ADMIN_URL.length > 0 && APP_URL.length > 0;

async function waitFor(
  pred: () => boolean,
  timeoutMs = 15000,
): Promise<void> {
  const start = Date.now();
  while (!pred()) {
    if (Date.now() - start > timeoutMs) throw new Error("waitFor timed out");
    await new Promise((r) => setTimeout(r, 100));
  }
}

// C1/C2: canonical events project to entities with provenance; explain() surfaces it.
describe.skipIf(!shouldRun)("record-graph projection (integration)", () => {
  let bus: EventBus;
  let adminPool: Pool;
  let appPool: Pool;
  let artifacts: LocalArtifactStore;
  let tenantId = "";
  const projected: EventRecord[] = [];

  beforeAll(async () => {
    await runMigrations(ADMIN_URL);
    adminPool = createPool(ADMIN_URL);
    appPool = createAppPool(APP_URL);

    const tenant = await insertTenant(adminPool, "Projection Tenant");
    tenantId = tenant.id;

    const { mkdtemp } = await import("node:fs/promises");
    const os = await import("node:os");
    const path = await import("node:path");
    artifacts = new LocalArtifactStore(
      await mkdtemp(path.join(os.tmpdir(), "projection-test-")),
    );

    bus = new EventBus({
      adminPool,
      appPool,
      queueConnectionString: ADMIN_URL,
      queueName: "engine.event.projection-test",
    });
    await bus.start();
    await bus.subscribe(async (db, event) => {
      await projectEvent(db, tenantId, event);
      projected.push(event);
    });
  });

  afterAll(async () => {
    if (bus) await bus.stop();
    if (adminPool) {
      if (tenantId)
        await adminPool.query("DELETE FROM tenants WHERE id = $1", [tenantId]);
      await adminPool.end();
    }
    if (appPool) await appPool.end();
  });

  it("projects emails to deduplicated persons + activities with provenance", async () => {
    const emails = await new MockEmailProvider().listMessages();
    for (const email of emails) {
      await ingestEmail({ bus, artifacts }, tenantId, email);
    }
    await waitFor(() => projected.length === 2);

    const persons = await withTenant(appPool, tenantId, (db) =>
      listEntities(db, tenantId, "person"),
    );
    const activities = await withTenant(appPool, tenantId, (db) =>
      listEntities(db, tenantId, "activity"),
    );
    // Jane Doe (two addresses resolve separately by exact email) + Sam = 3 persons for now;
    // activities: one per email = 2. Entity resolution merging happens in intelligence.
    expect(activities).toHaveLength(2);
    expect(persons.length).toBeGreaterThanOrEqual(2);

    // Re-projecting the same events is idempotent.
    await withTenant(appPool, tenantId, async (db) => {
      for (const event of projected) {
        await projectEvent(db, tenantId, event);
      }
    });
    const activitiesAfter = await withTenant(appPool, tenantId, (db) =>
      listEntities(db, tenantId, "activity"),
    );
    expect(activitiesAfter).toHaveLength(2);

    // explain(): every current field carries source + confidence.
    const activity = activities[0] as (typeof activities)[number];
    const explanation = await withTenant(appPool, tenantId, (db) =>
      explainEntity(db, tenantId, activity.id),
    );
    expect(explanation.length).toBeGreaterThan(0);
    for (const view of explanation) {
      expect(view.sourceId).not.toBeNull();
      expect(view.confidence).not.toBeNull();
      expect(view.model).toBe("capture/normalizer");
    }

    const subject = await withTenant(appPool, tenantId, (db) =>
      explainField(db, tenantId, activity.id, "subject"),
    );
    expect(subject?.value).toBeTruthy();
    expect(subject?.lineage.length).toBeGreaterThanOrEqual(1);
  }, 30_000);
});
