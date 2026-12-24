import { MockCpqProvider, type CpqProvider, type Quote, type QuoteRequest } from "@engine/connectors";
import { getCpqConfig, type createAppPool } from "@engine/db";

type Pool = ReturnType<typeof createAppPool>;

/**
 * CPQ provider that delegates to the tenant's external CPQ endpoint when one
 * is configured (cpq_configs), and falls back to the deterministic mock
 * otherwise. Tenant is resolved from the deal being quoted.
 */
export class RoutingCpqProvider implements CpqProvider {
  private readonly fallback = new MockCpqProvider();
  private readonly quoteTenants = new Map<string, string>();

  constructor(private readonly adminPool: Pool) {}

  private async configForTenant(tenantId: string): Promise<{ endpointUrl: string; apiKey: string | null } | null> {
    const config = await getCpqConfig(this.adminPool, tenantId);
    if (!config?.endpointUrl) return null;
    const keyRes = await this.adminPool.query<{ api_key: string | null }>(
      "SELECT api_key FROM cpq_configs WHERE tenant_id = $1",
      [tenantId],
    );
    return { endpointUrl: config.endpointUrl.replace(/\/+$/, ""), apiKey: keyRes.rows[0]?.api_key ?? null };
  }

  private async configForDeal(dealId: string): Promise<{ endpointUrl: string; apiKey: string | null } | null> {
    if (!dealId) return null;
    const cached = this.quoteTenants.get(dealId);
    if (cached) return this.configForTenant(cached);
    const res = await this.adminPool.query<{ tenant_id: string }>(
      "SELECT tenant_id FROM entities WHERE id = $1",
      [dealId],
    );
    const tenantId = res.rows[0]?.tenant_id;
    if (!tenantId) return null;
    return this.configForTenant(tenantId);
  }

  private headers(apiKey: string | null): Record<string, string> {
    return {
      "content-type": "application/json",
      ...(apiKey ? { authorization: `Bearer ${apiKey}` } : {}),
    };
  }

  private mapQuote(raw: Record<string, unknown>, req: QuoteRequest): Quote {
    const lines = (Array.isArray(raw.lines) ? raw.lines : req.lines) as Quote["lines"];
    const subtotalUsd =
      typeof raw.subtotalUsd === "number"
        ? raw.subtotalUsd
        : Math.round(lines.reduce((s, l) => s + l.qty * l.unitPriceUsd, 0) * 100) / 100;
    const discountPct = typeof raw.discountPct === "number" ? raw.discountPct : (req.discountPct ?? 0);
    const totalUsd =
      typeof raw.totalUsd === "number"
        ? raw.totalUsd
        : Math.round(subtotalUsd * (1 - discountPct / 100) * 100) / 100;
    const status = raw.status === "approved" || raw.status === "cancelled" ? raw.status : "draft";
    return {
      id: String(raw.id ?? raw.quoteId ?? "external-quote"),
      dealId: String(raw.dealId ?? req.dealId),
      lines,
      subtotalUsd,
      discountPct,
      totalUsd,
      status,
    };
  }

  async createQuote(req: QuoteRequest): Promise<Quote> {
    const config = await this.configForDeal(req.dealId);
    if (!config) return this.fallback.createQuote(req);
    const res = await fetch(`${config.endpointUrl}/quotes`, {
      method: "POST",
      headers: this.headers(config.apiKey),
      body: JSON.stringify({ dealId: req.dealId, lines: req.lines, discountPct: req.discountPct ?? 0 }),
    });
    if (!res.ok) throw new Error(`external CPQ rejected quote (${res.status})`);
    const raw = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    const quote = this.mapQuote(raw, req);
    const tenantRes = await this.adminPool
      .query<{ tenant_id: string }>("SELECT tenant_id FROM entities WHERE id = $1", [req.dealId])
      .catch(() => ({ rows: [] as Array<{ tenant_id: string }> }));
    const tenantId = tenantRes.rows[0]?.tenant_id;
    if (tenantId && quote.id) this.quoteTenants.set(quote.id, tenantId);
    return quote;
  }

  async applyDiscount(quoteId: string, discountPct: number): Promise<Quote> {
    const config = await this.configForDeal(quoteId);
    if (!config) return this.fallback.applyDiscount(quoteId, discountPct);
    const res = await fetch(`${config.endpointUrl}/quotes/${encodeURIComponent(quoteId)}/discount`, {
      method: "POST",
      headers: this.headers(config.apiKey),
      body: JSON.stringify({ discountPct }),
    });
    if (!res.ok) throw new Error(`external CPQ rejected discount (${res.status})`);
    const raw = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    return this.mapQuote({ ...raw, id: raw.id ?? quoteId }, { dealId: "", lines: [], discountPct });
  }

  async cancelQuote(quoteId: string): Promise<void> {
    const config = await this.configForDeal(quoteId);
    if (!config) return this.fallback.cancelQuote(quoteId);
    await fetch(`${config.endpointUrl}/quotes/${encodeURIComponent(quoteId)}/cancel`, {
      method: "POST",
      headers: this.headers(config.apiKey),
      body: JSON.stringify({}),
    }).catch(() => undefined);
  }
}
