import { createAppPool, createPool, insertTenant, runMigrations, withTenant } from "@engine/db";
import { LlmGateway } from "@engine/platform-core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { classifyText } from "./classify.js";
import { indexTexts, searchSimilar } from "./embed.js";
import { heuristicExtract } from "./extract.js";
import { rankActions, staticBaseline, type DealContext } from "./rank.js";
import { scoreDeal, type DealFeatures } from "./score.js";
import { extractiveSummarize } from "./summarize.js";

type Pool = ReturnType<typeof createPool>;

// ---- metrics helpers -------------------------------------------------------
function macroF1<T extends string>(
  actual: T[],
  predicted: T[],
  classes: T[],
): number {
  let sum = 0;
  for (const c of classes) {
    let tp = 0;
    let fp = 0;
    let fn = 0;
    actual.forEach((a, i) => {
      const p = predicted[i] as T;
      if (p === c && a === c) tp++;
      else if (p === c) fp++;
      else if (a === c) fn++;
    });
    const prec = tp / (tp + fp || 1);
    const rec = tp / (tp + fn || 1);
    sum += prec + rec === 0 ? 0 : (2 * prec * rec) / (prec + rec);
  }
  return sum / classes.length;
}

function ece(probs: number[], outcomes: number[], bins = 5): number {
  let total = 0;
  for (let b = 0; b < bins; b++) {
    const lo = b / bins;
    const hi = (b + 1) / bins;
    const idx = probs
      .map((p, i) => i)
      .filter((i) => {
        const p = probs[i] as number;
        return p >= lo && (b === bins - 1 ? p <= hi : p < hi);
      });
    if (idx.length === 0) continue;
    const avgP =
      idx.reduce((s, i) => s + (probs[i] as number), 0) / idx.length;
    const avgY =
      idx.reduce((s, i) => s + (outcomes[i] as number), 0) / idx.length;
    total += (idx.length / probs.length) * Math.abs(avgP - avgY);
  }
  return total;
}

function auc(scores: number[], labels: number[]): number {
  const pos = scores.filter((_, i) => labels[i] === 1);
  const neg = scores.filter((_, i) => labels[i] === 0);
  if (pos.length === 0 || neg.length === 0) return 0.5;
  let wins = 0;
  for (const p of pos) {
    for (const n of neg) wins += p > n ? 1 : p === n ? 0.5 : 0;
  }
  return wins / (pos.length * neg.length);
}

// ---- F1 extraction ---------------------------------------------------------
describe("F1 extraction (heuristic baseline)", () => {
  const cases: {
    text: string;
    commitments: string[];
    objections: string[];
    emails?: string[];
  }[] = [
    {
      text: "Jane Doe from Acme Corp said the price is too expensive for our budget. She will send the signed order form by Friday. Contact jane@acme.com about the $24,000 annual plan.",
      commitments: ["will send the signed order form"],
      objections: ["too expensive"],
      emails: ["jane@acme.com"],
    },
    {
      text: "We are already using a competitor tool and are not interested in switching. Bob will share the technical specs tomorrow.",
      commitments: ["will share the technical specs"],
      objections: ["already using"],
    },
    {
      text: "No commitments here. Just checking in about the roadmap and saying hello from Globex.",
      commitments: [],
      objections: [],
    },
  ];

  it("meets precision/recall gates on golden commitments + objections", () => {
    let tpC = 0;
    let fpC = 0;
    let fnC = 0;
    let tpO = 0;
    let fpO = 0;
    let fnO = 0;
    for (const c of cases) {
      const facts = heuristicExtract(c.text);
      for (const expected of c.commitments) {
        if (facts.commitments.some((x) => x.text.includes(expected))) tpC++;
        else fnC++;
      }
      for (const pred of facts.commitments) {
        if (!c.commitments.some((e) => pred.text.includes(e))) fpC++;
      }
      for (const expected of c.objections) {
        if (facts.objections.some((x) => x.text.includes(expected))) tpO++;
        else fnO++;
      }
      for (const pred of facts.objections) {
        if (!c.objections.some((e) => pred.text.includes(e))) fpO++;
      }
      if (c.emails) {
        for (const e of c.emails) expect(facts.emails).toContain(e);
      }
    }
    const pC = tpC / (tpC + fpC || 1);
    const rC = tpC / (tpC + fnC || 1);
    const pO = tpO / (tpO + fpO || 1);
    const rO = tpO / (tpO + fnO || 1);
    expect(pC).toBeGreaterThanOrEqual(0.7);
    expect(rC).toBeGreaterThanOrEqual(0.7);
    expect(pO).toBeGreaterThanOrEqual(0.7);
    expect(rO).toBeGreaterThanOrEqual(0.7);
  });
});

// ---- F2 summarization ------------------------------------------------------
describe("F2 summarization (extractive)", () => {
  it("is grounded with resolvable citations", () => {
    const messages = [
      {
        id: "msg-1",
        text: "Acme wants pricing for 25 seats. The demo is scheduled for next Tuesday. Jane asked about enterprise discounts.",
      },
      {
        id: "msg-2",
        text: "We sent the proposal yesterday. Legal needs to review the contract terms before signing.",
      },
    ];
    const summary = extractiveSummarize(messages, { maxSentences: 3 });
    const joined = messages.map((m) => m.text).join(" ");
    const ids = new Set(messages.map((m) => m.id));
    expect(summary.sentences.length).toBeGreaterThan(0);
    expect(summary.sentences.length).toBeLessThanOrEqual(3);
    for (const s of summary.sentences) {
      expect(joined).toContain(s.text);
      expect(s.sourceIds.length).toBeGreaterThan(0);
      for (const id of s.sourceIds) expect(ids.has(id)).toBe(true);
    }
  });
});

// ---- F3 classification -----------------------------------------------------
describe("F3 classification", () => {
  const sentimentCases: { text: string; label: "positive" | "neutral" | "negative" }[] = [
    { text: "This is excellent, we love the product and are very happy.", label: "positive" },
    { text: "Great demo today, thanks for the amazing walkthrough.", label: "positive" },
    { text: "This is terrible and frustrating, the system is broken and slow.", label: "negative" },
    { text: "We are disappointed and angry about the failures.", label: "negative" },
    { text: "The meeting is scheduled for Tuesday at ten.", label: "neutral" },
    { text: "Please send the invoice when ready.", label: "neutral" },
    { text: "Our office is in Berlin and the team has twelve people.", label: "neutral" },
  ];

  it("meets macro-F1 and calibration gates", () => {
    const actual = sentimentCases.map((c) => c.label);
    const results = sentimentCases.map((c) => classifyText(c.text).sentiment);
    const predicted = results.map((r) => r.label);
    const f1 = macroF1(actual, predicted, ["positive", "neutral", "negative"]);
    const calibration = ece(
      results.map((r) => r.confidence),
      actual.map((a, i) => (predicted[i] === a ? 1 : 0)),
    );
    expect(f1).toBeGreaterThanOrEqual(0.7);
    expect(calibration).toBeLessThanOrEqual(0.3);
  });

  it("spots intent and stage signals", () => {
    expect(classifyText("Can we see a demo next week?").intent.label).toBe("demo_request");
    expect(classifyText("What is the pricing per seat?").intent.label).toBe("pricing");
    expect(classifyText("We are evaluating a pilot now.").stage.label).toBe("evaluation");
    expect(classifyText("Legal is reviewing the contract terms.").stage.label).toBe("negotiation");
  });
});

// ---- F4 deal scoring -------------------------------------------------------
describe("F4 deal scoring", () => {
  const deals: { features: DealFeatures; won: 0 | 1 }[] = [
    { features: { stage: "negotiation", amountUsd: 120000, daysSinceActivity: 2, activitiesLast14d: 6, hasChampion: true, competitorMentioned: false, replies: 5 }, won: 1 },
    { features: { stage: "proposal", amountUsd: 80000, daysSinceActivity: 5, activitiesLast14d: 4, hasChampion: true, competitorMentioned: false, replies: 3 }, won: 1 },
    { features: { stage: "evaluation", amountUsd: 50000, daysSinceActivity: 8, activitiesLast14d: 5, hasChampion: true, competitorMentioned: false, replies: 4 }, won: 1 },
    { features: { stage: "proposal", amountUsd: 200000, daysSinceActivity: 3, activitiesLast14d: 3, hasChampion: false, competitorMentioned: false, replies: 2 }, won: 1 },
    { features: { stage: "negotiation", amountUsd: 30000, daysSinceActivity: 1, activitiesLast14d: 7, hasChampion: true, competitorMentioned: true, replies: 6 }, won: 1 },
    { features: { stage: "evaluation", amountUsd: 15000, daysSinceActivity: 12, activitiesLast14d: 3, hasChampion: true, competitorMentioned: false, replies: 3 }, won: 1 },
    { features: { stage: "discovery", amountUsd: 10000, daysSinceActivity: 40, activitiesLast14d: 0, hasChampion: false, competitorMentioned: true, replies: 0 }, won: 0 },
    { features: { stage: "discovery", amountUsd: 25000, daysSinceActivity: 25, activitiesLast14d: 1, hasChampion: false, competitorMentioned: false, replies: 1 }, won: 0 },
    { features: { stage: "evaluation", amountUsd: 60000, daysSinceActivity: 30, activitiesLast14d: 1, hasChampion: false, competitorMentioned: true, replies: 1 }, won: 0 },
    { features: { stage: "proposal", amountUsd: 40000, daysSinceActivity: 28, activitiesLast14d: 2, hasChampion: false, competitorMentioned: true, replies: 2 }, won: 0 },
    { features: { stage: "discovery", amountUsd: 8000, daysSinceActivity: 18, activitiesLast14d: 0, hasChampion: false, competitorMentioned: false, replies: 0 }, won: 0 },
    { features: { stage: "evaluation", amountUsd: 9000, daysSinceActivity: 22, activitiesLast14d: 1, hasChampion: true, competitorMentioned: true, replies: 1 }, won: 0 },
  ];

  it("meets AUC and calibration gates", () => {
    const scores = deals.map((d) => scoreDeal(d.features));
    const probs = scores.map((s) => s.winProbability);
    const labels = deals.map((d) => d.won);
    expect(auc(probs, labels)).toBeGreaterThanOrEqual(0.8);
    expect(ece(probs, labels)).toBeLessThanOrEqual(0.35);
    for (const s of scores) {
      expect(s.winProbability).toBeGreaterThanOrEqual(0);
      expect(s.winProbability).toBeLessThanOrEqual(1);
    }
  });
});

// ---- F6/F7 NBA ranking -----------------------------------------------------
describe("F6/F7 next-best-action ranking", () => {
  const scenarios: { ctx: DealContext; expectedTop: string[] }[] = [
    {
      ctx: {
        stage: "evaluation",
        amountUsd: 500000,
        daysSinceReply: 20,
        competitorMentioned: true,
        hasChampion: false,
        quoteSent: false,
      },
      expectedTop: ["send_proposal", "multi_thread"],
    },
    {
      ctx: {
        stage: "discovery",
        amountUsd: 5000,
        daysSinceReply: 1,
        competitorMentioned: false,
        hasChampion: false,
        quoteSent: false,
      },
      expectedTop: ["book_meeting"],
    },
    {
      ctx: {
        stage: "proposal",
        amountUsd: 40000,
        daysSinceReply: 6,
        competitorMentioned: false,
        hasChampion: true,
        quoteSent: true,
      },
      expectedTop: ["follow_up", "share_pricing"],
    },
  ];

  it("beats the static-rules baseline on top-1", () => {
    let learnedHits = 0;
    let baselineHits = 0;
    for (const s of scenarios) {
      const learnedTop = rankActions(s.ctx)[0]?.type;
      const baselineTop = staticBaseline(s.ctx)[0]?.type;
      if (learnedTop && s.expectedTop.includes(learnedTop)) learnedHits++;
      if (baselineTop && s.expectedTop.includes(baselineTop)) baselineHits++;
    }
    expect(learnedHits).toBeGreaterThan(baselineHits);
    expect(learnedHits).toBe(scenarios.length);
  });
});

// ---- F5 embeddings (DB-guarded) --------------------------------------------
const ADMIN_URL = process.env.DATABASE_URL ?? "";
const APP_URL = process.env.APP_DATABASE_URL ?? "";
const shouldRunDb = ADMIN_URL.length > 0 && APP_URL.length > 0;

describe.skipIf(!shouldRunDb)("F5 embeddings recall@k (pgvector)", () => {
  let adminPool: Pool;
  let appPool: Pool;
  let gateway: LlmGateway;
  let tenantId = "";

  beforeAll(async () => {
    await runMigrations(ADMIN_URL);
    adminPool = createPool(ADMIN_URL);
    appPool = createAppPool(APP_URL);
    const tenant = await insertTenant(adminPool, "Embed Tenant");
    tenantId = tenant.id;
    gateway = new LlmGateway({ appPool });

    await withTenant(appPool, tenantId, (db) =>
      indexTexts(db, gateway, {
        tenantId,
        items: [
          { sourceKey: "pricing", text: "Enterprise pricing plans and seat costs for large teams" },
          { sourceKey: "demo", text: "Book a product demo meeting with our sales team" },
          { sourceKey: "support", text: "Trouble ticket support help center and troubleshooting guide" },
          { sourceKey: "security", text: "Security compliance SOC2 certification and data encryption" },
          { sourceKey: "roadmap", text: "Product roadmap features coming next quarter" },
          { sourceKey: "billing", text: "Invoice billing payment terms and refunds policy" },
        ],
      }),
    );
  });

  afterAll(async () => {
    if (adminPool) {
      if (tenantId)
        await adminPool.query("DELETE FROM tenants WHERE id = $1", [tenantId]);
      await adminPool.end();
    }
    if (appPool) await appPool.end();
  });

  it("retrieves the expected document in top-2", async () => {
    const queries: { text: string; expect: string }[] = [
      { text: "enterprise pricing and costs", expect: "pricing" },
      { text: "support help troubleshooting error", expect: "support" },
    ];
    for (const q of queries) {
      const hits = await withTenant(appPool, tenantId, (db) =>
        searchSimilar(db, gateway, { tenantId, text: q.text, k: 2 }),
      );
      expect(hits.map((h) => h.sourceKey)).toContain(q.expect);
    }
  }, 30_000);
});
