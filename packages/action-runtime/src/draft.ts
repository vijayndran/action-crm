import type { LlmGateway } from "@engine/platform-core";

export interface DraftContext {
  recipientName?: string;
  company?: string;
  stage?: string;
  amountUsd?: number | null;
  lastTouch?: string;
  goal?: string;
}

export interface Draft {
  subject: string;
  bodyText: string;
}

/** Deterministic template draft from provided facts only (no fabricated figures). */
export function templateDraft(ctx: DraftContext): Draft {
  const firstName = ctx.recipientName?.trim().split(/\s+/)[0];
  const hello = firstName ? `Hi ${firstName},` : "Hi there,";
  const goal = ctx.goal ?? "follow up";
  const companyPart = ctx.company ? ` for ${ctx.company}` : "";
  const regarding = ctx.company ? ` regarding ${ctx.company}` : "";
  const followUp = /^follow[\s-]?up/i.test(goal);
  const opener = followUp ? "Just following up" : `Wanted to ${goal}`;
  const subject = `Next step${companyPart}: ${goal}`;
  const parts = [
    hello,
    `${opener}${regarding}.`,
    ...(ctx.lastTouch ? [`Last touch: ${ctx.lastTouch}`] : []),
    "Open to a brief call this week?",
    "Best regards",
  ];
  return { subject, bodyText: parts.join("\n\n") };
}

/**
 * Generate an email draft. Real models draft via the gateway; mock/offline
 * uses the grounded template (F8).
 */
export async function generateDraft(
  gateway: LlmGateway,
  input: { tenantId: string; context: DraftContext; model?: string },
): Promise<Draft> {
  const model = input.model ?? "mock-chat";
  if (model.startsWith("mock")) return templateDraft(input.context);
  const res = await gateway.chat({
    tenantId: input.tenantId,
    fn: "draft",
    model,
    promptVersion: "v1",
    messages: [
      {
        role: "user",
        content: [
          "Draft a short follow-up email. First line must be 'Subject: ...', then the body.",
          "Use only these facts, invent nothing:",
          JSON.stringify(input.context),
        ].join("\n"),
      },
    ],
  });
  const lines = res.text.split("\n");
  const subjectLine = lines.find((l) => /^subject:/i.test(l.trim())) ?? "";
  const subject = subjectLine.replace(/^subject:\s*/i, "").trim();
  const bodyText = res.text
    .replace(/^subject:.*\n?/i, "")
    .trim();
  return {
    subject: subject || templateDraft(input.context).subject,
    bodyText: bodyText || res.text,
  };
}
