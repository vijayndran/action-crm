import { z } from "zod";

export const Contact = z.object({
  name: z.string().optional(),
  address: z.string().email(),
});
export type Contact = z.infer<typeof Contact>;

export const EmailReceivedPayload = z.object({
  providerMessageId: z.string().min(1),
  threadId: z.string().optional(),
  from: Contact,
  to: z.array(Contact).min(1),
  subject: z.string(),
  bodyText: z.string(),
  receivedAt: z.string().datetime(),
});
export type EmailReceivedPayload = z.infer<typeof EmailReceivedPayload>;

export const CalendarEventPayload = z.object({
  providerEventId: z.string().min(1),
  summary: z.string(),
  startAt: z.string().datetime(),
  endAt: z.string().datetime(),
  attendees: z.array(Contact),
  location: z.string().optional(),
  description: z.string().optional(),
});
export type CalendarEventPayload = z.infer<typeof CalendarEventPayload>;

export const CanonicalEvent = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("email.received"),
    payload: EmailReceivedPayload,
  }),
  z.object({
    type: z.literal("calendar.event.ingested"),
    payload: CalendarEventPayload,
  }),
]);
export type CanonicalEvent = z.infer<typeof CanonicalEvent>;
