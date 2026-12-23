import type { LlmGateway } from "@engine/platform-core";

export interface Commitment {
  text: string;
  dueHint: string | null;
}

export interface Objection {
  text: string;
}

export interface ExtractedFacts {
  emails: string[];
  amounts: string[];
  commitments: Commitment[];
  objections: Objection[];
  properNouns: string[];
}

const EMAIL_RE = /\b[\w.+-]+@[\w-]+\.[\w.]+\b/g;
const AMOUNT_RE = /\$[\d,]+(?:\.\d+)?[kKmM]?|\b\d+(?:\.\d+)?\s?(?:USD|dollars)\b/gi;
const COMMIT_VERB =
  /\b(will|shall|send|share|schedule|book|follow up|get back|deliver|prepare|provide)\b/i;
const DUE_HINT =
  /\b(by|before|tomorrow|next week|this week|monday|tuesday|wednesday|thursday|friday|saturday|sunday|eod|\d{4}-\d{2}-\d{2})\b/i;
const OBJECTION_RE =
  /\b(too expensive|too costly|no budget|already using|competitor|not interested|wrong timing|too soon|price is too high)\b/i;
const PROPER_RE = /\b[A-Z][a-z]+(?: [A-Z][a-z]+)+\b/g;
const ACRONYM_RE = /\b[A-Z]{2,}\b/g;

export function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

function unique(values: string[]): string[] {
  return [...new Set(values)];
}

/**
 * Deterministic baseline extractor (regex/lexicon). Used offline and as the
 * fallback when an LLM returns no structured facts. Hosted-model extraction
 * goes through the gateway in `extract` below.
 */
export function heuristicExtract(text: string): ExtractedFacts {
  const emails = unique(
    (text.match(EMAIL_RE) ?? []).map((e) => e.toLowerCase()),
  );
  const amounts = unique(text.match(AMOUNT_RE) ?? []);
  const properNouns = unique([
    ...(text.match(PROPER_RE) ?? []),
    ...(text.match(ACRONYM_RE) ?? []),
  ]);

  const commitments: Commitment[] = [];
  const objections: Objection[] = [];
  for (const sentence of splitSentences(text)) {
    if (COMMIT_VERB.test(sentence)) {
      const due = sentence.match(DUE_HINT);
      if (due) commitments.push({ text: sentence, dueHint: due[0].toLowerCase() });
    }
    if (OBJECTION_RE.test(sentence)) objections.push({ text: sentence });
  }

  return { emails, amounts, commitments, objections, properNouns };
}

function normalizeFacts(partial: Partial<ExtractedFacts>): ExtractedFacts {
  return {
    emails: partial.emails ?? [],
    amounts: partial.amounts ?? [],
    commitments: partial.commitments ?? [],
    objections: partial.objections ?? [],
    properNouns: partial.properNouns ?? [],
  };
}

/**
 * Extract facts via the gateway (JSON mode). Falls back to the heuristic
 * baseline when the model returns no facts (e.g. mock provider).
 */
export async function extract(
  gateway: LlmGateway,
  input: { tenantId: string; text: string; model?: string },
): Promise<ExtractedFacts> {
  const model = input.model ?? "mock-chat";
  try {
    const res = await gateway.chat({
      tenantId: input.tenantId,
      fn: "extract",
      model,
      promptVersion: "v1",
      jsonMode: true,
      messages: [
        {
          role: "user",
          content: `Extract JSON facts with keys emails[], amounts[], commitments[{text,dueHint}], objections[{text}], properNouns[] from:\n${input.text}`,
        },
      ],
    });
    const parsed = JSON.parse(res.text) as Partial<ExtractedFacts>;
    const facts = normalizeFacts(parsed);
    if (
      facts.emails.length > 0 ||
      facts.commitments.length > 0 ||
      facts.objections.length > 0
    ) {
      return facts;
    }
  } catch {
    // fall through to heuristic baseline
  }
  return heuristicExtract(input.text);
}
