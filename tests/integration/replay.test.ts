import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  ingestCalendarEvent,
  ingestEmail,
  replayTenant,
  clusterContacts,
} from "../../packages/capture/src/index.js";
import {
  LocalArtifactStore,
  MockCalendarProvider,
  MockEmailProvider,
} from "../../packages/connectors/src/index.js";
import {
  createAppPool,
  createPool,
  insertTenant,
  runMigrations,
  type EventRecord,
} from "../../packages/db/src/index.js";
import { EventBus } from "../../packages/platform-core/src/index.js";

const ADMIN_URL = process.env.DATABASE_URL ?? "";
const APP_URL = process.env.APP_DATABASE_URL ?? "";
const shouldRun = ADMIN_URL.length > 0 && APP_URL.length > 0;

async function waitFor(
  pred: () => boolean,
  timeoutMs = 10000,
): Promise<void> {
  const start = Date.now();
  while (!pred()) {
    if (Date.now() - start > timeoutMs) throw new Error("waitFor timed out");
    await new Promise((r) => setTimeout(r, 100));
  }
}

// B1/B2/B5: mocked providers -> artifacts + canonical events -> replay identical.
describe.skipIf(!shouldRun)("capture ingest + replay (integration)", () => {
  let bus: EventBus;
  let adminPool: Pool;
  let appPool: Pool;
  let artifacts: LocalArtifactStore;
  let tenantId = "";
  let tmpDir = "";
  const received: EventRecord[] = [];

  beforeAll(async () => {
    await runMigrations(ADMIN_URL);
    adminPool = createPool(ADMIN_URL);
    appPool = createAppPool(APP_URL);

    const tenant = await insertTenant(adminPool, "Capture Tenant");
    tenantId = tenant.id;

    tmpDir = await mkdtemp(path.join(os.tmpdir(), "capture-test-"));
    artifacts = new LocalArtifactStore(tmpDir);

    bus = new EventBus({
      adminPool,
      appPool,
      queueConnectionString: ADMIN_URL,
      queueName: "engine.event.replay-test",
    });
    await bus.start();
    await bus.subscribe(async (_db, event) => {
      received.push(event);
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
    if (tmpDir) await rm(tmpDir, { recursive: true, force: true });
  });

  it("ingests mocked email + calendar and replays identically", async () => {
    const emails = await new MockEmailProvider().listMessages();
    const calendar = await new MockCalendarProvider().listEvents(
      "2026-01-01T00:00:00.000Z",
      "2026-02-01T00:00:00.000Z",
    );

    for (const email of emails) {
      await ingestEmail({ bus, artifacts }, tenantId, email);
    }
    for (const cal of calendar) {
      await ingestCalendarEvent({ bus, artifacts }, tenantId, cal);
    }

    await waitFor(() => received.length === 3);
    const types = received.map((e) => e.type).sort();
    expect(types).toEqual([
      "calendar.event.ingested",
      "email.received",
      "email.received",
    ]);

    const report = await replayTenant(
      { bus, artifacts, db: adminPool },
      tenantId,
    );
    expect(report.checked).toBe(3);
    expect(report.mismatches).toEqual([]);
  }, 30_000);

  it("resolves the two Jane Doe addresses to one cluster", async () => {
    const contacts = received
      .filter((e) => e.type === "email.received")
      .flatMap((e) => {
        const p = e.payload as {
          from: { name?: string; address: string };
          to: { name?: string; address: string }[];
        };
        return [p.from, ...p.to];
      });
    const clusters = clusterContacts(contacts);
    const janeCluster = clusters.find((c) =>
      c.members.some((m) => m.address === "jane@acme.com"),
    );
    expect(janeCluster?.members.map((m) => m.address)).toContain(
      "jane.doe@acme.com",
    );
  });
});
