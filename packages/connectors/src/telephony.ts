import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";

export interface PlaceCallInput {
  toNumber: string;
  fromNumber?: string;
  entityId?: string;
  metadata?: Record<string, string>;
}

export interface PlacedCall {
  providerRef: string;
}

export type CallEventType =
  | "call.ringing"
  | "call.ongoing"
  | "call.completed"
  | "call.missed"
  | "call.failed";

export interface CallWebhookEvent {
  eventId: string;
  type: CallEventType;
  providerRef: string;
  durationSec?: number;
  recordingUrl?: string;
  transcript?: string;
}

export interface TelephonyProvider {
  placeCall(input: PlaceCallInput): Promise<PlacedCall>;
  parseWebhook(
    rawBody: string,
    signature?: string,
    url?: string,
  ): CallWebhookEvent;
}

/** Deterministic in-memory telephony stand-in for dev/tests. */
export class MockTelephonyProvider implements TelephonyProvider {
  async placeCall(_input: PlaceCallInput): Promise<PlacedCall> {
    void _input;
    return { providerRef: `mock_call_${randomUUID()}` };
  }

  parseWebhook(rawBody: string): CallWebhookEvent {
    const payload = JSON.parse(rawBody) as {
      eventId?: string;
      type?: string;
      providerRef?: string;
      durationSec?: number;
      recordingUrl?: string;
      transcript?: string;
    };
    if (!payload.providerRef || !payload.type) {
      throw new Error("invalid telephony webhook payload");
    }
    const valid: CallEventType[] = [
      "call.ringing",
      "call.ongoing",
      "call.completed",
      "call.missed",
      "call.failed",
    ];
    if (!valid.includes(payload.type as CallEventType)) {
      throw new Error(`unsupported telephony event: ${payload.type}`);
    }
    return {
      eventId: payload.eventId ?? payload.providerRef,
      type: payload.type as CallEventType,
      providerRef: payload.providerRef,
      durationSec: payload.durationSec,
      recordingUrl: payload.recordingUrl,
      transcript: payload.transcript,
    };
  }
}

export interface TwilioOptions {
  accountSid?: string;
  authToken?: string;
  fromNumber?: string;
  webhookUrl?: string;
  timeoutMs?: number;
  fetchFn?: typeof fetch;
}

const TWILIO_STATUS_MAP: Record<string, CallEventType> = {
  queued: "call.ringing",
  ringing: "call.ringing",
  "in-progress": "call.ongoing",
  completed: "call.completed",
  busy: "call.missed",
  "no-answer": "call.missed",
  canceled: "call.missed",
  failed: "call.failed",
};

/** Twilio Calls adapter (REST via fetch; X-Twilio-Signature HMAC-SHA1 verify). */
export class TwilioTelephonyProvider implements TelephonyProvider {
  private readonly accountSid: string;
  private readonly authToken: string;
  private readonly fromNumber: string;
  private readonly webhookUrl: string;
  private readonly timeoutMs: number;
  private readonly fetchFn: typeof fetch;

  constructor(options: TwilioOptions = {}) {
    this.accountSid = options.accountSid ?? process.env.TWILIO_ACCOUNT_SID ?? "";
    this.authToken = options.authToken ?? process.env.TWILIO_AUTH_TOKEN ?? "";
    this.fromNumber =
      options.fromNumber ?? process.env.TWILIO_FROM_NUMBER ?? "";
    this.webhookUrl =
      options.webhookUrl ??
      process.env.TWILIO_WEBHOOK_URL ??
      "http://localhost:3000/api/v1/webhooks/telephony/twilio";
    this.timeoutMs = options.timeoutMs ?? 30_000;
    this.fetchFn = options.fetchFn ?? fetch;
  }

  async placeCall(input: PlaceCallInput): Promise<PlacedCall> {
    if (!this.accountSid || !this.authToken) {
      throw new Error("TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN are not set");
    }
    const from = input.fromNumber ?? this.fromNumber;
    if (!from) throw new Error("fromNumber is required (TWILIO_FROM_NUMBER)");
    const params = new URLSearchParams({
      To: input.toNumber,
      From: from,
      Url: this.webhookUrl,
      StatusCallback: this.webhookUrl,
      StatusCallbackMethod: "POST",
    });
    if (input.entityId) params.set("MachineDetection", "Enable");
    const basic = Buffer.from(
      `${this.accountSid}:${this.authToken}`,
    ).toString("base64");
    const res = await this.fetchFn(
      `https://api.twilio.com/2010-04-01/Accounts/${this.accountSid}/Calls.json`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${basic}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: params.toString(),
        signal: AbortSignal.timeout(this.timeoutMs),
      },
    );
    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      const message = (data.message as string | undefined) ?? "unknown";
      throw new Error(`Twilio call failed (${res.status}): ${message}`);
    }
    return { providerRef: String(data.sid ?? "") };
  }

  parseWebhook(
    rawBody: string,
    signature?: string,
    url?: string,
  ): CallWebhookEvent {
    if (!this.authToken) throw new Error("TWILIO_AUTH_TOKEN is not set");
    if (!signature) throw new Error("missing X-Twilio-Signature header");
    const webhookUrl = url ?? this.webhookUrl;
    const params = new URLSearchParams(rawBody);
    const entries = [...params.entries()].sort(([a], [b]) =>
      a.localeCompare(b),
    );
    const data = entries.reduce((s, [k, v]) => s + k + v, webhookUrl);
    const expected = createHmac("sha1", this.authToken)
      .update(data)
      .digest("base64");
    const a = Buffer.from(expected);
    const b = Buffer.from(signature);
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      throw new Error("invalid Twilio signature");
    }
    const status = params.get("CallStatus") ?? "";
    const type = TWILIO_STATUS_MAP[status];
    if (!type) throw new Error(`unsupported Twilio CallStatus: ${status}`);
    const duration = params.get("CallDuration") ?? params.get("Duration");
    return {
      eventId: params.get("CallSid") ?? "",
      type,
      providerRef: params.get("CallSid") ?? "",
      durationSec: duration ? Number(duration) : undefined,
      recordingUrl: params.get("RecordingUrl") ?? undefined,
      transcript: params.get("Transcript") ?? undefined,
    };
  }
}
