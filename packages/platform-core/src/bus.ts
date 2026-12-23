import {
  appendEvent,
  createAppPool,
  createPool,
  databaseUrl,
  getEvent,
  withTenant,
  type EventRecord,
  type Queryable,
} from "@engine/db";
import { PgBoss } from "pg-boss";

type Pool = ReturnType<typeof createAppPool>;

export const EVENT_QUEUE = "engine.event";

export interface PublishInput {
  tenantId: string;
  type: string;
  payload: unknown;
  traceId?: string;
  idempotencyKey?: string;
  source?: string;
}

export type EventHandler = (
  db: Queryable,
  event: EventRecord,
) => Promise<void>;

interface EventJobData {
  eventId: string;
  tenantId: string;
  type: string;
  traceId: string | null;
}

export interface EventBusOptions {
  /** Admin (superuser) connection string for the pg-boss schema. Defaults to DATABASE_URL. */
  queueConnectionString?: string;
  /** Queue name. Defaults to EVENT_QUEUE; tests use isolated names. */
  queueName?: string;
  adminPool?: Pool;
  appPool?: Pool;
}

/**
 * Postgres-backed event bus.
 * publish: append to the `events` log (tenant-scoped idempotency), then enqueue.
 * subscribe: pg-boss worker; handler runs inside a tenant RLS transaction.
 */
export class EventBus {
  private readonly boss: PgBoss;
  private readonly adminPool: Pool;
  private readonly appPool: Pool;
  private readonly queueName: string;
  private started = false;

  constructor(options: EventBusOptions = {}) {
    this.adminPool = options.adminPool ?? createPool();
    this.appPool = options.appPool ?? createAppPool();
    this.queueName = options.queueName ?? EVENT_QUEUE;
    this.boss = new PgBoss(
      options.queueConnectionString ?? databaseUrl(),
    );
  }

  async start(): Promise<void> {
    if (this.started) return;
    await this.boss.start();
    await this.boss.createQueue(this.queueName);
    this.started = true;
  }

  async stop(): Promise<void> {
    if (!this.started) return;
    await this.boss.stop();
    this.started = false;
  }

  async publish(input: PublishInput): Promise<EventRecord> {
    if (!this.started) throw new Error("EventBus not started");
    const event = await appendEvent(this.adminPool, {
      tenantId: input.tenantId,
      type: input.type,
      payload: input.payload,
      traceId: input.traceId,
      idempotencyKey: input.idempotencyKey,
      source: input.source,
    });
    const data: EventJobData = {
      eventId: event.id,
      tenantId: event.tenantId,
      type: event.type,
      traceId: event.traceId,
    };
    await this.boss.send(this.queueName, data);
    return event;
  }

  async subscribe(handler: EventHandler): Promise<string> {
    return this.boss.work<EventJobData>(this.queueName, async (jobs) => {
      for (const job of jobs) {
        const { eventId, tenantId } = job.data;
        await withTenant(this.appPool, tenantId, async (db) => {
          const event = await getEvent(db, tenantId, eventId);
          if (event) await handler(db, event);
        });
      }
    });
  }
}
