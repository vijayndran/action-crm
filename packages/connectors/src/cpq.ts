export interface QuoteLine {
  sku: string;
  qty: number;
  unitPriceUsd: number;
}

export interface QuoteRequest {
  dealId: string;
  lines: QuoteLine[];
  discountPct?: number;
}

export interface Quote {
  id: string;
  dealId: string;
  lines: QuoteLine[];
  subtotalUsd: number;
  discountPct: number;
  totalUsd: number;
  status: "draft" | "approved" | "cancelled";
}

/** CPQ system-of-record adapter. Pricing truth stays in the CPQ system. */
export interface CpqProvider {
  createQuote(req: QuoteRequest): Promise<Quote>;
  applyDiscount(quoteId: string, discountPct: number): Promise<Quote>;
  cancelQuote(quoteId: string): Promise<void>;
}

function round2(v: number): number {
  return Math.round(v * 100) / 100;
}

/** Deterministic in-memory CPQ stand-in for dev/tests. */
export class MockCpqProvider implements CpqProvider {
  private readonly quotes = new Map<string, Quote>();
  private seq = 0;

  async createQuote(req: QuoteRequest): Promise<Quote> {
    const subtotalUsd = round2(
      req.lines.reduce((s, l) => s + l.qty * l.unitPriceUsd, 0),
    );
    const discountPct = req.discountPct ?? 0;
    const quote: Quote = {
      id: `quote-${++this.seq}`,
      dealId: req.dealId,
      lines: req.lines,
      subtotalUsd,
      discountPct,
      totalUsd: round2(subtotalUsd * (1 - discountPct / 100)),
      status: "draft",
    };
    this.quotes.set(quote.id, quote);
    return { ...quote };
  }

  async applyDiscount(
    quoteId: string,
    discountPct: number,
  ): Promise<Quote> {
    const quote = this.quotes.get(quoteId);
    if (!quote) throw new Error(`quote not found: ${quoteId}`);
    quote.discountPct = discountPct;
    quote.totalUsd = round2(quote.subtotalUsd * (1 - discountPct / 100));
    return { ...quote };
  }

  async cancelQuote(quoteId: string): Promise<void> {
    const quote = this.quotes.get(quoteId);
    if (!quote) throw new Error(`quote not found: ${quoteId}`);
    quote.status = "cancelled";
  }

  getQuote(quoteId: string): Quote | undefined {
    const q = this.quotes.get(quoteId);
    return q ? { ...q } : undefined;
  }
}
