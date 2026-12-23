import type {
  CalendarProvider,
  EmailProvider,
  RawCalendarEvent,
  RawContact,
  RawEmail,
} from "./types.js";

/** Supplies a short-lived OAuth access token (OAuth dance lives outside the connector). */
export interface TokenProvider {
  getAccessToken(): Promise<string>;
}

type FetchFn = typeof fetch;

function parseContact(raw: string): RawContact {
  const trimmed = raw.trim();
  const match = /^(.*?)<([^>]+)>$/.exec(trimmed);
  if (match) {
    const name = (match[1] ?? "").trim().replace(/^"|"$/g, "");
    return { ...(name ? { name } : {}), address: (match[2] ?? "").trim() };
  }
  return { address: trimmed };
}

function headerValue(
  headers: { name: string; value: string }[],
  name: string,
): string | undefined {
  return headers.find((h) => h.name.toLowerCase() === name.toLowerCase())
    ?.value;
}

interface GmailPart {
  mimeType?: string;
  body?: { data?: string };
  parts?: GmailPart[];
}

function findTextBody(part: GmailPart): string | undefined {
  if (part.mimeType === "text/plain" && part.body?.data) {
    return Buffer.from(part.body.data, "base64url").toString("utf8");
  }
  for (const child of part.parts ?? []) {
    const found = findTextBody(child);
    if (found) return found;
  }
  return undefined;
}

/** Gmail API (users/me) pull connector. */
export class GmailProvider implements EmailProvider {
  constructor(
    private readonly tokens: TokenProvider,
    private readonly fetchFn: FetchFn = fetch,
  ) {}

  private async api(path: string): Promise<unknown> {
    const token = await this.tokens.getAccessToken();
    const res = await this.fetchFn(
      `https://gmail.googleapis.com/gmail/v1/users/me/${path}`,
      { headers: { Authorization: `Bearer ${token}` } },
    );
    if (!res.ok) {
      throw new Error(`Gmail API failed (${res.status}): ${path}`);
    }
    return res.json() as Promise<unknown>;
  }

  async listMessages(): Promise<RawEmail[]> {
    const list = (await this.api(
      "messages?maxResults=10",
    )) as { messages?: { id: string }[] };
    const ids = (list.messages ?? []).map((m) => m.id);
    const raws = await Promise.all(ids.map((id) => this.getMessage(id)));
    return raws;
  }

  private async getMessage(id: string): Promise<RawEmail> {
    const msg = (await this.api(
      `messages/${encodeURIComponent(id)}?format=full`,
    )) as {
      id: string;
      threadId?: string;
      snippet?: string;
      payload?: {
        headers?: { name: string; value: string }[];
        body?: { data?: string };
        parts?: GmailPart[];
        mimeType?: string;
      };
    };
    const headers = msg.payload?.headers ?? [];
    const toRaw = headerValue(headers, "To") ?? "";
    let bodyText =
      (msg.payload ? findTextBody(msg.payload) : undefined) ?? undefined;
    if (!bodyText && msg.payload?.body?.data) {
      bodyText = Buffer.from(msg.payload.body.data, "base64url").toString(
        "utf8",
      );
    }
    bodyText ??= msg.snippet ?? "";
    return {
      id: msg.id,
      ...(msg.threadId ? { threadId: msg.threadId } : {}),
      from: parseContact(headerValue(headers, "From") ?? ""),
      to: toRaw
        ? toRaw.split(",").map((s) => parseContact(s))
        : [],
      subject: headerValue(headers, "Subject") ?? "",
      bodyText,
      receivedAt: headerValue(headers, "Date") ?? new Date(0).toISOString(),
    };
  }
}

/** Google Calendar (primary) pull connector. */
export class GoogleCalendarProvider implements CalendarProvider {
  constructor(
    private readonly tokens: TokenProvider,
    private readonly fetchFn: FetchFn = fetch,
  ) {}

  async listEvents(
    timeMinIso: string,
    timeMaxIso: string,
  ): Promise<RawCalendarEvent[]> {
    const token = await this.tokens.getAccessToken();
    const params = new URLSearchParams({
      timeMin: timeMinIso,
      timeMax: timeMaxIso,
      singleEvents: "true",
      orderBy: "startTime",
    });
    const res = await this.fetchFn(
      `https://www.googleapis.com/calendar/v3/calendars/primary/events?${params.toString()}`,
      { headers: { Authorization: `Bearer ${token}` } },
    );
    if (!res.ok) {
      throw new Error(`Google Calendar API failed (${res.status})`);
    }
    const data = (await res.json()) as {
      items?: {
        id: string;
        summary?: string;
        description?: string;
        location?: string;
        start?: { dateTime?: string; date?: string };
        end?: { dateTime?: string; date?: string };
        attendees?: { email?: string; displayName?: string }[];
      }[];
    };
    return (data.items ?? []).map((item) => ({
      id: item.id,
      summary: item.summary ?? "",
      startAt: item.start?.dateTime ?? item.start?.date ?? "",
      endAt: item.end?.dateTime ?? item.end?.date ?? "",
      attendees: (item.attendees ?? [])
        .filter((a) => !!a.email)
        .map((a) => ({
          ...(a.displayName ? { name: a.displayName } : {}),
          address: a.email as string,
        })),
      ...(item.location ? { location: item.location } : {}),
      ...(item.description ? { description: item.description } : {}),
    }));
  }
}
