import { describe, expect, it } from "vitest";
import { heuristicPlan, runAgent, type AgentStep } from "./agent.js";

describe("agent (F12)", () => {
  it("plans from keywords", () => {
    const plan = heuristicPlan("Send a follow-up email and prepare pricing");
    expect(plan.steps.map((s) => s.tool)).toContain("send_email");
    expect(plan.steps.map((s) => s.tool)).toContain("generate_quote");
  });

  it("stops at the first denied step and never executes it", async () => {
    const executed: string[] = [];
    const plan = {
      steps: [
        { tool: "send_email", input: {} },
        { tool: "generate_quote", input: { amountUsd: 500000 } },
        { tool: "book_meeting", input: {} },
      ] satisfies AgentStep[],
    };
    const result = await runAgent(
      plan,
      (step) =>
        step.tool === "generate_quote"
          ? { allowed: false, reason: "approval required" }
          : { allowed: true, reason: "ok" },
      async (step) => {
        executed.push(step.tool);
      },
    );
    expect(result.executed.map((s) => s.tool)).toEqual(["send_email"]);
    expect(result.blocked?.step.tool).toBe("generate_quote");
    expect(executed).toEqual(["send_email"]);
  });

  it("executes all steps when authorized", async () => {
    const result = await runAgent(
      { steps: [{ tool: "send_email", input: {} }] },
      () => ({ allowed: true, reason: "ok" }),
      async () => undefined,
    );
    expect(result.blocked).toBeNull();
    expect(result.executed).toHaveLength(1);
  });
});
