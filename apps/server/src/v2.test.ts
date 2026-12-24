import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  captureIdempotencyKey,
  computeDealHealth,
  extractCaptureProposals,
  isDeadLetter,
  normalizeWhen,
  parsePeriod,
  parseSlackCommand,
  periodWindow,
  resolveDateHint,
  retryDelayMs,
  riskLevelForScore,
  signWebhookPayload,
  slackMessageForEvent,
  stageProbability,
  summarizePipeline,
  verifySlackSignature,
  verifyWebhookSignature,
} from "./v2.js";

describe("forecasting math", () => {
  it("stage probabilities match spec defaults", () => {
    expect(stageProbability("discovery")).toBe(0.1);
    expect(stageProbability("evaluation")).toBe(0.25);
    expect(stageProbability("proposal")).toBe(0.5);
    expect(stageProbability("negotiation")).toBe(0.75);
    expect(stageProbability("closed")).toBe(1);
    expect(stageProbability("something-else")).toBe(0.1);
  });

  it("period windows resolve month and quarter (UTC)", () => {
    const may = new Date("2026-05-17T12:00:00Z");
    const month = periodWindow("month", may);
    expect(month.periodStart).toBe("2026-05-01");
    expect(month.endExclusive.toISOString().slice(0, 10)).toBe("2026-06-01");
    const quarter = periodWindow("quarter", may);
    expect(quarter.periodStart).toBe("2026-04-01");
    expect(quarter.endExclusive.toISOString().slice(0, 10)).toBe("2026-07-01");
    expect(parsePeriod("quarter")).toBe("quarter");
    expect(parsePeriod("bogus")).toBe("month");
  });

  it("weighted pipeline = sum(amount x stageProbability) for open in-window deals", () => {
    const window = periodWindow("month", new Date("2026-05-17T12:00:00Z"));
    const summary = summarizePipeline(
      [
        { stage: "proposal", amountUsd: 10000, ownerId: "u1", closeDate: new Date("2026-05-20") },
        { stage: "discovery", amountUsd: 4000, ownerId: "u1", closeDate: new Date("2026-05-21") },
        { stage: "closed", amountUsd: 7000, ownerId: "u2", closeDate: new Date("2026-05-05") },
        { stage: "lost", amountUsd: 9999, ownerId: "u2", closeDate: new Date("2026-05-05") },
        { stage: "negotiation", amountUsd: 8000, ownerId: "u2", closeDate: new Date("2026-07-01") },
      ],
      window,
    );
    expect(summary.pipelineUsd).toBe(14000);
    expect(summary.weightedUsd).toBe(5400); // 10000*.5 + 4000*.1
    expect(summary.dealCount).toBe(2);
    expect(summary.wonUsd).toBe(7000);
    expect(summary.wonCount).toBe(1);
    expect(summary.coverageRatio).toBeCloseTo(0.39, 2);
    const proposal = summary.byStage.find((s) => s.stage === "proposal");
    expect(proposal?.weightedUsd).toBe(5000);
    const u1 = summary.byOwner.find((o) => o.ownerId === "u1");
    expect(u1?.weightedUsd).toBe(5400);
  });
});

describe("auto-capture extraction", () => {
  const now = new Date("2026-05-17T12:00:00Z"); // Sunday

  it("proposes amount, close date, next step, champion and competitor with evidence", () => {
    const text = [
      "Great call with the team. Our champion Sarah will get budget sign-off.",
      "The proposed budget is $120,000 and we already evaluated a competitor last quarter.",
      "We will send the proposal by 2026-06-03.",
    ].join(" ");
    const proposals = extractCaptureProposals(text, "call", now);
    const byField = new Map(proposals.map((p) => [p.field, p]));
    expect(byField.get("amountUsd")?.value).toBe(120000);
    expect(byField.get("expectedCloseDate")?.value).toBe("2026-06-03");
    expect(byField.get("hasChampion")?.value).toBe(true);
    expect(byField.get("competitorMentioned")?.value).toBe(true);
    expect(typeof byField.get("nextStep")?.value).toBe("string");
    for (const p of proposals) {
      expect(p.confidence).toBeGreaterThan(0);
      expect(p.confidence).toBeLessThanOrEqual(1);
      expect(p.evidence.length).toBeGreaterThan(0);
    }
  });

  it("resolves relative date hints and email reply recency", () => {
    const proposals = extractCaptureProposals("We will follow up tomorrow.", "email", now);
    const close = proposals.find((p) => p.field === "expectedCloseDate");
    expect(close?.value).toBe("2026-05-18");
    expect(proposals.find((p) => p.field === "daysSinceReply")?.value).toBe(0);
    expect(resolveDateHint("monday", now)?.toISOString().slice(0, 10)).toBe("2026-05-18");
    expect(resolveDateHint("nonsense", now)).toBeNull();
    expect(normalizeWhen("next week", now)?.dateISO).toBe("2026-05-24");
    expect(normalizeWhen("whenever", now)).toBeNull();
  });

  it("idempotency key format follows the spec", () => {
    expect(captureIdempotencyKey("t1", "meeting", "m-1", "stage")).toBe(
      "capture:t1:meeting:m-1:stage",
    );
  });
});

describe("deal health", () => {
  const now = new Date("2026-05-17T12:00:00Z");

  it("healthy deal scores high with few factors", () => {
    const health = computeDealHealth({
      stage: "negotiation",
      amountUsd: 50000,
      daysSinceActivity: 1,
      activitiesLast14d: 5,
      hasChampion: true,
      competitorMentioned: false,
      ageDays: 20,
      stageAgeDays: 10,
      stageCycleDays: 21,
      closeDateISO: "2026-06-01",
      now,
    });
    expect(health.score).toBeGreaterThanOrEqual(70);
    expect(health.riskLevel).toBe("low");
    expect(health.factors).toHaveLength(0);
  });

  it("stale, champion-less, slipped deal accumulates explainable penalties", () => {
    const health = computeDealHealth({
      stage: "proposal",
      amountUsd: 50000,
      daysSinceActivity: 45,
      activitiesLast14d: 0,
      hasChampion: false,
      competitorMentioned: true,
      ageDays: 200,
      stageAgeDays: 120,
      stageCycleDays: 45,
      closeDateISO: "2026-05-01",
      now,
    });
    const keys = health.factors.map((f) => f.key);
    expect(keys).toContain("missing_champion");
    expect(keys).toContain("competitor_mentioned");
    expect(keys).toContain("no_recent_activity");
    expect(keys).toContain("low_engagement");
    expect(keys).toContain("stage_age");
    expect(keys).toContain("close_date_slip");
    expect(health.score).toBeLessThan(30);
    expect(health.riskLevel).toBe("critical");
    for (const f of health.factors) {
      expect(f.penalty).toBeGreaterThan(0);
      expect(f.detail.length).toBeGreaterThan(0);
    }
  });

  it("closed deals are healthy by definition; risk bands are monotonic", () => {
    const closed = computeDealHealth({
      stage: "closed",
      daysSinceActivity: 90,
      activitiesLast14d: 0,
      hasChampion: false,
      competitorMentioned: true,
      ageDays: 90,
      stageAgeDays: 90,
      stageCycleDays: 21,
      now,
    });
    expect(closed.score).toBe(100);
    expect(riskLevelForScore(100)).toBe("low");
    expect(riskLevelForScore(69)).toBe("medium");
    expect(riskLevelForScore(49)).toBe("high");
    expect(riskLevelForScore(10)).toBe("critical");
  });
});

describe("integration hub signing/retry", () => {
  it("HMAC sign/verify round-trips and rejects tampering", () => {
    const sig = signWebhookPayload("s3cret", '{"a":1}');
    expect(verifyWebhookSignature("s3cret", '{"a":1}', sig)).toBe(true);
    expect(verifyWebhookSignature("s3cret", '{"a":2}', sig)).toBe(false);
    expect(verifyWebhookSignature("wrong", '{"a":1}', sig)).toBe(false);
    expect(verifyWebhookSignature("s3cret", '{"a":1}', "short")).toBe(false);
  });

  it("retry backoff grows and dead-letters at max attempts", () => {
    expect(retryDelayMs(1, 100)).toBe(100);
    expect(retryDelayMs(2, 100)).toBe(200);
    expect(retryDelayMs(3, 100)).toBe(400);
    expect(retryDelayMs(99, 100)).toBeLessThanOrEqual(30_000);
    expect(isDeadLetter(3, 3)).toBe(true);
    expect(isDeadLetter(2, 3)).toBe(false);
  });

  it("slack-formatted messages name the triggering event", () => {
    expect(slackMessageForEvent("action.approval_requested", { actionType: "send_email", actionId: "a1" })).toContain("Approval needed");
    expect(slackMessageForEvent("deal.stage_changed", { dealName: "Big Deal", stage: "proposal" })).toContain("proposal");
    expect(slackMessageForEvent("quote.accepted", { quoteId: "q1" })).toContain("Quote accepted");
  });
});

describe("slack commands", () => {
  it("verifies Slack v0 signatures and rejects stale/tampered requests", () => {
    const secret = "signing-secret";
    const ts = "1700000000";
    const body = "token=x&text=summary+abc";
    const sig = "v0=" + createHmac("sha256", secret).update(`v0:${ts}:${body}`).digest("hex");
    expect(
      verifySlackSignature({ secret, timestamp: ts, rawBody: body, signature: sig, nowSeconds: 1700000100 }),
    ).toBe(true);
    expect(
      verifySlackSignature({ secret, timestamp: ts, rawBody: body + "x", signature: sig, nowSeconds: 1700000100 }),
    ).toBe(false);
    expect(
      verifySlackSignature({ secret, timestamp: ts, rawBody: body, signature: sig, nowSeconds: 1700001000 }),
    ).toBe(false);
  });

  it("parses the deterministic grammar", () => {
    expect(parseSlackCommand("summary abc-123")).toEqual({ command: "summary", dealRef: "abc-123" });
    expect(parseSlackCommand("/crm summary abc")).toEqual({ command: "summary", dealRef: "abc" });
    expect(parseSlackCommand("followup abc tomorrow")).toEqual({
      command: "followup",
      dealRef: "abc",
      when: "tomorrow",
    });
    expect(parseSlackCommand("followup abc next week")).toEqual({
      command: "followup",
      dealRef: "abc",
      when: "next week",
    });
    expect(parseSlackCommand("log abc called customer today")).toEqual({
      command: "log",
      dealRef: "abc",
      note: "called customer today",
    });
    expect(parseSlackCommand("approve a1")).toEqual({ command: "approve", id: "a1" });
    expect(parseSlackCommand("")).toEqual({ command: "help" });
    expect(parseSlackCommand("delete everything").command).toBe("unknown");
  });
});
