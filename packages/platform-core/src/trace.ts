import { randomUUID } from "node:crypto";
import {
  createAppPool,
  recordModelCall,
  withTenant,
  type RecordModelCallInput,
} from "@engine/db";

type Pool = ReturnType<typeof createAppPool>;

export function createTraceId(): string {
  return randomUUID();
}

/** Record one model invocation (function, model, prompt version, cost, latency) under tenant RLS. */
export async function logModelCall(
  pool: Pool,
  input: RecordModelCallInput & { tenantId: string },
) {
  return withTenant(pool, input.tenantId, (db) => recordModelCall(db, input));
}
