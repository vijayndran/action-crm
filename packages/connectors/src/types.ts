export interface RawContact {
  name?: string;
  address: string;
}

export interface RawEmail {
  id: string;
  threadId?: string;
  from: RawContact;
  to: RawContact[];
  subject: string;
  bodyText: string;
  /** Any parseable date string; normalized to ISO by the normalizer. */
  receivedAt: string;
}

export interface RawCalendarEvent {
  id: string;
  summary: string;
  startAt: string;
  endAt: string;
  attendees: RawContact[];
  location?: string;
  description?: string;
}

/** Pull-based email source. Webhook/push ingest reuses the same raw shapes. */
export interface EmailProvider {
  listMessages(): Promise<RawEmail[]>;
}

export interface CalendarProvider {
  listEvents(
    timeMinIso: string,
    timeMaxIso: string,
  ): Promise<RawCalendarEvent[]>;
}
