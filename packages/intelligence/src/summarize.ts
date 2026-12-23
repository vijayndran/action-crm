import type { LlmGateway } from "@engine/platform-core";
import { splitSentences } from "./extract.js";

export interface SourceMessage {
  id: string;
  text: string;
}

export interface SummarySentence {
  text: string;
  sourceIds: string[];
}

export interface Summary {
  sentences: SummarySentence[];
  /** Sentences joined, with unique [id] citations appended. */
  text: string;
}

const KEYWORDS =
  /\b(price|pricing|cost|demo|contract|deadline|budget|risk|approve|sign|payment|invoice|deliver|schedule|commit|decide|launch|enterprise|seat|seats)\b/i;

interface ScoredSentence {
  text: string;
  sourceId: string;
  order: number;
  score: number;
}

/**
 * Extractive baseline summarizer: lead + keyword-dense sentences.
 * Every summary sentence is verbatim from a source (groundedness by
 * construction) and carries its source id as a citation.
 */
export function extractiveSummarize(
  messages: SourceMessage[],
  options?: { maxSentences?: number },
): Summary {
  const max = options?.maxSentences ?? 3;
  const scored: ScoredSentence[] = [];
  let order = 0;
  for (const m of messages) {
    const sentences = splitSentences(m.text);
    sentences.forEach((sentence, idx) => {
      let score = 0;
      if (idx === 0) score += 2;
      const hits = sentence.match(new RegExp(KEYWORDS.source, "gi")) ?? [];
      score += hits.length;
      score += Math.min(sentence.length / 200, 1) * 0.5;
      scored.push({ text: sentence, sourceId: m.id, order: order++, score });
    });
  }

  const picked = [...scored]
    .sort((a, b) => b.score - a.score)
    .slice(0, max)
    .sort((a, b) => a.order - b.order);

  const sentences: SummarySentence[] = picked.map((s) => ({
    text: s.text,
    sourceIds: [s.sourceId],
  }));
  const citations = [...new Set(picked.map((s) => `[${s.sourceId}]`))];
  const text = [sentences.map((s) => s.text).join(" "), ...citations]
    .filter(Boolean)
    .join(" ");
  return { sentences, text };
}

/**
 * Summarize with citations. Real models go through the gateway (citations
 * parsed from [id] markers); mock/offline falls back to extractive.
 */
export async function summarize(
  gateway: LlmGateway,
  input: {
    tenantId: string;
    messages: SourceMessage[];
    model?: string;
    maxSentences?: number;
  },
): Promise<Summary> {
  const model = input.model ?? "mock-chat";
  if (!model.startsWith("mock")) {
    try {
      const res = await gateway.chat({
        tenantId: input.tenantId,
        fn: "summarize",
        model,
        promptVersion: "v1",
        messages: [
          {
            role: "user",
            content: [
              "Summarize in at most 3 sentences. Cite sources as [messageId].",
              ...input.messages.map((m) => `[${m.id}] ${m.text}`),
            ].join("\n"),
          },
        ],
      });
      const ids = new Set(input.messages.map((m) => m.id));
      const sentences: SummarySentence[] = splitSentences(res.text).map(
        (text) => ({
          text,
          sourceIds: [...text.matchAll(/\[([^\]]+)\]/g)]
            .map((m) => m[1] as string)
            .filter((id) => ids.has(id)),
        }),
      );
      if (sentences.length > 0) {
        const citations = [
          ...new Set(sentences.flatMap((s) => s.sourceIds.map((id) => `[${id}]`))),
        ];
        return {
          sentences,
          text: [sentences.map((s) => s.text).join(" "), ...citations].join(" "),
        };
      }
    } catch {
      // fall through to extractive
    }
  }
  return extractiveSummarize(input.messages, {
    maxSentences: input.maxSentences,
  });
}
