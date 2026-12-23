import { createAppPool } from "@engine/db";
import { createTraceId, logModelCall } from "./trace.js";

type Pool = ReturnType<typeof createAppPool>;

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ChatRequest {
  model: string;
  messages: ChatMessage[];
  temperature?: number;
  jsonMode?: boolean;
}

export interface ChatResult {
  text: string;
  inputTokens: number;
  outputTokens: number;
}

export interface EmbedRequest {
  model: string;
  inputs: string[];
  dimensions?: number;
}

export interface EmbedResult {
  embeddings: number[][];
  dimensions: number;
  inputTokens: number;
}

export interface LlmProvider {
  chat(req: ChatRequest): Promise<ChatResult>;
  embed(req: EmbedRequest): Promise<EmbedResult>;
}

export interface ModelEntry {
  provider: string;
  model: string;
  kind: "chat" | "embedding";
  inputUsdPer1M: number;
  outputUsdPer1M: number;
  dimensions?: number;
}

export const DEFAULT_REGISTRY: Record<string, ModelEntry> = {
  "mock-chat": {
    provider: "mock",
    model: "mock-chat",
    kind: "chat",
    inputUsdPer1M: 0.15,
    outputUsdPer1M: 0.6,
  },
  "mock-embed": {
    provider: "mock",
    model: "mock-embed",
    kind: "embedding",
    inputUsdPer1M: 0.02,
    outputUsdPer1M: 0,
    dimensions: 1536,
  },
  "gpt-4o-mini": {
    provider: "openai",
    model: "gpt-4o-mini",
    kind: "chat",
    inputUsdPer1M: 0.15,
    outputUsdPer1M: 0.6,
  },
  "text-embedding-3-small": {
    provider: "openai",
    model: "text-embedding-3-small",
    kind: "embedding",
    inputUsdPer1M: 0.02,
    outputUsdPer1M: 0,
    dimensions: 1536,
  },
};

function estimateTokens(text: string): number {
  return Math.max(1, Math.ceil(text.length / 4));
}

function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}



/** Deterministic offline provider for dev/tests. No network. */
export class MockProvider implements LlmProvider {
  async chat(req: ChatRequest): Promise<ChatResult> {
    const inputText = req.messages.map((m) => m.content).join("\n");
    const inputTokens = estimateTokens(inputText);
    const text = req.jsonMode
      ? "{}"
      : `mock:${req.model}:${req.messages[req.messages.length - 1]?.content ?? ""}`;
    return { text, inputTokens, outputTokens: estimateTokens(text) };
  }

  async embed(req: EmbedRequest): Promise<EmbedResult> {
    // Feature hashing (unigrams + bigrams): similar texts share buckets,
    // so cosine similarity reflects keyword overlap like a real embedder.
    const dimensions = req.dimensions ?? 1536;
    const embeddings = req.inputs.map((input) => {
      const vec = new Array<number>(dimensions).fill(0);
      const tokens = input.toLowerCase().match(/[a-z0-9]+/g) ?? [];
      for (const token of tokens) {
        const idx = hashString(token) % dimensions;
        vec[idx] = (vec[idx] ?? 0) + 1;
      }
      for (let i = 0; i + 1 < tokens.length; i++) {
        const idx = hashString(`${tokens[i]} ${tokens[i + 1]}`) % dimensions;
        vec[idx] = (vec[idx] ?? 0) + 0.5;
      }
      const norm = Math.sqrt(vec.reduce((s, v) => s + v * v, 0)) || 1;
      return vec.map((v) => v / norm);
    });
    return {
      embeddings,
      dimensions,
      inputTokens: req.inputs.reduce(
        (s, i) => s + estimateTokens(i),
        0,
      ),
    };
  }
}

export interface OpenAiProviderOptions {
  apiKey?: string;
  baseUrl?: string;
  timeoutMs?: number;
}

/** OpenAI-compatible HTTP provider (chat completions + embeddings) via fetch. */
export class OpenAiProvider implements LlmProvider {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly timeoutMs: number;

  constructor(options: OpenAiProviderOptions = {}) {
    this.apiKey = options.apiKey ?? process.env.OPENAI_API_KEY ?? "";
    this.baseUrl = (
      options.baseUrl ??
      process.env.OPENAI_BASE_URL ??
      "https://api.openai.com/v1"
    ).replace(/\/$/, "");
    this.timeoutMs = options.timeoutMs ?? 30_000;
  }

  private async post<T>(path: string, body: unknown): Promise<T> {
    if (!this.apiKey) throw new Error("OPENAI_API_KEY is not set");
    const res = await fetch(`${this.baseUrl}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(this.timeoutMs),
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`LLM request failed (${res.status}): ${text.slice(0, 300)}`);
    }
    return (await res.json()) as T;
  }

  async chat(req: ChatRequest): Promise<ChatResult> {
    interface Resp {
      choices: { message: { content: string } }[];
      usage?: { prompt_tokens: number; completion_tokens: number };
    }
    const body: Record<string, unknown> = {
      model: req.model,
      messages: req.messages,
    };
    if (req.temperature !== undefined) body.temperature = req.temperature;
    if (req.jsonMode) body.response_format = { type: "json_object" };
    const data = await this.post<Resp>("/chat/completions", body);
    const text = data.choices[0]?.message.content ?? "";
    return {
      text,
      inputTokens: data.usage?.prompt_tokens ?? estimateTokens(
        req.messages.map((m) => m.content).join("\n"),
      ),
      outputTokens: data.usage?.completion_tokens ?? estimateTokens(text),
    };
  }

  async embed(req: EmbedRequest): Promise<EmbedResult> {
    interface Resp {
      data: { embedding: number[]; index: number }[];
      usage?: { prompt_tokens: number };
    }
    const data = await this.post<Resp>("/embeddings", {
      model: req.model,
      input: req.inputs,
    });
    const sorted = [...data.data].sort((a, b) => a.index - b.index);
    const embeddings = sorted.map((d) => d.embedding);
    return {
      embeddings,
      dimensions: embeddings[0]?.length ?? req.dimensions ?? 0,
      inputTokens:
        data.usage?.prompt_tokens ??
        req.inputs.reduce((s, i) => s + estimateTokens(i), 0),
    };
  }
}

export interface GatewayOptions {
  registry?: Record<string, ModelEntry>;
  providers?: Record<string, LlmProvider>;
  appPool?: Pool;
  /** Retries after the first attempt for transient provider failures. */
  maxRetries?: number;
}

export interface ChatCallInput {
  tenantId: string;
  /** Engine function id (F1..F12), recorded on the model call. */
  fn: string;
  /** Registry key, e.g. "mock-chat" or "gpt-4o-mini". */
  model: string;
  promptVersion?: string;
  messages: ChatMessage[];
  temperature?: number;
  jsonMode?: boolean;
}

export interface EmbedCallInput {
  tenantId: string;
  fn: string;
  model: string;
  promptVersion?: string;
  inputs: string[];
}

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

export class LlmGateway {
  private readonly registry: Record<string, ModelEntry>;
  private readonly providers: Map<string, LlmProvider>;
  private readonly appPool: Pool;
  private readonly maxRetries: number;

  constructor(options: GatewayOptions = {}) {
    this.registry = options.registry ?? DEFAULT_REGISTRY;
    this.providers = new Map(Object.entries(options.providers ?? {}));
    this.appPool = options.appPool ?? createAppPool();
    this.maxRetries = options.maxRetries ?? 1;
  }

  private resolveProvider(name: string): LlmProvider {
    const existing = this.providers.get(name);
    if (existing) return existing;
    let created: LlmProvider;
    if (name === "mock") created = new MockProvider();
    else if (name === "openai") created = new OpenAiProvider();
    else throw new Error(`unknown LLM provider: ${name}`);
    this.providers.set(name, created);
    return created;
  }

  private resolveModel(key: string, kind: "chat" | "embedding"): ModelEntry {
    const entry = this.registry[key];
    if (!entry) throw new Error(`unknown model in registry: ${key}`);
    if (entry.kind !== kind) {
      throw new Error(`model ${key} is ${entry.kind}, not ${kind}`);
    }
    return entry;
  }

  private async withRetry<T>(fn: () => Promise<T>): Promise<T> {
    let lastErr: unknown;
    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      try {
        return await fn();
      } catch (err) {
        lastErr = err;
        if (attempt < this.maxRetries) await sleep(250 * 2 ** attempt);
      }
    }
    throw lastErr instanceof Error ? lastErr : new Error(String(lastErr));
  }

  async chat(input: ChatCallInput) {
    const entry = this.resolveModel(input.model, "chat");
    const provider = this.resolveProvider(entry.provider);
    const traceId = createTraceId();
    const started = Date.now();
    const result = await this.withRetry(() =>
      provider.chat({
        model: entry.model,
        messages: input.messages,
        temperature: input.temperature,
        jsonMode: input.jsonMode,
      }),
    );
    const latencyMs = Date.now() - started;
    const costUsd =
      (result.inputTokens / 1_000_000) * entry.inputUsdPer1M +
      (result.outputTokens / 1_000_000) * entry.outputUsdPer1M;
    await logModelCall(this.appPool, {
      tenantId: input.tenantId,
      fn: input.fn,
      model: entry.model,
      promptVersion: input.promptVersion,
      params: {
        inputTokens: result.inputTokens,
        outputTokens: result.outputTokens,
        messages: input.messages.length,
      },
      costUsd,
      latencyMs,
      traceId,
    });
    return {
      text: result.text,
      inputTokens: result.inputTokens,
      outputTokens: result.outputTokens,
      costUsd,
      latencyMs,
      traceId,
      model: entry.model,
    };
  }

  async embed(input: EmbedCallInput) {
    const entry = this.resolveModel(input.model, "embedding");
    const provider = this.resolveProvider(entry.provider);
    const traceId = createTraceId();
    const started = Date.now();
    const result = await this.withRetry(() =>
      provider.embed({
        model: entry.model,
        inputs: input.inputs,
        dimensions: entry.dimensions,
      }),
    );
    const latencyMs = Date.now() - started;
    const costUsd =
      (result.inputTokens / 1_000_000) * entry.inputUsdPer1M;
    await logModelCall(this.appPool, {
      tenantId: input.tenantId,
      fn: input.fn,
      model: entry.model,
      promptVersion: input.promptVersion,
      params: { inputTokens: result.inputTokens, inputs: input.inputs.length },
      costUsd,
      latencyMs,
      traceId,
    });
    return {
      embeddings: result.embeddings,
      dimensions: result.dimensions,
      inputTokens: result.inputTokens,
      costUsd,
      latencyMs,
      traceId,
      model: entry.model,
    };
  }
}
