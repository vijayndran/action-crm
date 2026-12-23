import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  executeAction,
  generateDraft,
} from "../../packages/action-runtime/src/index.js";
import { ingestEmail } from "../../packages/capture/src/index.js";
import {
  LocalArtifactStore,
  MockEmailProvider,
} from "../../packages/connectors/src/index.js";
import {
  createAction,
  createAppPool,
  createPool,
  insertTenant,
  listEntities,
  runMigrations,
  withTenant,
  type EventRecord,
} from "../../packages/db/src/index.js";
import {
  classifyText,
  extract,
  rankActions,
} from "../../packages/intelligence/src/index.js";
import {
  attributeOutcome,
  recordOutcome,
} from "../../packages/learning/src/index.js";
import { EventBus, LlmGateway } from "../../packages/platform-core/src/index.js";
import { projectEvent } from "../../packages/record-graph/src/index.js";
import { seedPackFields } from "../../packages/vertical-packs/src/index.js";
import type { Actor } from "../../packages/policy/src/index.js";

const ADMIN_URL = process.env.DATABASE_URL ?? "";
const APP_URL = process.env.APP_DATABASE_URL ?? "";
const shouldRun = ADMIN_URL.length > 0 && APP_URL.length > 0;

const seller: Actor = { userId: "seller-1", roles: ["seller"] };

async function waitFor(
  pred: () => boolean,
  timeoutMs = 20000,
): Promise<void> {
  const start = Date.now();
  while (!pred()) {
    if (Date.now() - start > timeoutMs) throw new Error("waitFor timed out");
    await new Promise((r) => setTimeout(r, 100));
  }
}

// H3: email -> record -> intelligence -> approved action -> outcome -> attribution.
describe.skipIf(!shouldRun)("full loop E2E (integration)", () => {
  let bus: EventBus;
  let gateway: LlmGateway;
  let adminPool: Pool;
  let appPool: Pool;
  let artifacts: LocalArtifactStore;
  let tenantId = "";
  let tmpDir = "";
  const projected: EventRecord[] = [];
  let emailCalls = 0;

  beforeAll(async () => {
    await runMigrations(ADMIN_URL);
    adminPool = createPool(ADMIN_URL);
    appPool = createAppPool(APP_URL);
    gateway = new LlmGateway({ appPool });

    const tenant = await insertTenant(adminPool, "E2E Tenant");
    tenantId = tenant.id;

    tmpDir = await mkdtemp(path.join(os.tmpdir(), "e2e-test-"));
    artifacts = new LocalArtifactStore(tmpDir);

    bus = new EventBus({
      adminPool,
      appPool,
      queueConnectionString: ADMIN_URL,
      queueName: "engine.event.e2e-test",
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
    if (tmpDir) await rm(tmpDir, { recursive: true, force: true });
  });

  it("closes the loop end to end", async () => {
    // Pack fields seeded for the tenant.
    const seeded = await withTenant(appPool, tenantId, (db) =>
      seedPackFields(db, tenantId),
    );
    expect(seeded).toBeGreaterThan(0);

    // 1) Ingest email -> projected into the living record.
    const emails = await new MockEmailProvider().listMessages();
    const first = emails[0] as (typeof emails)[number];
    await ingestEmail({ bus, artifacts }, tenantId, first);
    await waitFor(() => projected.length === 1);

    const activities = await withTenant(appPool, tenantId, (db) =>
      listEntities(db, tenantId, "activity"),
    );
    expect(activities).toHaveLength(1);

    // 2) Intelligence over the buyer message.
    const facts = await extract(gateway, {
      tenantId,
      text: `${first.bodyText} Jane will send pricing by Friday. Contact jane@acme.com.`,
    });
    expect(facts.commitments.length).toBeGreaterThanOrEqual(1);
    expect(facts.emails).toContain("jane@acme.com");

    const classification = classifyText("Can we see a demo? What is the pricing?");
    expect(classification.intent.label).toBe("demo_request");

    const ranked = rankActions({
      stage: "evaluation",
      amountUsd: 24000,
      daysSinceReply: 4,
      competitorMentioned: false,
      hasChampion: false,
      quoteSent: false,
    });
    expect(ranked[0]?.type).toBeTruthy();

    // 3) Draft + approved-action execution (idempotent).
    const draft = await generateDraft(gateway, {
      tenantId,
      context: {
        recipientName: "Jane Doe",
        company: "Acme Corp",
        goal: "confirm the demo",
      },
    });
    expect(draft.bodyText).toContain("Jane");

    const action = await withTenant(appPool, tenantId, (db) =>
      createAction(db, {
        tenantId,
        type: "send_email",
        payload: {
          to: "jane@acme.com",
          subject: draft.subject,
          bodyText: draft.bodyText,
        },
      }),
    );
    const deps = {
      email: {
        async send() {
          emailCalls++;
          return { messageId: `msg-${emailCalls}` };
        },
      },
    };
    const executed = await withTenant(appPool, tenantId, (db) =>
      executeAction(db, seller, tenantId, action.id, deps),
    );
    expect(executed.alreadyExecuted).toBe(false);
    const replayed = await withTenant(appPool, tenantId, (db) =>
      executeAction(db, seller, tenantId, action.id, deps),
    );
    expect(replayed.alreadyExecuted).toBe(true);
    expect(emailCalls).toBe(1);

    // 4) Outcome + attribution closes the learning loop.
    const outcome = await withTenant(appPool, tenantId, (db) =>
      recordOutcome(db, tenantId, { actionId: action.id, result: "replied" }),
    );
    const attribution = await withTenant(appPool, tenantId, (db) =>
      attributeOutcome(db, tenantId, outcome.id),
    );
    expect(attribution?.result).toBe("replied");
    expect((attribution?.credit ?? 0)).toBeGreaterThan(0);

    // 5) The gateway logged the extraction call (model/prompt/cost/latency).
    const calls = await adminPool.query<{ n: string }>(
      "SELECT count(*)::text AS n FROM model_calls WHERE tenant_id = $1 AND function = 'extract'",
      [tenantId],
    );
    expect(Number(calls.rows[0]?.n)).toBeGreaterThanOrEqual(1);
  }, 60_000);
});
