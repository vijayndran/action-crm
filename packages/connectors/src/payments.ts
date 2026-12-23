import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";

export interface CheckoutIntentInput {
  amountUsd: number;
  currency?: string;
  idempotencyKey?: string;
  metadata?: Record<string, string>;
}

export interface CheckoutIntent {
  gatewayRef: string;
  clientSecret?: string;
  redirectUrl?: string;
}

export interface GatewayRefund {
  refundRef: string;
  status: "succeeded";
}

export interface WebhookEvent {
  eventId: string;
  type: "payment.succeeded" | "payment.failed" | "refund.succeeded";
  gatewayRef: string;
  amountUsd?: number;
}

export interface PaymentGateway {
  createCheckoutIntent(input: CheckoutIntentInput): Promise<CheckoutIntent>;
  refund(gatewayRef: string, amountUsd: number): Promise<GatewayRefund>;
  parseWebhook(rawBody: string, signature?: string): WebhookEvent;
}

/** Deterministic in-memory gateway for dev/tests (globally unique refs). */
export class MockPaymentGateway implements PaymentGateway {
  private readonly intents = new Map<string, number>();

  async createCheckoutIntent(
    input: CheckoutIntentInput,
  ): Promise<CheckoutIntent> {
    const gatewayRef = `mock_pi_${randomUUID()}`;
    this.intents.set(gatewayRef, input.amountUsd);
    return { gatewayRef, clientSecret: `${gatewayRef}_secret` };
  }

  async refund(gatewayRef: string, _amountUsd: number): Promise<GatewayRefund> {
    void gatewayRef;
    return { refundRef: `mock_re_${randomUUID()}`, status: "succeeded" };
  }

  parseWebhook(rawBody: string): WebhookEvent {
    const payload = JSON.parse(rawBody) as {
      eventId?: string;
      type?: string;
      gatewayRef?: string;
      amountUsd?: number;
    };
    if (!payload.gatewayRef || !payload.type) {
      throw new Error("invalid webhook payload");
    }
    const type = payload.type as WebhookEvent["type"];
    if (
      type !== "payment.succeeded" &&
      type !== "payment.failed" &&
      type !== "refund.succeeded"
    ) {
      throw new Error(`unsupported webhook type: ${payload.type}`);
    }
    return {
      eventId: payload.eventId ?? payload.gatewayRef,
      type,
      gatewayRef: payload.gatewayRef,
      amountUsd: payload.amountUsd,
    };
  }
}

export interface StripeGatewayOptions {
  apiKey?: string;
  webhookSecret?: string;
  timeoutMs?: number;
}

type FetchFn = typeof fetch;

/** Stripe PaymentIntents adapter (REST via fetch; HMAC webhook verification). */
export class StripePaymentGateway implements PaymentGateway {
  private readonly apiKey: string;
  private readonly webhookSecret: string;
  private readonly timeoutMs: number;
  private readonly fetchFn: FetchFn;

  constructor(
    options: StripeGatewayOptions & { fetchFn?: FetchFn } = {},
  ) {
    this.apiKey = options.apiKey ?? process.env.STRIPE_SECRET_KEY ?? "";
    this.webhookSecret =
      options.webhookSecret ?? process.env.STRIPE_WEBHOOK_SECRET ?? "";
    this.timeoutMs = options.timeoutMs ?? 30_000;
    this.fetchFn = options.fetchFn ?? fetch;
  }

  private async post(
    path: string,
    params: Record<string, string>,
    idempotencyKey?: string,
  ): Promise<Record<string, unknown>> {
    if (!this.apiKey) throw new Error("STRIPE_SECRET_KEY is not set");
    const headers: Record<string, string> = {
      Authorization: `Bearer ${this.apiKey}`,
      "Content-Type": "application/x-www-form-urlencoded",
    };
    if (idempotencyKey) headers["Idempotency-Key"] = idempotencyKey;
    const res = await this.fetchFn(`https://api.stripe.com/v1${path}`, {
      method: "POST",
      headers,
      body: new URLSearchParams(params).toString(),
      signal: AbortSignal.timeout(this.timeoutMs),
    });
    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      const message = (data.error as { message?: string } | undefined)?.message;
      throw new Error(`Stripe request failed (${res.status}): ${message ?? "unknown"}`);
    }
    return data;
  }

  async createCheckoutIntent(
    input: CheckoutIntentInput,
  ): Promise<CheckoutIntent> {
    const data = await this.post(
      "/payment_intents",
      {
        amount: String(Math.round(input.amountUsd * 100)),
        currency: (input.currency ?? "usd").toLowerCase(),
        "automatic_payment_methods[enabled]": "true",
      },
      input.idempotencyKey,
    );
    return {
      gatewayRef: String(data.id ?? ""),
      clientSecret:
        typeof data.client_secret === "string" ? data.client_secret : undefined,
    };
  }

  async refund(gatewayRef: string, amountUsd: number): Promise<GatewayRefund> {
    const data = await this.post("/refunds", {
      payment_intent: gatewayRef,
      amount: String(Math.round(amountUsd * 100)),
    });
    return { refundRef: String(data.id ?? ""), status: "succeeded" };
  }

  parseWebhook(rawBody: string, signature?: string): WebhookEvent {
    if (!this.webhookSecret) throw new Error("STRIPE_WEBHOOK_SECRET is not set");
    if (!signature) throw new Error("missing stripe-signature header");
    const parts = Object.fromEntries(
      signature.split(",").map((p) => {
        const idx = p.indexOf("=");
        return [p.slice(0, idx), p.slice(idx + 1)];
      }),
    );
    const t = parts.t ?? "";
    const v1 = parts.v1 ?? "";
    const expected = createHmac("sha256", this.webhookSecret)
      .update(`${t}.${rawBody}`)
      .digest("hex");
    const a = Buffer.from(expected, "hex");
    const b = Buffer.from(v1, "hex");
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      throw new Error("invalid webhook signature");
    }
    const event = JSON.parse(rawBody) as {
      id?: string;
      type?: string;
      data?: { object?: Record<string, unknown> };
    };
    const obj = event.data?.object ?? {};
    if (event.type === "payment_intent.succeeded") {
      return {
        eventId: String(event.id ?? ""),
        type: "payment.succeeded",
        gatewayRef: String(obj.id ?? ""),
        amountUsd:
          typeof obj.amount_received === "number"
            ? obj.amount_received / 100
            : undefined,
      };
    }
    if (event.type === "payment_intent.payment_failed") {
      return {
        eventId: String(event.id ?? ""),
        type: "payment.failed",
        gatewayRef: String(obj.id ?? ""),
      };
    }
    if (event.type === "charge.refunded") {
      return {
        eventId: String(event.id ?? ""),
        type: "refund.succeeded",
        gatewayRef: String(obj.payment_intent ?? ""),
      };
    }
    throw new Error(`unsupported Stripe event: ${event.type ?? "unknown"}`);
  }
}
