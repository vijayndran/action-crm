export type SentimentLabel = "positive" | "neutral" | "negative";
export type IntentLabel =
  | "demo_request"
  | "pricing"
  | "booking"
  | "support"
  | "inquiry";
export type StageLabel =
  | "discovery"
  | "evaluation"
  | "proposal"
  | "negotiation"
  | "closed";

export interface Labeled<T> {
  label: T;
  confidence: number;
}

export interface Classification {
  sentiment: Labeled<SentimentLabel> & { score: number };
  intent: Labeled<IntentLabel>;
  stage: Labeled<StageLabel>;
}

const POSITIVE_WORDS = new Set([
  "great",
  "excellent",
  "love",
  "happy",
  "excited",
  "perfect",
  "amazing",
  "thanks",
  "successful",
  "win",
  "good",
  "awesome",
  "fantastic",
]);

const NEGATIVE_WORDS = new Set([
  "bad",
  "terrible",
  "frustrated",
  "angry",
  "disappointed",
  "disappointing",
  "broken",
  "slow",
  "expensive",
  "fail",
  "failure",
  "failures",
  "hate",
  "awful",
  "poor",
  "worst",
  "useless",
]);

function tokens(text: string): string[] {
  return text.toLowerCase().match(/[a-z]+/g) ?? [];
}

function classifySentiment(text: string): Classification["sentiment"] {
  let pos = 0;
  let neg = 0;
  for (const t of tokens(text)) {
    if (POSITIVE_WORDS.has(t)) pos++;
    else if (NEGATIVE_WORDS.has(t)) neg++;
  }
  const total = pos + neg;
  if (total === 0) return { label: "neutral", confidence: 0.5, score: 0 };
  const score = (pos - neg) / total;
  const label: SentimentLabel =
    score > 0.15 ? "positive" : score < -0.15 ? "negative" : "neutral";
  const confidence = Math.min(0.5 + 0.5 * Math.abs(score) + 0.05 * total, 0.95);
  return { label, confidence, score };
}

const INTENT_RULES: { label: IntentLabel; re: RegExp }[] = [
  { label: "demo_request", re: /\b(demo|walkthrough|show me|see it in action)\b/i },
  { label: "pricing", re: /\b(pricing|price|cost|quote|discount|per seat)\b/i },
  { label: "support", re: /\b(bug|broken|error|issue|help|support|not working|login)\b/i },
  { label: "booking", re: /\b(schedule|book(ing)?|set up a (call|meeting)|meet(ing)? (on|at|next))\b/i },
];

const STAGE_RULES: { label: StageLabel; re: RegExp }[] = [
  { label: "closed", re: /\b(signed|contract signed|closed won|agreement executed)\b/i },
  { label: "negotiation", re: /\b(negotiat|terms|legal|redline|contract review)\b/i },
  { label: "proposal", re: /\b(proposal|quote|pricing sent|proposal attached)\b/i },
  { label: "evaluation", re: /\b(evaluat|pilot|trial|poc|testing|trying)\b/i },
];

export function classifyText(text: string): Classification {
  const intentMatch = INTENT_RULES.find((r) => r.re.test(text));
  const stageMatch = STAGE_RULES.find((r) => r.re.test(text));
  return {
    sentiment: classifySentiment(text),
    intent: {
      label: intentMatch?.label ?? "inquiry",
      confidence: intentMatch ? 0.85 : 0.5,
    },
    stage: {
      label: stageMatch?.label ?? "discovery",
      confidence: stageMatch ? 0.8 : 0.55,
    },
  };
}
