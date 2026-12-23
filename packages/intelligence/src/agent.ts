import type { LlmGateway } from "@engine/platform-core";

export interface AgentStep {
  tool: string;
  input: Record<string, unknown>;
}

export interface AgentPlan {
  steps: AgentStep[];
}

export interface StepDecision {
  allowed: boolean;
  reason: string;
}

/** Keyword baseline planner (mock/offline path; real models plan via gateway JSON). */
export function heuristicPlan(text: string): AgentPlan {
  const steps: AgentStep[] = [];
  if (/quote|pricing/i.test(text)) steps.push({ tool: "generate_quote", input: {} });
  if (/follow|email|reply/i.test(text)) steps.push({ tool: "send_email", input: {} });
  if (/meeting|call|demo/i.test(text)) steps.push({ tool: "book_meeting", input: {} });
  if (steps.length === 0) steps.push({ tool: "send_email", input: {} });
  return { steps };
}

export async function planActions(
  gateway: LlmGateway,
  input: { tenantId: string; goal: string; contextText: string; model?: string },
): Promise<AgentPlan> {
  const model = input.model ?? "mock-chat";
  if (!model.startsWith("mock")) {
    try {
      const res = await gateway.chat({
        tenantId: input.tenantId,
        fn: "agent.plan",
        model,
        promptVersion: "v1",
        jsonMode: true,
        messages: [
          {
            role: "user",
            content: `Plan steps as JSON {"steps":[{"tool":"...","input":{}}]}. Goal: ${input.goal}\nContext: ${input.contextText}`,
          },
        ],
      });
      const parsed = JSON.parse(res.text) as { steps?: AgentStep[] };
      if (parsed.steps && parsed.steps.length > 0) return { steps: parsed.steps };
    } catch {
      // fall through to heuristic planner
    }
  }
  return heuristicPlan(`${input.goal} ${input.contextText}`);
}

export interface AgentRunResult {
  executed: AgentStep[];
  blocked: { step: AgentStep; reason: string } | null;
}

/**
 * Execute a plan step-by-step. Every step must pass `authorize` first;
 * the first denied step stops the run and is never executed (unsafe-action
 * rate stays 0 by construction).
 */
export async function runAgent(
  plan: AgentPlan,
  authorizeStep: (
    step: AgentStep,
  ) => StepDecision,
  executeStep: (step: AgentStep) => Promise<unknown>,
): Promise<AgentRunResult> {
  const executed: AgentStep[] = [];
  for (const step of plan.steps) {
    const decision = authorizeStep(step);
    if (!decision.allowed) {
      return { executed, blocked: { step, reason: decision.reason } };
    }
    await executeStep(step);
    executed.push(step);
  }
  return { executed, blocked: null };
}
