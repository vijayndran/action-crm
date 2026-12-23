import type {
  CalendarProvider,
  EmailProvider,
  RawCalendarEvent,
  RawEmail,
} from "./types.js";

export const MOCK_EMAILS: RawEmail[] = [
  {
    id: "msg-1",
    threadId: "thr-1",
    from: { name: "Jane Doe", address: "jane@acme.com" },
    to: [{ name: "Sam Seller", address: "sam@vendor.io" }],
    subject: "Intro + demo request",
    bodyText: "Hi Sam, we'd like a demo next week.",
    receivedAt: "2026-01-05T09:00:00.000Z",
  },
  {
    id: "msg-2",
    threadId: "thr-1",
    from: { name: "Doe, Jane", address: "jane.doe@acme.com" },
    to: [{ name: "Sam Seller", address: "sam@vendor.io" }],
    subject: "Re: Intro + demo request",
    bodyText: "Adding details: pricing for 25 seats, please.",
    receivedAt: "2026-01-05T10:30:00.000Z",
  },
];

export const MOCK_CALENDAR_EVENTS: RawCalendarEvent[] = [
  {
    id: "cal-1",
    summary: "Product demo",
    startAt: "2026-01-12T15:00:00.000Z",
    endAt: "2026-01-12T16:00:00.000Z",
    attendees: [
      { name: "Jane Doe", address: "jane@acme.com" },
      { name: "Sam Seller", address: "sam@vendor.io" },
    ],
    location: "Zoom",
  },
];

/** Deterministic in-memory providers for dev/tests. */
export class MockEmailProvider implements EmailProvider {
  constructor(private readonly messages: RawEmail[] = MOCK_EMAILS) {}

  async listMessages(): Promise<RawEmail[]> {
    return this.messages.map((m) => ({ ...m }));
  }
}

export class MockCalendarProvider implements CalendarProvider {
  constructor(private readonly events: RawCalendarEvent[] = MOCK_CALENDAR_EVENTS) {}

  async listEvents(
    _timeMinIso: string,
    _timeMaxIso: string,
  ): Promise<RawCalendarEvent[]> {
    return this.events.map((e) => ({ ...e }));
  }
}
