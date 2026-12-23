import { describe, expect, it } from "vitest";
import { normalizeCalendarEvent, normalizeEmail } from "./normalize.js";

describe("normalizeEmail", () => {
  it("is deterministic and canonicalizes contacts/dates", () => {
    const raw = {
      id: "m1",
      from: { name: " Jane Doe ", address: "Jane@Acme.com" },
      to: [
        { name: "Zed", address: "Zed@Vendor.io" },
        { name: "Amy", address: "amy@vendor.io" },
      ],
      subject: "  Hello  ",
      bodyText: "body",
      receivedAt: "2026-01-05T09:00:00Z",
    };
    const a = normalizeEmail(raw);
    const b = normalizeEmail({ ...raw, to: [...raw.to].reverse() });
    expect(a).toEqual(b);
    if (a.type !== "email.received") throw new Error("expected email.received");
    expect(a.payload.from.address).toBe("jane@acme.com");
    expect(a.payload.from.name).toBe("Jane Doe");
    expect(a.payload.to.map((c) => c.address)).toEqual([
      "amy@vendor.io",
      "zed@vendor.io",
    ]);
    expect(a.payload.subject).toBe("Hello");
    expect(a.payload.receivedAt).toBe("2026-01-05T09:00:00.000Z");
  });

  it("rejects invalid contact addresses", () => {
    expect(() =>
      normalizeEmail({
        id: "m2",
        from: { address: "not-an-email" },
        to: [{ address: "ok@vendor.io" }],
        subject: "x",
        bodyText: "y",
        receivedAt: "2026-01-05T09:00:00.000Z",
      }),
    ).toThrow();
  });
});

describe("normalizeCalendarEvent", () => {
  it("is deterministic and sorts attendees", () => {
    const raw = {
      id: "c1",
      summary: " Demo ",
      startAt: "2026-01-12T15:00:00Z",
      endAt: "2026-01-12T16:00:00Z",
      attendees: [
        { address: "B@Vendor.io" },
        { address: "a@acme.com" },
      ],
      location: " Zoom ",
    };
    const a = normalizeCalendarEvent(raw);
    const b = normalizeCalendarEvent({ ...raw, attendees: [...raw.attendees].reverse() });
    expect(a).toEqual(b);
    if (a.type !== "calendar.event.ingested") {
      throw new Error("expected calendar.event.ingested");
    }
    expect(a.payload.summary).toBe("Demo");
    expect(a.payload.location).toBe("Zoom");
    expect(a.payload.attendees.map((c) => c.address)).toEqual([
      "a@acme.com",
      "b@vendor.io",
    ]);
  });
});
