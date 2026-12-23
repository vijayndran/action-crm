import {
  createEntity,
  findEntityIdByFieldValue,
  getCurrentField,
  setField,
  type EventRecord,
  type Queryable,
} from "@engine/db";
import {
  CanonicalEvent,
  type CalendarEventPayload,
  type Contact,
  type EmailReceivedPayload,
} from "@engine/contracts";
import { normalizeAddress } from "@engine/capture";

const PROVENANCE_MODEL = "capture/normalizer";
const PROVENANCE_PROMPT_VERSION = "v1";
const LITERAL_CONFIDENCE = 1;

interface Provenance {
  sourceId: string;
  confidence: number;
  model: string;
  promptVersion: string;
  observedAt: Date;
}

function provenanceFor(event: EventRecord): Provenance {
  return {
    sourceId: `event:${event.id}`,
    confidence: LITERAL_CONFIDENCE,
    model: PROVENANCE_MODEL,
    promptVersion: PROVENANCE_PROMPT_VERSION,
    observedAt: new Date(event.occurredAt),
  };
}

type FieldInput = Parameters<typeof setField>[1];

function fieldInput(
  tenantId: string,
  entityId: string,
  field: string,
  value: unknown,
  p: Provenance,
): FieldInput {
  return {
    tenantId,
    entityId,
    field,
    value,
    sourceId: p.sourceId,
    confidence: p.confidence,
    model: p.model,
    promptVersion: p.promptVersion,
    observedAt: p.observedAt,
  };
}

async function ensurePerson(
  db: Queryable,
  tenantId: string,
  contact: Contact,
  p: Provenance,
): Promise<string> {
  const address = normalizeAddress(contact.address);
  const existing = await findEntityIdByFieldValue(
    db,
    tenantId,
    "person",
    "email",
    address,
  );
  if (existing) {
    if (contact.name) {
      const current = await getCurrentField(db, tenantId, existing, "name");
      if (current?.value !== contact.name) {
        await setField(db, fieldInput(tenantId, existing, "name", contact.name, p));
      }
    }
    return existing;
  }

  const person = await createEntity(db, {
    tenantId,
    entityType: "person",
    name: contact.name ?? address,
  });
  await setField(db, fieldInput(tenantId, person.id, "email", address, p));
  if (contact.name) {
    await setField(db, fieldInput(tenantId, person.id, "name", contact.name, p));
  }
  return person.id;
}

async function projectEmail(
  db: Queryable,
  tenantId: string,
  payload: EmailReceivedPayload,
  p: Provenance,
): Promise<ProjectionResult> {
  const personIds = new Set<string>();
  personIds.add(await ensurePerson(db, tenantId, payload.from, p));
  for (const c of payload.to) {
    personIds.add(await ensurePerson(db, tenantId, c, p));
  }

  const existing = await findEntityIdByFieldValue(
    db,
    tenantId,
    "activity",
    "providerMessageId",
    payload.providerMessageId,
  );
  if (existing) {
    return { activityId: existing, personIds: [...personIds], createdActivity: false };
  }

  const activity = await createEntity(db, {
    tenantId,
    entityType: "activity",
    name: payload.subject,
  });
  await setField(db, fieldInput(tenantId, activity.id, "providerMessageId", payload.providerMessageId, p));
  await setField(db, fieldInput(tenantId, activity.id, "subject", payload.subject, p));
  await setField(db, fieldInput(tenantId, activity.id, "bodyText", payload.bodyText, p));
  await setField(db, fieldInput(tenantId, activity.id, "receivedAt", payload.receivedAt, p));
  if (payload.threadId) {
    await setField(db, fieldInput(tenantId, activity.id, "threadId", payload.threadId, p));
  }
  return { activityId: activity.id, personIds: [...personIds], createdActivity: true };
}

async function projectCalendar(
  db: Queryable,
  tenantId: string,
  payload: CalendarEventPayload,
  p: Provenance,
): Promise<ProjectionResult> {
  const personIds = new Set<string>();
  for (const c of payload.attendees) {
    personIds.add(await ensurePerson(db, tenantId, c, p));
  }

  const existing = await findEntityIdByFieldValue(
    db,
    tenantId,
    "activity",
    "providerEventId",
    payload.providerEventId,
  );
  if (existing) {
    return { activityId: existing, personIds: [...personIds], createdActivity: false };
  }

  const activity = await createEntity(db, {
    tenantId,
    entityType: "activity",
    name: payload.summary,
  });
  await setField(db, fieldInput(tenantId, activity.id, "providerEventId", payload.providerEventId, p));
  await setField(db, fieldInput(tenantId, activity.id, "summary", payload.summary, p));
  await setField(db, fieldInput(tenantId, activity.id, "startAt", payload.startAt, p));
  await setField(db, fieldInput(tenantId, activity.id, "endAt", payload.endAt, p));
  if (payload.location) {
    await setField(db, fieldInput(tenantId, activity.id, "location", payload.location, p));
  }
  return { activityId: activity.id, personIds: [...personIds], createdActivity: true };
}

export interface ProjectionResult {
  activityId: string | null;
  personIds: string[];
  createdActivity: boolean;
  skipped?: boolean;
}

/**
 * Project one canonical event into the living record (persons + activity),
 * writing every field with provenance. Idempotent per provider id.
 * Caller supplies a tenant-scoped db (see withTenant).
 */
export async function projectEvent(
  db: Queryable,
  tenantId: string,
  event: EventRecord,
): Promise<ProjectionResult> {
  const parsed = CanonicalEvent.safeParse({
    type: event.type,
    payload: event.payload,
  });
  if (!parsed.success) {
    return { activityId: null, personIds: [], createdActivity: false, skipped: true };
  }
  const p = provenanceFor(event);
  switch (parsed.data.type) {
    case "email.received":
      return projectEmail(db, tenantId, parsed.data.payload, p);
    case "calendar.event.ingested":
      return projectCalendar(db, tenantId, parsed.data.payload, p);
  }
}
