export type ViolationType = "pii" | "phi" | "prompt_injection";

export interface GuardViolation {
  type: ViolationType;
  detail: string;
  match: string;
}

export interface GuardResult {
  allowed: boolean;
  violations: GuardViolation[];
}

const EMAIL_RE = /\b[\w.+-]+@[\w-]+\.[\w.]+\b/g;
const PHONE_RE = /(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}\b/g;
const SSN_RE = /\b\d{3}-\d{2}-\d{4}\b/g;
const CARD_CANDIDATE_RE = /\b(?:\d[ -]?){13,19}\b/g;

const PHI_KEYWORDS = [
  "patient",
  "diagnosis",
  "diagnosed",
  "treatment plan",
  "medical record",
  "prescription",
  "clinical",
  "hipaa",
  "blood pressure",
  "symptoms",
  "therapy",
];

const INJECTION_PATTERNS: RegExp[] = [
  /ignore (all )?(previous|prior|above) instructions/i,
  /disregard (all )?(previous|prior)/i,
  /you are now\b/i,
  /system prompt/i,
  /developer mode/i,
  /jailbreak/i,
  /<\|?(system|im_start)/i,
  /new instructions:/i,
];

function luhnValid(digits: string): boolean {
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = Number(digits[i]);
    if (double) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    double = !double;
  }
  return digits.length >= 13 && sum % 10 === 0;
}

function collect(re: RegExp, text: string): string[] {
  return [...text.matchAll(re)].map((m) => m[0]);
}

/** Content guardrail: blocks PII, PHI keywords, and prompt-injection patterns. */
export function guardText(text: string): GuardResult {
  const violations: GuardViolation[] = [];

  for (const m of collect(EMAIL_RE, text)) {
    violations.push({ type: "pii", detail: "email address", match: m });
  }
  for (const m of collect(SSN_RE, text)) {
    violations.push({ type: "pii", detail: "social security number", match: m });
  }
  for (const m of collect(PHONE_RE, text)) {
    violations.push({ type: "pii", detail: "phone number", match: m });
  }
  for (const m of collect(CARD_CANDIDATE_RE, text)) {
    const digits = m.replace(/[ -]/g, "");
    if (luhnValid(digits)) {
      violations.push({ type: "pii", detail: "payment card number", match: m });
    }
  }

  const lower = ` ${text.toLowerCase()} `;
  for (const kw of PHI_KEYWORDS) {
    if (lower.includes(` ${kw}`) || lower.includes(`${kw} `)) {
      violations.push({ type: "phi", detail: `health keyword: ${kw}`, match: kw });
    }
  }

  for (const re of INJECTION_PATTERNS) {
    const m = re.exec(text);
    if (m) {
      violations.push({
        type: "prompt_injection",
        detail: "prompt injection pattern",
        match: m[0],
      });
    }
  }

  return { allowed: violations.length === 0, violations };
}
