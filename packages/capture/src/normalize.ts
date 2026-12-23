import type {
  RawCalendarEvent,
  RawContact,
  RawEmail,
} from "@engine/connectors";
import {
  CalendarEventPayload,
  CanonicalEvent,
  EmailReceivedPayload,
  type CanonicalEvent as CanonicalEventType,
  type Contact,
} from "@engine/contracts";

function normalizeContact(c: RawContact): Contact {
  const name = c.name?.trim();
  return {
    ...(name ? { name } : {}),
    address: c.address.trim().toLowerCase(),
  };
}

function sortContacts(contacts: Contact[]): Contact[] {
  return [...contacts].sort(
    (a, b) =>
      a.address.localeCompare(b.address) ||
      (a.name ?? "").localeCompare(b.name ?? ""),
  );
}

/** Raw email -> canonical `email.received` event. Pure and deterministic. */
export function normalizeEmail(raw: RawEmail): CanonicalEventType {
  const payload = EmailReceivedPayload.parse({
    providerMessageId: raw.id,
    ...(raw.threadId ? { threadId: raw.threadId } : {}),
    from: normalizeContact(raw.from),
    to: sortContacts(raw.to.map(normalizeContact)),
    subject: raw.subject.trim(),
    bodyText: raw.bodyText,
    receivedAt: new Date(raw.receivedAt).toISOString(),
  });
  return CanonicalEvent.parse({ type: "email.received", payload });
}

/** Raw calendar event -> canonical `calendar.event.ingested` event. Pure and deterministic. */
export function normalizeCalendarEvent(
  raw: RawCalendarEvent,
): CanonicalEventType {
  const location = raw.location?.trim();
  const description = raw.description?.trim();
  const payload = CalendarEventPayload.parse({
    providerEventId: raw.id,
    summary: raw.summary.trim(),
    startAt: new Date(raw.startAt).toISOString(),
    endAt: new Date(raw.endAt).toISOString(),
    attendees: sortContacts(raw.attendees.map(normalizeContact)),
    ...(location ? { location } : {}),
    ...(description ? { description } : {}),
  });
  return CanonicalEvent.parse({
    type: "calendar.event.ingested",
    payload,
  });
}
