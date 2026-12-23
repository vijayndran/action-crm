import type {
  ArtifactStore,
  RawCalendarEvent,
  RawEmail,
} from "@engine/connectors";
import {
  listEvents,
  type EventRecord,
  type Queryable,
} from "@engine/db";
import type { EventBus } from "@engine/platform-core";
import { normalizeCalendarEvent, normalizeEmail } from "./normalize.js";

/** JSON stringify with recursively sorted keys (for payload comparison). */
export function stableStringify(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value) ?? "null";
  }
  if (Array.isArray(value)) {
    return `[${value.map(stableStringify).join(",")}]`;
  }
  const entries = Object.entries(value as Record<string, unknown>).sort(
    ([a], [b]) => a.localeCompare(b),
  );
  return `{${entries
    .map(([k, v]) => `${JSON.stringify(k)}:${stableStringify(v)}`)
    .join(",")}}`;
}

export interface CaptureDeps {
  bus: EventBus;
  artifacts: ArtifactStore;
}

function emailArtifactKey(tenantId: string, id: string): string {
  return `tenants/${tenantId}/emails/${id}.json`;
}

function calendarArtifactKey(tenantId: string, id: string): string {
  return `tenants/${tenantId}/calendar/${id}.json`;
}

/** Store raw artifact, normalize, publish canonical event (idempotent by provider id). */
export async function ingestEmail(
  deps: CaptureDeps,
  tenantId: string,
  raw: RawEmail,
): Promise<EventRecord> {
  await deps.artifacts.put(
    emailArtifactKey(tenantId, raw.id),
    JSON.stringify(raw),
  );
  const canonical = normalizeEmail(raw);
  if (canonical.type !== "email.received") {
    throw new Error("unexpected canonical type");
  }
  return deps.bus.publish({
    tenantId,
    type: canonical.type,
    payload: canonical.payload,
    idempotencyKey: `email:${canonical.payload.providerMessageId}`,
  });
}

export async function ingestCalendarEvent(
  deps: CaptureDeps,
  tenantId: string,
  raw: RawCalendarEvent,
): Promise<EventRecord> {
  await deps.artifacts.put(
    calendarArtifactKey(tenantId, raw.id),
    JSON.stringify(raw),
  );
  const canonical = normalizeCalendarEvent(raw);
  if (canonical.type !== "calendar.event.ingested") {
    throw new Error("unexpected canonical type");
  }
  return deps.bus.publish({
    tenantId,
    type: canonical.type,
    payload: canonical.payload,
    idempotencyKey: `calendar:${canonical.payload.providerEventId}`,
  });
}

export interface ReplayReport {
  checked: number;
  mismatches: string[];
}

/**
 * Replay: re-normalize every stored raw artifact and compare against the
 * logged canonical payload. Deterministic normalizer => zero mismatches.
 */
export async function replayTenant(
  deps: CaptureDeps & { db: Queryable },
  tenantId: string,
): Promise<ReplayReport> {
  const events = await listEvents(deps.db, tenantId, 1000);
  const mismatches: string[] = [];
  let checked = 0;

  for (const event of events) {
    const payload = event.payload as Record<string, unknown> | null;
    if (!payload) continue;

    if (
      event.type === "email.received" &&
      typeof payload.providerMessageId === "string"
    ) {
      checked++;
      const raw = JSON.parse(
        await deps.artifacts.get(
          emailArtifactKey(tenantId, payload.providerMessageId),
        ),
      ) as RawEmail;
      const canonical = normalizeEmail(raw);
      if (canonical.type !== "email.received") {
        mismatches.push(event.id);
        continue;
      }
      if (stableStringify(canonical.payload) !== stableStringify(payload)) {
        mismatches.push(event.id);
      }
    } else if (
      event.type === "calendar.event.ingested" &&
      typeof payload.providerEventId === "string"
    ) {
      checked++;
      const raw = JSON.parse(
        await deps.artifacts.get(
          calendarArtifactKey(tenantId, payload.providerEventId),
        ),
      ) as RawCalendarEvent;
      const canonical = normalizeCalendarEvent(raw);
      if (canonical.type !== "calendar.event.ingested") {
        mismatches.push(event.id);
        continue;
      }
      if (stableStringify(canonical.payload) !== stableStringify(payload)) {
        mismatches.push(event.id);
      }
    }
  }

  return { checked, mismatches };
}
