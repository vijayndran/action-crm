import { createHash, createHmac, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { TenantId, type EntityType } from "@engine/contracts";
import {
  createAppPool,
  createAction,
  countEntities,
  createEntity,
  createPool,
  createUser,
  findUserByEmail,
  getActionByIdempotencyKey,
  getDashboard,
  getEntity,
  findEntityIdByFieldValue,
  countActions,
  latestSuggestionAt,
  listActions,
  listAudit,
  listCurrentFields,
  addCampaignRecipient,
  createCall,
  createCampaign,
  getCall,
  getCallByProviderRef,
  getCampaign,
  listCalls,
  listCampaignRecipients,
  listCampaigns,
  createSavedReport,
  listSavedReports,
  deleteSavedReport,
  listSuggestions,
  replaceSuggestions,
  replaceSuggestionsForDeals,
  setActionStatus,
  setCampaignStatus,
  updateCallProgress,
  listEntities,
  saveDashboard,
  setField,
  appendEvent,
  createCaptureSuggestion,
  listCaptureSuggestions,
  getCaptureSuggestion,
  decideCaptureSuggestion,
  createCaptureApplication,
  upsertQuotaTarget,
  listQuotaTargets,
  createForecastSnapshot,
  listForecastSnapshots,
  upsertDealHealthSnapshot,
  createWebhookSubscription,
  listWebhookSubscriptions,
  listActiveSubscriptionsForEvent,
  deactivateWebhookSubscription,
  getWebhookSubscriptionInternal,
  createOutboundDelivery,
  listOutboundDeliveries,
  listRetryableDeliveries,
  updateOutboundDeliveryAttempt,
  linkIdentity,
  listLinkedIdentities,
  deleteLinkedIdentity,
  findIdentityByExternal,
  recordCommandAudit,
  getGamificationSettings,
  updateGamificationSettings,
  awardPoints,
  sumUserPoints,
  countUserAwardsBySource,
  listUserAwards,
  listLeaderboardAwards,
  createQuest,
  listQuests,
  getQuest,
  createQuestClaim,
  getQuestClaim,
  awardBadge,
  listUserBadges,
  createContest,
  listContests,
  getContest,
  createSubscription,
  listSubscriptions,
  getSubscription,
  setSubscriptionStatus,
  summarizeSubscriptions,
  listUpcomingRenewals,
  type QuestMetric,
  type QuestPeriod,
  type QuestRecord,
  type ContestRecord,
  type SubscriptionStatus,
  createArticle,
  listArticles,
  getArticle,
  updateArticle,
  setArticleStatus,
  incrementArticleView,
  snapshotArticleVersion,
  listArticleVersions,
  rateArticle,
  articleRatingSummary,
  createChatterPost,
  listRecordPosts,
  listFeedPosts,
  createChatterComment,
  getChatterPost,
  followRecord,
  unfollowRecord,
  listMentionsForUser,
  createTerritory,
  listTerritories,
  getTerritory,
  deleteTerritory,
  addTerritoryRep,
  removeTerritoryRep,
  listTerritoryRepIds,
  listTerritoryIdsForUser,
  upsertTerritoryQuota,
  getTerritoryQuota,
  territorySubtreeIds,
  createCaseQueue,
  listCaseQueues,
  getCaseQueue,
  createAssignmentRule,
  listAssignmentRules,
  advanceRoundRobinCursor,
  createSlaRecord,
  getSlaRecord,
  listSlaRecords,
  markSlaFirstResponse,
  markSlaResolved,
  createProfileChange,
  listProfileChanges,
  getProfileChange,
  decideProfileChange,
  createRecordShare,
  listRecordShares,
  deleteRecordShare,
  listSharesForUser,
  createPortalSignature,
  listPortalSignatures,
  logDocumentAccess,
  listDocumentAccessLog,
  createQuoteCounter,
  listQuoteCounters,
  decideQuoteCounter,
  createPart,
  listParts,
  getPart,
  adjustPartQuantity,
  attachPartToWorkOrder,
  listWorkOrderParts,
  deductWorkOrderParts,
  rateArticlePortal,
  createDocumentFolder,
  listDocumentFolders,
  getDocumentFolder,
  deleteDocumentFolder,
  createAiModel,
  getLatestAiModel,
  createSegment,
  listSegments,
  getSegment,
  deleteSegment,
  createCadence,
  listCadences,
  getCadence,
  enrollInCadence,
  listDueEnrollments,
  advanceEnrollment,
  listCadenceEnrollments,
  createCustomModule,
  listCustomModules,
  getCustomModuleByKey,
  updateCustomModule,
  deleteCustomModule,
  findOrCreateConversation,
  getOmniConversation,
  listOmniConversations,
  addOmniMessage,
  listOmniMessages,
  softDeleteEntity,
  restoreEntity,
  listTrashedEntities,
  permanentDeleteEntity,
  listEntityFieldHistory,
  createPriceBook,
  listPriceBooks,
  getPriceBook,
  deletePriceBook,
  upsertPriceBookEntry,
  listPriceBookEntries,
  deletePriceBookEntry,
  dismissDuplicatePair,
  listDismissedPairs,
  createChatterGroup,
  listChatterGroupsForUser,
  getChatterGroup,
  addChatterGroupMember,
  isChatterGroupMember,
  listPostsByTag,
  createPortalUser,
  findPortalSecurityByEmail,
  findPortalByTokenHash,
  getPortalUser,
  updatePortalSecurity,
  createPortalSession,
  findPortalSession,
  deletePortalSession,
  createSecurityGroup,
  listSecurityGroups,
  getSecurityGroup,
  deleteSecurityGroup,
  addGroupMember,
  removeGroupMember,
  isUserInGroup,
  createRefreshToken,
  findRefreshTokenByHash,
  revokeRefreshToken,
  revokeAllUserRefreshTokens,
  type KnowledgeStatus,
  createVendorUser,
  findVendorSecurityByEmail,
  findVendorByTokenHash,
  updateVendorSecurity,
  getVendorUser,
  createVendorSession,
  findVendorSession,
  deleteVendorSession,
  createVendorCatalogProduct,
  listVendorCatalog,
  getVendorCatalogProduct,
  updateVendorCatalogProduct,
  setPendingPrice,
  decidePendingPrice,
  listPendingPriceProducts,
  createVendorInvoice,
  listVendorInvoices,
  setVendorInvoiceStatus,
  createPurchaseOrder,
  listPurchaseOrdersForVendor,
  listAllPurchaseOrders,
  getPurchaseOrder,
  setPurchaseOrderStatus,
  createPartner,
  findPartnerSecurityByEmail,
  findPartnerByTokenHash,
  updatePartnerSecurity,
  getPartner,
  createPartnerSession,
  findPartnerSession,
  deletePartnerSession,
  createPartnerDeal,
  listPartnerDeals,
  getPartnerDeal,
  decidePartnerDeal,
  createPartnerMdf,
  listPartnerMdf,
  getPartnerMdf,
  setPartnerMdfStatus,
  createAiScore,
  listAiScores,
  latestAiScoresForEntity,
  upsertCpqConfig,
  getCpqConfig,
  createCpqRule,
  listCpqRules,
  deleteCpqRule,
  recordStockMovement,
  listInventoryMovements,
  type VendorInvoiceStatus,
  type PurchaseOrderStatus,
  type PartnerMdfStatus,
  type AiScoreType,
  type CaptureSourceType,
  type ForecastPeriodType,
  type OutboundDeliveryRecord,
  type WebhookSubscriptionInternal,
  canTransition,
  createInvoice,
  createOrder,
  createShipment,
  createPayment,
  createProduct,
  getProductById,
  createRefund,
  getInvoice,
  getOrder,
  getPayment,
  getPaymentByGatewayRef,
  getShipment,
  latestSucceededPaymentForInvoice,
  listShipmentsForOrder,
  listInvoices,
  listOrders,
  listProducts,
  setInvoiceStatus,
  setOrderStatus,
  setShipmentStatus,
  setPaymentStatus,
  sumRefundsForPayment,
  verifyPassword,
  hashPassword,
  withTenant,
  findTenantByName,
  type ActionStatus,
  type PaymentRecord,
  type ShipmentStatus,
  type CallStatus,
  type SuggestionRow,
  type EntityRecord,
  type Queryable,
  type ReportDefinition,
} from "@engine/db";
import {
  AuthError,
  EventBus,
  LlmGateway,
  RateLimiter,
  bearerToken,
  resolveContext,
  signAccessToken,
  verifyAccessToken,
  type RequestContext,
} from "@engine/platform-core";
import {
  MockPaymentGateway,
  MockTelephonyProvider,
  StripePaymentGateway,
  TwilioTelephonyProvider,
  type PaymentGateway,
  type TelephonyProvider,
} from "@engine/connectors";
import {
  executeAction,
  generateDraft,
  type DraftContext,
} from "@engine/action-runtime";
import { rankActions, scoreDeal, RENEWAL_WATCH_DAYS, type DealContext } from "@engine/intelligence";
import { B2B_SAAS_PACK, evaluatePackRules, getPack, listPacks, seedPackFields, type PackRule } from "@engine/vertical-packs";
import { ApprovalError, PolicyError, authorize, decideApproval, guardText, recordAudit, DISCOUNT_APPROVAL_THRESHOLD_PCT, QUOTE_APPROVAL_THRESHOLD_USD, type Actor } from "@engine/policy";
import { explainEntity } from "@engine/record-graph";
import { APP_PAGE_HTML, LOGIN_PAGE_HTML, UNSUBSCRIBE_PAGE_HTML, PORTAL_PAGE_HTML, PORTAL_SUBMIT_LEAD_HTML, PORTAL_SUBMIT_CONTACT_HTML, PORTAL_QUOTES_HTML, PORTAL_DOCUMENTS_HTML, PORTAL_KNOWLEDGE_HTML, PORTAL_PROFILE_HTML, VENDOR_PORTAL_HTML, PARTNER_PORTAL_HTML, PWA_ICON_SVG, PWA_MANIFEST_JSON, PWA_SW_JS, LIVECHAT_PAGE_HTML } from "./pages.js";
import {
  SLACK_HELP_TEXT,
  STAGE_PROBABILITIES,
  captureIdempotencyKey,
  computeDealHealth,
  extractCaptureProposals,
  isDeadLetter,
  isoDate,
  normalizeWhen,
  parsePeriod,
  parseSlackCommand,
  periodWindow,
  retryDelayMs,
  signWebhookPayload,
  slackMessageForEvent,
  summarizePipeline,
  verifySlackSignature,
  type DealHealth,
} from "./v2.js";
import {
  ACTIVITY_POINTS,
  questWindow,
  rankContestStandings,
  rankLeaderboard,
  slugBadgeKey,
} from "./gamification.js";
import {
  allowedSubscriptionTransitions,
  canTransitionSubscription,
  isRenewingSoon,
  isSubscriptionStatus,
  type SubscriptionStatusValue,
} from "./subscriptions.js";
import { matchesCriteria, parseTerritoryCriteria, type TerritoryCriterion } from "./territory.js";
import { parseHashtags, parseMentionTokens, resolveMentionToken } from "./chatter.js";
import { caseConditionMatches, slaBreach, slaDueTimes } from "./omnichannel.js";
import { hashPortalToken, signPortalToken, verifyPortalToken } from "./portalAuth.js";
import { rankNextBestAction, scoreLead } from "./einstein.js";
import { buildAuthorizeUrl, rolesFromClaims, signSsoState, ssoConfigFromEnv, verifyIdTokenRs256, verifySsoState } from "./sso.js";
import { signPortalMfaToken, verifyPortalMfaToken } from "./portalAuth.js";
import { buildSamlClient, samlConfigFromEnv } from "./saml.js";
import { RoutingCpqProvider } from "./cpqProvider.js";
import { optimizeRoute } from "./fieldService.js";
import { DEAL_FEATURE_NAMES, LEAD_FEATURE_NAMES, predictLogistic, trainLogistic, type TrainRow } from "./ml.js";
import { matchesSegment, nextDueAt, parseCadenceSteps, parseSegmentConditions } from "./cadences.js";
import { parseForecastCategory, summarizeByCategory } from "./forecastCategories.js";
import { findDuplicateClusters, type DedupeRecord } from "./dedupe.js";
import { evaluateConfiguration } from "./cpq.js";
import Fastify from "fastify";
import type { FastifyInstance, FastifyRequest } from "fastify";

type Pool = ReturnType<typeof createAppPool>;

declare module "fastify" {
  interface FastifyRequest {
    ctx: RequestContext;
  }
}

export const SERVER_MODULE = "@engine/server";

const LOGIN_MAX_FAILURES = 5;
const LOGIN_LOCK_MS = 15 * 60 * 1000;

const SECURITY_HEADERS: Record<string, string> = {
  "x-content-type-options": "nosniff",
  "content-security-policy":
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'",
  "referrer-policy": "no-referrer",
  "x-frame-options": "DENY",
  "permissions-policy": "camera=(), microphone=(), geolocation=()",
};

export interface BuildAppOptions {
  pool?: Pool;
  adminPool?: Pool;
}

const ASEAN_LOCALES = [
  { country: "MY", name: "Malaysia", language: "en-MY", currency: "MYR", currencySymbol: "RM", timeZone: "Asia/Kuala_Lumpur", phoneCode: "+60" },
  { country: "SG", name: "Singapore", language: "en-SG", currency: "SGD", currencySymbol: "S$", timeZone: "Asia/Singapore", phoneCode: "+65" },
  { country: "ID", name: "Indonesia", language: "id-ID", currency: "IDR", currencySymbol: "Rp", timeZone: "Asia/Jakarta", phoneCode: "+62" },
  { country: "TH", name: "Thailand", language: "th-TH", currency: "THB", currencySymbol: "฿", timeZone: "Asia/Bangkok", phoneCode: "+66" },
  { country: "PH", name: "Philippines", language: "en-PH", currency: "PHP", currencySymbol: "₱", timeZone: "Asia/Manila", phoneCode: "+63" },
  { country: "VN", name: "Vietnam", language: "vi-VN", currency: "VND", currencySymbol: "₫", timeZone: "Asia/Ho_Chi_Minh", phoneCode: "+84" },
  { country: "BN", name: "Brunei", language: "ms-BN", currency: "BND", currencySymbol: "B$", timeZone: "Asia/Brunei", phoneCode: "+673" },
  { country: "KH", name: "Cambodia", language: "km-KH", currency: "KHR", currencySymbol: "៛", timeZone: "Asia/Phnom_Penh", phoneCode: "+855" },
  { country: "LA", name: "Laos", language: "lo-LA", currency: "LAK", currencySymbol: "₭", timeZone: "Asia/Vientiane", phoneCode: "+856" },
  { country: "MM", name: "Myanmar", language: "my-MM", currency: "MMK", currencySymbol: "K", timeZone: "Asia/Yangon", phoneCode: "+95" },
];
const PIPELINE_STAGES = [
  "discovery",
  "evaluation",
  "proposal",
  "negotiation",
  "closed",
];

/** Commercial plan limits (tenants.plan). Null = unlimited. Unknown plans fall back to trial. */
const PLAN_LIMITS: Record<string, { maxUsers: number | null; maxActiveWebhooks: number | null }> = {
  trial: { maxUsers: 5, maxActiveWebhooks: 1 },
  pro: { maxUsers: 50, maxActiveWebhooks: 10 },
  enterprise: { maxUsers: null, maxActiveWebhooks: null },
};
const PLAN_NAMES = Object.keys(PLAN_LIMITS);
function planLimitsFor(plan: string): { maxUsers: number | null; maxActiveWebhooks: number | null } {
  return PLAN_LIMITS[plan] ?? PLAN_LIMITS.trial!;
}

const STAGE_CYCLE_DAYS: Record<string, number> = {
  discovery: 75,
  evaluation: 60,
  proposal: 45,
  negotiation: 21,
};

/** Expected close date: explicit field, else creation + stage cycle; never in the past. */
function expectedCloseDate(
  deal: EntityRecord,
  fields: Map<string, unknown>,
  now: Date,
): Date {
  const stage = String(fields.get("stage") ?? "");
  const cycle = (STAGE_CYCLE_DAYS[stage] ?? 45) * 86_400_000;
  const expectedRaw = fields.get("expectedCloseDate");
  let closeDate = expectedRaw
    ? new Date(String(expectedRaw))
    : new Date(new Date(deal.createdAt).getTime() + cycle);
  if (Number.isNaN(closeDate.getTime())) {
    closeDate = new Date(new Date(deal.createdAt).getTime() + cycle);
  }
  if (closeDate < now) closeDate = new Date(now);
  return closeDate;
}

const ACCOUNT_STALE_MS = 30 * 24 * 60 * 60 * 1000;

function auditCategory(action: string, entityType: string | null): string {
  if (/^(auth|user|admin)\./.test(action)) return "Security & Access";
  if (entityType === "action" || /^(action|approval)\./.test(action)) return "Pricing & Deals";
  if (/^report\./.test(action)) return "Data & Exports";
  return "System";
}

function auditSeverity(action: string): "Info" | "Elevated" | "Critical" {
  if (/reject|denied|rollback/.test(action)) return "Critical";
  if (/executed/.test(action)) return "Elevated";
  return "Info";
}

/** At risk = open deals and no activity for 30 days (or none ever). */
function accountHealth(
  openDeals: number,
  lastActivityAt: number | null,
): "healthy" | "at_risk" {
  if (openDeals === 0) return "healthy";
  if (lastActivityAt === null) return "at_risk";
  return Date.now() - lastActivityAt > ACCOUNT_STALE_MS
    ? "at_risk"
    : "healthy";
}

/** Buying-committee group derived from a contact's job title. */
function buyingGroup(
  title: string | null,
): "buyer" | "champion" | "legal" | "other" {
  const t = (title ?? "").toLowerCase();
  if (/cto|security|legal|counsel|compliance/.test(t)) return "legal";
  if (/operations|ops|lead|manager|head|director/.test(t)) return "champion";
  if (/owner|procurement|ceo|cfo|vp|chief/.test(t)) return "buyer";
  return "other";
}

/** Minimal RFC 4180 CSV parser: quoted cells, escaped quotes, CRLF or LF. */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          quoted = false;
        }
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      cell = "";
      if (row.some((c) => c.trim() !== "")) rows.push(row);
      row = [];
    } else {
      cell += ch;
    }
  }
  row.push(cell);
  if (row.some((c) => c.trim() !== "")) rows.push(row);
  return rows;
}

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

function base32Encode(buf: Buffer): string {
  let bits = 0;
  let value = 0;
  let out = "";
  for (const byte of buf) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      out += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  return out;
}

function base32Decode(input: string): Buffer {
  let bits = 0;
  let value = 0;
  const out: number[] = [];
  for (const ch of input.replace(/=+$/, "").toUpperCase()) {
    const idx = BASE32_ALPHABET.indexOf(ch);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(out);
}

function totpCode(secret: string, counter: number): string {
  const key = base32Decode(secret);
  const buf = Buffer.alloc(8);
  buf.writeBigUInt64BE(BigInt(counter));
  const hmac = createHmac("sha1", key).update(buf).digest();
  const offset = (hmac[hmac.length - 1] ?? 0) & 0x0f;
  const code =
    (((hmac[offset] ?? 0) & 0x7f) << 24) |
    (((hmac[offset + 1] ?? 0) & 0xff) << 16) |
    (((hmac[offset + 2] ?? 0) & 0xff) << 8) |
    ((hmac[offset + 3] ?? 0) & 0xff);
  return String(code % 1_000_000).padStart(6, "0");
}

function verifyTotp(secret: string, code: string): boolean {
  const clean = String(code || "").replace(/\s+/g, "");
  if (!/^\d{6}$/.test(clean)) return false;
  const step = Math.floor(Date.now() / 30_000);
  for (let delta = -1; delta <= 1; delta++) {
    if (totpCode(secret, step + delta) === clean) return true;
  }
  return false;
}

interface AppletDef {
  id: string;
  title: string;
  description: string;
  span: number;
  roles: string[];
}

const ALL_ROLES = ["admin", "approver", "seller", "viewer"];

const APPLET_CATALOG: AppletDef[] = [
  { id: "inbox-preview", title: "Action inbox", description: "Top suggested next actions across your deals.", span: 2, roles: ALL_ROLES },
  { id: "approvals-pending", title: "Pending approvals", description: "Actions waiting for a decision.", span: 1, roles: ALL_ROLES },
  { id: "pipeline-snapshot", title: "Pipeline", description: "Deals by stage and total value.", span: 2, roles: ALL_ROLES },
  { id: "top-deals", title: "Largest deals", description: "Your biggest open deals by value.", span: 1, roles: ALL_ROLES },
  { id: "recent-actions", title: "Recent actions", description: "Latest executed, approved, and rejected actions.", span: 2, roles: ALL_ROLES },
  { id: "model-usage", title: "Model usage", description: "AI calls and cost in the last 7 days.", span: 1, roles: ALL_ROLES },
  { id: "pipeline-chart", title: "Pipeline chart", description: "Open pipeline value by stage as bars.", span: 2, roles: ALL_ROLES },
  { id: "actions-chart", title: "Actions by status", description: "Proposed, approved, and executed actions at a glance.", span: 1, roles: ALL_ROLES },
  { id: "lockout-status", title: "Sign-in security", description: "Brute-force lockout state for this workspace.", span: 1, roles: ["admin"] },
];

function defaultLayout(roles: string[]): { applets: { id: string; span: number }[] } {
  const ids = [
    "inbox-preview",
    "pipeline-snapshot",
    "approvals-pending",
    "top-deals",
    "recent-actions",
    "model-usage",
    "pipeline-chart",
    "actions-chart",
  ];
  if (roles.includes("admin")) ids.push("lockout-status");
  return {
    applets: ids.map((id) => ({
      id,
      span: APPLET_CATALOG.find((a) => a.id === id)?.span ?? 1,
    })),
  };
}

export function buildApp(options: BuildAppOptions = {}): FastifyInstance {
  const pool = options.pool ?? createAppPool();
  const adminPool = options.adminPool ?? createPool();
  const gateway = new LlmGateway({ appPool: pool });
  const cpq = new RoutingCpqProvider(adminPool);
  async function sendExternalEmail(
    to: string,
    subject: string,
    bodyText: string,
  ): Promise<{ messageId: string }> {
    const endpoint = process.env.EMAIL_API_URL;
    if (endpoint) {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          ...(process.env.EMAIL_API_KEY
            ? { authorization: "Bearer " + process.env.EMAIL_API_KEY }
            : {}),
        },
        body: JSON.stringify({
          to,
          subject,
          text: bodyText,
          from: process.env.EMAIL_FROM ?? "crm@localhost",
        }),
      });
      if (!res.ok) {
        throw new Error(
          `email provider rejected the message (${res.status})`,
        );
      }
      const data = (await res.json().catch(() => ({}))) as { id?: string };
      return { messageId: data.id ?? `http-${Date.now()}` };
    }
    const messageId = `dev-msg-${Date.now()}`;
    console.log(`[dev-email] to=${to} subject=${subject}`);
    return { messageId };
  }
  function publicBaseUrl(): string {
    return (process.env.PUBLIC_BASE_URL ?? `http://localhost:${process.env.PORT ?? "3000"}`).replace(/\/+$/, "");
  }
  const executorDeps = {
    email: {
      send: (to: string, subject: string, bodyText: string) =>
        sendExternalEmail(to, subject, bodyText),
    },
    cpq,
  };
  const app = Fastify({
    logger:
      process.env.NODE_ENV === "test"
        ? false
        : { level: process.env.LOG_LEVEL ?? "info" },
  });


  // API rate limiting: fixed window per tenant+IP. Disabled in tests.
  const apiRateLimiter = new RateLimiter({
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS ?? 60_000) || 60_000,
    max: Number(process.env.RATE_LIMIT_MAX ?? 600) || 600,
  });
  app.addHook("preHandler", async (req, reply) => {
    if (process.env.NODE_ENV === "test" || process.env.RATE_LIMIT_DISABLED === "true") return;
    if (!req.url.startsWith("/api/v1/")) return;
    const key = (req.ctx?.tenantId ?? "anon") + "|" + (req.ip ?? "unknown");
    const result = apiRateLimiter.take(key);
    reply.header("x-ratelimit-remaining", String(result.remaining));
    if (!result.allowed) {
      return reply
        .header("Retry-After", String(Math.ceil(result.retryAfterMs / 1000)))
        .status(429)
        .send({ error: "too_many_requests", message: "rate limit exceeded; try again shortly" });
    }
  });
  // Keep raw bodies for webhook signature verification (Stripe HMAC).
  app.addContentTypeParser(
    "application/json",
    { parseAs: "string" },
    (req, body, done) => {
      const raw = Buffer.isBuffer(body) ? body.toString("utf8") : body;
      (req as FastifyRequest & { rawBody?: string }).rawBody = raw;
      if (!raw) {
        done(null, {});
        return;
      }
      try {
        done(null, JSON.parse(raw) as unknown);
      } catch (err) {
        done(err as Error, undefined);
      }
    },
  );

  // Form-encoded bodies (Slack slash commands) also keep their raw form for
  // signature verification.
  app.addContentTypeParser(
    "application/x-www-form-urlencoded",
    { parseAs: "string" },
    (req, body, done) => {
      const raw = Buffer.isBuffer(body) ? body.toString("utf8") : body;
      (req as FastifyRequest & { rawBody?: string }).rawBody = raw;
      const parsed: Record<string, string> = {};
      for (const [k, v] of new URLSearchParams(raw)) parsed[k] = v;
      done(null, parsed);
    },
  );

  const gateways: Record<string, PaymentGateway> = {
    mock: new MockPaymentGateway(),
    stripe: new StripePaymentGateway(),
  };

  const telephonyProviders: Record<string, TelephonyProvider> = {
    mock: new MockTelephonyProvider(),
    twilio: new TwilioTelephonyProvider(),
  };

  const requireWriter = (ctx: RequestContext): void => {
    if (!ctx.roles.some((r) => ["seller", "approver", "admin"].includes(r))) {
      throw Object.assign(new Error("seller role required"), {
        statusCode: 403,
      });
    }
  };
  const requireApprover = (ctx: RequestContext): void => {
    if (!ctx.roles.some((r) => r === "approver" || r === "admin")) {
      throw Object.assign(new Error("approver or admin role required"), {
        statusCode: 403,
      });
    }
  };

  async function applyPaymentSucceeded(
    db: Queryable,
    tenantId: string,
    payment: PaymentRecord,
  ): Promise<PaymentRecord> {
    if (payment.status === "succeeded" || payment.status === "refunded") {
      return payment;
    }
    const updated = await setPaymentStatus(db, tenantId, payment.id, "succeeded");
    if (payment.invoiceId) {
      await setInvoiceStatus(db, tenantId, payment.invoiceId, "paid");
    }
    if (payment.orderId) {
      await setOrderStatus(db, tenantId, payment.orderId, "paid");
    }
    return updated ?? payment;
  }

  const actorOf = (req: FastifyRequest): Actor => ({
    userId: req.ctx.userId,
    roles: req.ctx.roles,
    ip: req.ip,
  });

  /* ---------------- V2 helpers: integration hub dispatcher ---------------- */

  const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

  async function attemptDelivery(
    db: Queryable,
    tenantId: string,
    delivery: OutboundDeliveryRecord,
    sub: WebhookSubscriptionInternal,
  ): Promise<string> {
    const payload = (delivery.payload ?? {}) as Record<string, unknown>;
    const rawBody =
      sub.type === "slack_webhook"
        ? JSON.stringify({ text: slackMessageForEvent(delivery.eventType, payload) })
        : JSON.stringify({
            event: delivery.eventType,
            deliveryId: delivery.id,
            occurredAt: new Date().toISOString(),
            data: payload,
          });
    const signature = signWebhookPayload(sub.secret, rawBody);
    const timeoutMs = Number(process.env.WEBHOOK_TIMEOUT_MS ?? 5000) || 5000;
    const baseDelayMs = Number(process.env.WEBHOOK_RETRY_BASE_MS ?? 250) || 250;
    let attempts = delivery.attempts;
    let lastError: string | null = null;
    let lastStatusCode: number | null = null;
    let delivered = false;

    while (attempts < delivery.maxAttempts) {
      attempts += 1;
      try {
        const res = await fetch(sub.url, {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-actioncrm-signature": signature,
            "x-actioncrm-event": delivery.eventType,
            "x-actioncrm-delivery-id": delivery.id,
          },
          body: rawBody,
          signal: AbortSignal.timeout(timeoutMs),
        });
        lastStatusCode = res.status;
        if (res.ok) {
          delivered = true;
          lastError = null;
          break;
        }
        lastError = `webhook responded ${res.status}`;
      } catch (err) {
        lastError = err instanceof Error ? err.message : "delivery failed";
      }
      if (attempts < delivery.maxAttempts) {
        await sleep(retryDelayMs(attempts, baseDelayMs));
      }
    }

    const status = delivered
      ? "delivered"
      : isDeadLetter(attempts, delivery.maxAttempts)
        ? "dead_letter"
        : "failed";
    await updateOutboundDeliveryAttempt(db, tenantId, delivery.id, {
      status,
      attempts,
      lastError,
      lastStatusCode,
      delivered,
    });
    return status;
  }

  /**
   * Fan an event out to matching active subscriptions. Each (event,
   * subscription) delivery is idempotent via its delivery key; new rows are
   * attempted immediately (signed POST with bounded retries).
   */
  async function emitIntegrationEvent(
    tenantId: string,
    eventType: string,
    payload: Record<string, unknown>,
    idempotencyBase?: string,
  ): Promise<{ created: number; delivered: number; deadLetter: number }> {
    return withTenant(pool, tenantId, async (db) => {
      const subs = await listActiveSubscriptionsForEvent(db, tenantId, eventType);
      let created = 0;
      let delivered = 0;
      let deadLetter = 0;
      for (const sub of subs) {
        const key = `${idempotencyBase ?? `${eventType}:${isoDate(new Date())}`}:${sub.id}`;
        const delivery = await createOutboundDelivery(db, {
          tenantId,
          subscriptionId: sub.id,
          eventType,
          payload,
          idempotencyKey: key,
        });
        if (!delivery) continue;
        created += 1;
        const status = await attemptDelivery(db, tenantId, delivery, sub);
        if (status === "delivered") delivered += 1;
        if (status === "dead_letter") deadLetter += 1;
      }
      return { created, delivered, deadLetter };
    });
  }

  /* ---------------- V2 helpers: deals, owners, health ---------------- */

  interface EnrichedDeal {
    deal: EntityRecord;
    fields: Map<string, unknown>;
    stage: string;
    amountUsd: number;
    ownerId: string | null;
    accountId: string | null;
    closeDate: Date;
    rawCloseISO: string | null;
  }

  async function loadEnrichedDeals(
    db: Queryable,
    tenantId: string,
  ): Promise<{ deals: EnrichedDeal[]; userEmails: Map<string, string> }> {
    const now = new Date();
    const entities = await listEntities(db, tenantId, "deal");
    const fieldsByDeal = await currentFieldsForType(db, tenantId, "deal", [
      "stage",
      "amountUsd",
      "ownerId",
      "accountId",
      "hasChampion",
      "competitorMentioned",
      "daysSinceReply",
      "activitiesLast14d",
      "expectedCloseDate",
    ]);
    const accountFields = await currentFieldsForType(db, tenantId, "account", ["ownerId"]);
    const usersRes = await db.query<{ id: string; email: string }>(
      "SELECT id, email FROM users WHERE tenant_id = $1",
      [tenantId],
    );
    const userEmails = new Map(usersRes.rows.map((r) => [r.id, r.email]));
    const ownerOf = (fields: Map<string, unknown>): string | null => {
      const direct = fields.get("ownerId");
      if (typeof direct === "string" && direct) return direct;
      const accountId = fields.get("accountId");
      if (typeof accountId === "string") {
        const fromAccount = accountFields.get(accountId)?.get("ownerId");
        if (typeof fromAccount === "string" && fromAccount) return fromAccount;
      }
      return null;
    };
    const deals: EnrichedDeal[] = entities.map((deal) => {
      const fields = fieldsByDeal.get(deal.id) ?? new Map<string, unknown>();
      const rawClose = fields.get("expectedCloseDate");
      const rawCloseISO = typeof rawClose === "string" ? rawClose : null;
      const parsedClose = rawCloseISO ? new Date(rawCloseISO) : null;
      return {
        deal,
        fields,
        stage: typeof fields.get("stage") === "string" ? (fields.get("stage") as string) : "discovery",
        amountUsd: typeof fields.get("amountUsd") === "number" ? (fields.get("amountUsd") as number) : 0,
        ownerId: ownerOf(fields),
        accountId: typeof fields.get("accountId") === "string" ? (fields.get("accountId") as string) : null,
        closeDate:
          parsedClose && !Number.isNaN(parsedClose.getTime())
            ? parsedClose
            : expectedCloseDate(deal, fields, now),
        rawCloseISO,
      };
    });
    return { deals, userEmails };
  }

  interface DealHealthRow extends EnrichedDeal {
    health: DealHealth;
  }

  async function buildDealHealthRows(
    db: Queryable,
    tenantId: string,
  ): Promise<DealHealthRow[]> {
    const { deals } = await loadEnrichedDeals(db, tenantId);
    const accountStats = await activityStatsByAccount(db, tenantId);
    const stageSinceRes = await db.query<{ entity_id: string; observed_at: Date }>(
      `SELECT ef.entity_id, ef.observed_at
       FROM entity_fields ef
       JOIN entities e ON e.id = ef.entity_id AND e.entity_type = 'deal'
       WHERE ef.tenant_id = $1 AND ef.field = 'stage'
         AND NOT EXISTS (
           SELECT 1 FROM entity_fields newer
           WHERE newer.tenant_id = ef.tenant_id
             AND newer.entity_id = ef.entity_id
             AND newer.field = ef.field
             AND newer.supersedes = ef.id
         )`,
      [tenantId],
    );
    const stageSince = new Map(stageSinceRes.rows.map((r) => [r.entity_id, r.observed_at]));
    const now = new Date();
    const rows: DealHealthRow[] = [];
    for (const enriched of deals) {
      if (enriched.stage === "closed" || enriched.stage === "lost") continue;
      const ageDays = Math.max(
        0,
        Math.floor((now.getTime() - new Date(enriched.deal.createdAt).getTime()) / 86_400_000),
      );
      const since = stageSince.get(enriched.deal.id);
      const stageAgeDays = since
        ? Math.max(0, Math.floor((now.getTime() - since.getTime()) / 86_400_000))
        : ageDays;
      const stats = enriched.accountId ? accountStats.get(enriched.accountId) : undefined;
      const fieldDays = enriched.fields.get("daysSinceReply");
      const daysSinceActivity =
        typeof fieldDays === "number"
          ? fieldDays
          : stats
            ? Math.max(0, Math.floor((now.getTime() - stats.lastAt) / 86_400_000))
            : ageDays;
      const fieldActs = enriched.fields.get("activitiesLast14d");
      const activitiesLast14d =
        typeof fieldActs === "number" ? fieldActs : (stats?.last14d ?? 0);
      const health = computeDealHealth({
        stage: enriched.stage,
        amountUsd: enriched.amountUsd,
        daysSinceActivity,
        activitiesLast14d,
        hasChampion: enriched.fields.get("hasChampion") === true,
        competitorMentioned: enriched.fields.get("competitorMentioned") === true,
        ageDays,
        stageAgeDays,
        stageCycleDays: STAGE_CYCLE_DAYS[enriched.stage] ?? 45,
        closeDateISO: enriched.rawCloseISO,
        now,
      });
      rows.push({ ...enriched, health });
    }
    return rows.sort((a, b) => a.health.score - b.health.score);
  }

  async function resolveDealByRef(
    db: Queryable,
    tenantId: string,
    dealRef: string,
  ): Promise<EntityRecord | null> {
    const ref = dealRef.trim();
    if (!ref) return null;
    if (TenantId.safeParse(ref).success) {
      const entity = await getEntity(db, tenantId, ref);
      return entity && entity.entityType === "deal" ? entity : null;
    }
    const deals = await listEntities(db, tenantId, "deal");
    const needle = ref.toLowerCase();
    return (
      deals.find((d) => (d.name ?? "").toLowerCase() === needle) ??
      deals.find((d) => (d.name ?? "").toLowerCase().includes(needle)) ??
      null
    );
  }

  /* ---------------- Gamification + subscriptions + plan helpers ---------------- */

  const gamificationDisabled = () =>
    Object.assign(new Error("gamification is disabled for this tenant"), { statusCode: 403 });

  async function requireGamification(db: Queryable, tenantId: string) {
    const settings = await getGamificationSettings(db, tenantId);
    if (!settings.enabled) throw gamificationDisabled();
    return settings;
  }

  async function resolveDealOwner(
    db: Queryable,
    tenantId: string,
    dealId: string,
  ): Promise<string | null> {
    const fields = new Map(
      (await listCurrentFields(db, tenantId, dealId)).map((f) => [f.field, f.value]),
    );
    const direct = fields.get("ownerId");
    if (typeof direct === "string" && direct) return direct;
    const accountId = fields.get("accountId");
    if (typeof accountId === "string") {
      const accountFields = new Map(
        (await listCurrentFields(db, tenantId, accountId)).map((f) => [f.field, f.value]),
      );
      const owner = accountFields.get("ownerId");
      if (typeof owner === "string" && owner) return owner;
    }
    return null;
  }

  /** Deals whose current stage became "closed" inside [since, until). */
  async function closedDealIdsInWindow(
    db: Queryable,
    tenantId: string,
    since: Date,
    until: Date,
  ): Promise<string[]> {
    const res = await db.query<{ entity_id: string }>(
      `SELECT ef.entity_id
       FROM entity_fields ef
       JOIN entities e ON e.id = ef.entity_id AND e.entity_type = 'deal'
       WHERE ef.tenant_id = $1 AND ef.field = 'stage' AND ef.value = '"closed"'::jsonb
         AND ef.observed_at >= $2::timestamptz AND ef.observed_at < $3::timestamptz
         AND NOT EXISTS (
           SELECT 1 FROM entity_fields newer
           WHERE newer.tenant_id = ef.tenant_id
             AND newer.entity_id = ef.entity_id
             AND newer.field = ef.field
             AND newer.supersedes = ef.id
         )`,
      [tenantId, since.toISOString(), until.toISOString()],
    );
    return res.rows.map((r) => r.entity_id);
  }

  async function activitiesByUserInWindow(
    db: Queryable,
    tenantId: string,
    since: Date,
    until: Date,
  ): Promise<Map<string, number>> {
    const res = await db.query<{ user_id: string; n: string }>(
      `SELECT ef.value #>> '{}' AS user_id, count(*)::text AS n
       FROM entities e
       JOIN entity_fields ef ON ef.entity_id = e.id AND ef.field = 'createdByUserId'
       WHERE e.tenant_id = $1 AND e.entity_type = 'activity'
         AND ef.tenant_id = $1
         AND e.created_at >= $2::timestamptz AND e.created_at < $3::timestamptz
         AND NOT EXISTS (
           SELECT 1 FROM entity_fields newer
           WHERE newer.tenant_id = ef.tenant_id
             AND newer.entity_id = ef.entity_id
             AND newer.field = ef.field
             AND newer.supersedes = ef.id
         )
       GROUP BY 1`,
      [tenantId, since.toISOString(), until.toISOString()],
    );
    return new Map(res.rows.map((r) => [r.user_id, Number(r.n)]));
  }

  async function questProgressFor(
    db: Queryable,
    tenantId: string,
    userId: string,
    quest: QuestRecord,
  ): Promise<{ progress: number; since: Date; until: Date }> {
    const { since, until } = questWindow({ periodType: quest.periodType, createdAt: quest.createdAt });
    if (quest.metric === "points_earned") {
      const progress = await sumUserPoints(db, tenantId, userId, {
        since,
        until,
        excludeSourceType: "quest_completed",
      });
      return { progress, since, until };
    }
    if (quest.metric === "activities_logged") {
      const byUser = await activitiesByUserInWindow(db, tenantId, since, until);
      return { progress: byUser.get(userId) ?? 0, since, until };
    }
    const closedIds = await closedDealIdsInWindow(db, tenantId, since, until);
    let progress = 0;
    for (const dealId of closedIds) {
      const owner = await resolveDealOwner(db, tenantId, dealId);
      if (owner === userId) progress += 1;
    }
    return { progress, since, until };
  }

  async function awardDealClosedGamification(tenantId: string, dealId: string): Promise<void> {
    await withTenant(pool, tenantId, async (db) => {
      const settings = await getGamificationSettings(db, tenantId);
      if (!settings.enabled) return;
      const owner = await resolveDealOwner(db, tenantId, dealId);
      if (!owner) return;
      const { created } = await awardPoints(db, {
        tenantId,
        userId: owner,
        points: settings.dealClosePoints,
        reason: "Closed a deal",
        sourceType: "deal_closed",
        sourceEntityId: dealId,
        idempotencyKey: `deal-closed:${dealId}`,
      });
      if (created) {
        const priorCloses = await countUserAwardsBySource(db, tenantId, owner, "deal_closed");
        if (priorCloses === 1) {
          await awardBadge(db, {
            tenantId,
            userId: owner,
            badgeKey: "first-deal",
            badgeName: "First Deal",
            source: "auto:deal_closed",
          });
        }
      }
    });
  }

  async function awardActivityGamification(
    tenantId: string,
    userId: string | null,
    activityId: string,
  ): Promise<void> {
    if (!userId) return;
    await withTenant(pool, tenantId, async (db) => {
      const settings = await getGamificationSettings(db, tenantId);
      if (!settings.enabled) return;
      await awardPoints(db, {
        tenantId,
        userId,
        points: ACTIVITY_POINTS,
        reason: "Logged an activity",
        sourceType: "activity_logged",
        sourceEntityId: activityId,
        idempotencyKey: `activity-logged:${activityId}`,
      });
    });
  }

  async function contestStandingsFor(
    db: Queryable,
    tenantId: string,
    contest: ContestRecord,
  ) {
    const since = new Date(`${contest.startsAt}T00:00:00Z`);
    const until = new Date(new Date(`${contest.endsAt}T00:00:00Z`).getTime() + 86_400_000);
    const closedIds = await closedDealIdsInWindow(db, tenantId, since, until);
    const { deals, userEmails } = await loadEnrichedDeals(db, tenantId);
    const accountFields = await currentFieldsForType(db, tenantId, "account", ["region"]);
    const dealById = new Map(deals.map((d) => [d.deal.id, d]));
    const counts = new Map<string, number>();
    for (const dealId of closedIds) {
      const enriched = dealById.get(dealId);
      if (!enriched || !enriched.accountId) continue;
      const region = accountFields.get(enriched.accountId)?.get("region");
      if (typeof region !== "string") continue;
      if (region.trim().toLowerCase() !== contest.territory.trim().toLowerCase()) continue;
      if (!enriched.ownerId) continue;
      counts.set(enriched.ownerId, (counts.get(enriched.ownerId) ?? 0) + 1);
    }
    const rows = [...counts.entries()].map(([userId, dealsClosedInTerritory]) => ({
      userId,
      email: userEmails.get(userId) ?? userId,
      dealsClosedInTerritory,
    }));
    return rankContestStandings(rows, contest.pointsPerDeal);
  }

  async function tenantPlanRow(tenantId: string): Promise<{ plan: string }> {
    const res = await adminPool.query<{ plan: string }>(
      "SELECT plan FROM tenants WHERE id = $1",
      [tenantId],
    );
    return { plan: res.rows[0]?.plan ?? "trial" };
  }

  /* ---------------- Knowledge / chatter / territory / omnichannel / portal helpers ---------------- */

  async function resolveMentionsInText(
    db: Queryable,
    tenantId: string,
    content: string,
    excludeUserId: string | null,
  ): Promise<string[]> {
    const tokens = parseMentionTokens(content);
    if (tokens.length === 0) return [];
    const res = await db.query<{ id: string; email: string }>(
      "SELECT id, email FROM users WHERE tenant_id = $1",
      [tenantId],
    );
    const out: string[] = [];
    for (const token of tokens) {
      const userId = resolveMentionToken(token, res.rows);
      if (userId && userId !== excludeUserId && !out.includes(userId)) out.push(userId);
    }
    return out;
  }

  /** First territory (creation order) whose criteria match the entity wins. */
  async function autoAssignTerritory(
    db: Queryable,
    tenantId: string,
    entityId: string,
  ): Promise<string | null> {
    const fields = new Map(
      (await listCurrentFields(db, tenantId, entityId)).map((f) => [f.field, f.value]),
    );
    const territories = await listTerritories(db, tenantId);
    for (const territory of territories) {
      const criteria = (Array.isArray(territory.criteria) ? territory.criteria : []) as TerritoryCriterion[];
      if (criteria.length === 0) continue;
      if (!matchesCriteria(fields, criteria)) continue;
      if (typeof fields.get("territoryId") !== "string") {
        await setField(db, {
          tenantId,
          entityId,
          field: "territoryId",
          value: territory.id,
          sourceId: "territory:auto-assign",
          confidence: 1,
          model: "territory/auto",
          promptVersion: "v1",
        });
      }
      if (typeof fields.get("ownerId") !== "string" || !fields.get("ownerId")) {
        let owner = territory.ownerId;
        if (!owner) {
          const repIds = await listTerritoryRepIds(db, tenantId, territory.id);
          owner = repIds[0] ?? null;
        }
        if (owner) {
          await setField(db, {
            tenantId,
            entityId,
            field: "ownerId",
            value: owner,
            sourceId: "territory:auto-assign",
            confidence: 1,
            model: "territory/auto",
            promptVersion: "v1",
          });
        }
      }
      return territory.id;
    }
    return null;
  }

  /** Open-case counts per candidate owner (current ownerId + non-terminal status). */
  async function countOpenCasesByOwner(
    db: Queryable,
    tenantId: string,
    userIds: string[],
  ): Promise<Map<string, number>> {
    if (userIds.length === 0) return new Map();
    const res = await db.query<{ owner_id: string; n: string }>(
      `SELECT o.value #>> '{}' AS owner_id, count(*)::text AS n
       FROM entity_fields o
       JOIN entities e ON e.id = o.entity_id AND e.entity_type = 'case'
       JOIN entity_fields s ON s.entity_id = e.id AND s.field = 'status' AND s.tenant_id = e.tenant_id
       WHERE o.tenant_id = $1 AND o.field = 'ownerId' AND o.value #>> '{}' = ANY($2::text[])
         AND NOT EXISTS (
           SELECT 1 FROM entity_fields newer
           WHERE newer.tenant_id = o.tenant_id AND newer.entity_id = o.entity_id
             AND newer.field = o.field AND newer.supersedes = o.id
         )
         AND NOT EXISTS (
           SELECT 1 FROM entity_fields newer
           WHERE newer.tenant_id = s.tenant_id AND newer.entity_id = s.entity_id
             AND newer.field = s.field AND newer.supersedes = s.id
         )
         AND s.value #>> '{}' NOT IN ('resolved', 'closed')
       GROUP BY 1`,
      [tenantId, userIds],
    );
    return new Map(res.rows.map((r) => [r.owner_id, Number(r.n)]));
  }

  /** Evaluate assignment rules for a new case; stamp owner/queue and open the SLA clock. */
  async function assignCaseOmnichannel(
    db: Queryable,
    tenantId: string,
    caseId: string,
    caseCreatedAt: string,
    fields: Map<string, unknown>,
  ): Promise<{ queueId: string | null; ownerId: string | null; ruleId: string | null }> {
    const rules = await listAssignmentRules(db, tenantId);
    let queueId: string | null = null;
    let ownerId: string | null = null;
    let ruleId: string | null = null;
    for (const rule of rules) {
      const matched = caseConditionMatches(fields, {
        field: rule.conditionField,
        op: rule.conditionOp,
        value: rule.conditionValue,
      });
      if (!matched) continue;
      ruleId = rule.id;
      queueId = rule.queueId;
      if (rule.assigneeType === "user") {
        ownerId = rule.assigneeUserId;
      } else if (rule.assigneeType === "round_robin" && rule.roundRobinUserIds.length > 0) {
        const idx = rule.roundRobinCursor % rule.roundRobinUserIds.length;
        ownerId = rule.roundRobinUserIds[idx] ?? null;
        await advanceRoundRobinCursor(db, tenantId, rule.id, rule.roundRobinCursor + 1);
      } else if (rule.assigneeType === "least_busy" && rule.roundRobinUserIds.length > 0) {
        const counts = await countOpenCasesByOwner(db, tenantId, rule.roundRobinUserIds);
        ownerId = rule.roundRobinUserIds.reduce(
          (best, uid) => ((counts.get(uid) ?? 0) < (counts.get(best) ?? 0) ? uid : best),
          rule.roundRobinUserIds[0]!,
        );
      } else if (rule.assigneeType === "skill") {
        // Skill routing: candidates are users tagged with the queue's type
        // as a skill (e.g. billing queue -> users with the "billing" skill).
        const skillQueue = await getCaseQueue(db, tenantId, rule.queueId);
        const skillName = skillQueue?.type ?? rule.conditionValue;
        const skillUsers = await db.query<{ id: string }>(
          "SELECT id FROM users WHERE tenant_id = $1 AND $2 = ANY(skills) ORDER BY created_at ASC",
          [tenantId, skillName],
        );
        const candidates = skillUsers.rows.map((r) => r.id);
        if (candidates.length > 0) {
          const counts = await countOpenCasesByOwner(db, tenantId, candidates);
          ownerId = candidates.reduce(
            (best, uid) => ((counts.get(uid) ?? 0) < (counts.get(best) ?? 0) ? uid : best),
            candidates[0]!,
          );
        }
      }
      break;
    }
    const queues = await listCaseQueues(db, tenantId);
    const queue =
      (queueId ? queues.find((q) => q.id === queueId) : undefined) ??
      queues.find((q) => q.isDefault) ??
      queues[0] ??
      null;
    if (queue && !queueId) queueId = queue.id;
    const base = { tenantId, entityId: caseId, sourceId: "omnichannel:auto-assign", confidence: 1, model: "omnichannel/auto", promptVersion: "v1" };
    if (queueId) await setField(db, { ...base, field: "queueId", value: queueId });
    if (ownerId) await setField(db, { ...base, field: "ownerId", value: ownerId });
    const created = new Date(caseCreatedAt);
    const { firstResponseDue, resolutionDue } = slaDueTimes(
      Number.isNaN(created.getTime()) ? new Date() : created,
      queue?.firstResponseHours ?? 4,
      queue?.resolutionHours ?? 24,
    );
    await createSlaRecord(db, {
      tenantId,
      caseId,
      queueId,
      firstResponseDue,
      resolutionDue,
    });
    return { queueId, ownerId, ruleId };
  }

  async function portalPersonByEmail(
    db: Queryable,
    tenantId: string,
    email: string,
  ): Promise<{ entity: EntityRecord; fields: Map<string, unknown> } | null> {
    const personId = await findEntityIdByFieldValue(db, tenantId, "person", "email", email);
    if (!personId) return null;
    const entity = await getEntity(db, tenantId, personId);
    if (!entity || entity.entityType !== "person") return null;
    const fields = new Map(
      (await listCurrentFields(db, tenantId, personId)).map((f) => [f.field, f.value]),
    );
    return { entity, fields };
  }

  async function portalQuoteVisibleTo(
    db: Queryable,
    tenantId: string,
    quoteFields: Map<string, unknown>,
    email: string,
  ): Promise<boolean> {
    const direct = quoteFields.get("contactEmail");
    if (typeof direct === "string" && direct.toLowerCase() === email) return true;
    const dealId = quoteFields.get("dealId");
    if (typeof dealId === "string") {
      const dealFields = new Map(
        (await listCurrentFields(db, tenantId, dealId)).map((f) => [f.field, f.value]),
      );
      const dealEmail = dealFields.get("contactEmail");
      if (typeof dealEmail === "string" && dealEmail.toLowerCase() === email) return true;
    }
    return false;
  }

  async function portalDocumentVisibleTo(
    db: Queryable,
    tenantId: string,
    docFields: Map<string, unknown>,
    email: string,
  ): Promise<boolean> {
    const direct = docFields.get("contactEmail");
    if (typeof direct === "string" && direct.toLowerCase() === email) return true;
    const dealId = docFields.get("dealId");
    if (typeof dealId === "string") {
      const dealFields = new Map(
        (await listCurrentFields(db, tenantId, dealId)).map((f) => [f.field, f.value]),
      );
      const dealEmail = dealFields.get("contactEmail");
      if (typeof dealEmail === "string" && dealEmail.toLowerCase() === email) return true;
    }
    const accountId = docFields.get("accountId");
    if (typeof accountId === "string") {
      const peopleFields = await currentFieldsForType(db, tenantId, "person", ["email", "accountId"]);
      for (const fields of peopleFields.values()) {
        if (fields.get("accountId") !== accountId) continue;
        const personEmail = fields.get("email");
        if (typeof personEmail === "string" && personEmail.toLowerCase() === email) return true;
      }
    }
    return false;
  }

  /* ---------------- Vendor/partner portal auth + Einstein helpers ---------------- */

  const unauthorized = (message: string) =>
    Object.assign(new Error(message), { statusCode: 401 });

  async function getVendorAuth(req: FastifyRequest) {
    const token = bearerToken(req.headers.authorization);
    if (!token) throw unauthorized("vendor token required");
    const claims = verifyPortalToken(token, "vendor");
    if (!claims) throw unauthorized("invalid or expired vendor token");
    return withTenant(pool, claims.tenantId, async (db) => {
      const session = await findVendorSession(db, claims.tenantId, hashPortalToken(token));
      if (!session || new Date(session.expiresAt).getTime() <= Date.now()) {
        throw unauthorized("vendor session expired");
      }
      const vendor = await getVendorUser(db, claims.tenantId, session.vendorUserId);
      if (!vendor || vendor.id !== claims.sub || vendor.status !== "active") {
        throw unauthorized("vendor account is not active");
      }
      return { tenantId: claims.tenantId, vendor, token };
    });
  }

  async function getPartnerAuth(req: FastifyRequest) {
    const token = bearerToken(req.headers.authorization);
    if (!token) throw unauthorized("partner token required");
    const claims = verifyPortalToken(token, "partner");
    if (!claims) throw unauthorized("invalid or expired partner token");
    return withTenant(pool, claims.tenantId, async (db) => {
      const session = await findPartnerSession(db, claims.tenantId, hashPortalToken(token));
      if (!session || new Date(session.expiresAt).getTime() <= Date.now()) {
        throw unauthorized("partner session expired");
      }
      const partner = await getPartner(db, claims.tenantId, session.partnerId);
      if (!partner || partner.id !== claims.sub || partner.status !== "active") {
        throw unauthorized("partner account is not active");
      }
      return { tenantId: claims.tenantId, partner, token };
    });
  }

  async function getCustomerAuth(req: FastifyRequest) {
    const token = bearerToken(req.headers.authorization);
    if (!token) throw unauthorized("customer portal token required");
    const claims = verifyPortalToken(token, "portal");
    if (!claims) throw unauthorized("invalid or expired customer portal token");
    return withTenant(pool, claims.tenantId, async (db) => {
      const session = await findPortalSession(db, claims.tenantId, hashPortalToken(token));
      if (!session || new Date(session.expiresAt).getTime() <= Date.now()) {
        throw unauthorized("customer portal session expired");
      }
      const portalUser = await getPortalUser(db, claims.tenantId, session.portalUserId);
      if (!portalUser || portalUser.id !== claims.sub || portalUser.status !== "active") {
        throw unauthorized("customer portal account is not active");
      }
      return { tenantId: claims.tenantId, portalUser, token };
    });
  }

  /** Session identity for customer-portal data APIs (falls back to legacy email params). */
  async function resolvePortalIdentity(
    req: FastifyRequest,
  ): Promise<{ tenantId: string; email: string } | null> {
    const token = bearerToken(req.headers.authorization);
    if (!token) return null;
    try {
      const auth = await getCustomerAuth(req);
      return { tenantId: auth.tenantId, email: auth.portalUser.email.toLowerCase() };
    } catch {
      return null;
    }
  }

  /**
   * Restrictive record ACL: when a record carries securityGroupId, only
   * admins, group members, and the record owner may read its detail.
   * Records without a group are unrestricted (additive shares unchanged).
   */
  async function assertRecordReadable(
    db: Queryable,
    tenantId: string,
    ctx: RequestContext,
    fields: Map<string, unknown>,
  ): Promise<void> {
    if (ctx.roles.includes("admin")) return;
    const groupId = fields.get("securityGroupId");
    if (typeof groupId !== "string" || !groupId) return;
    const ownerId = fields.get("ownerId");
    if (ctx.userId && ownerId === ctx.userId) return;
    if (ctx.userId && (await isUserInGroup(db, tenantId, groupId, ctx.userId))) return;
    throw Object.assign(new Error("record is restricted to a security group"), {
      statusCode: 403,
    });
  }

  function fieldNum(fields: Map<string, unknown>, key: string): number | null {
    const v = fields.get(key);
    if (typeof v === "number" && Number.isFinite(v)) return v;
    if (typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v))) return Number(v);
    return null;
  }

  async function computeLeadScore(db: Queryable, tenantId: string, leadId: string) {
    const entity = await getEntity(db, tenantId, leadId);
    if (!entity || entity.entityType !== "lead") return null;
    const fields = new Map(
      (await listCurrentFields(db, tenantId, leadId)).map((f) => [f.field, f.value]),
    );
    const email = typeof fields.get("email") === "string" ? (fields.get("email") as string) : null;
    const { score, factors } = scoreLead({
      company: typeof fields.get("company") === "string" ? (fields.get("company") as string) : null,
      companySize: fieldNum(fields, "companySize"),
      headcount: fieldNum(fields, "headcount"),
      annualRevenueUsd: fieldNum(fields, "annualRevenueUsd"),
      industry: typeof fields.get("industry") === "string" ? (fields.get("industry") as string) : null,
      source: typeof fields.get("source") === "string" ? (fields.get("source") as string) : null,
      email,
      daysSinceReply: fieldNum(fields, "daysSinceReply"),
      activitiesLast14d: fieldNum(fields, "activitiesLast14d"),
      hasChampion: fields.get("hasChampion") === true,
    });
    return createAiScore(db, {
      tenantId,
      entityType: "lead",
      entityId: leadId,
      scoreType: "lead_score",
      score,
      factors: { factors },
    });
  }

  async function dealEinsteinContext(
    db: Queryable,
    tenantId: string,
    dealId: string,
  ): Promise<{ deal: EntityRecord; fields: Map<string, unknown>; activitiesLast14d: number } | null> {
    const deal = await getEntity(db, tenantId, dealId);
    if (!deal || deal.entityType !== "deal") return null;
    const fields = new Map(
      (await listCurrentFields(db, tenantId, dealId)).map((f) => [f.field, f.value]),
    );
    const fieldActs = fieldNum(fields, "activitiesLast14d");
    let activitiesLast14d = fieldActs ?? 0;
    if (fieldActs === null) {
      const accountId = fields.get("accountId");
      if (typeof accountId === "string") {
        const stats = await activityStatsByAccount(db, tenantId);
        activitiesLast14d = stats.get(accountId)?.last14d ?? 0;
      }
    }
    return { deal, fields, activitiesLast14d };
  }

  async function computeWinProbability(db: Queryable, tenantId: string, dealId: string) {
    const loaded = await dealEinsteinContext(db, tenantId, dealId);
    if (!loaded) return null;
    const { ctx } = dealContextFromFields(loaded.deal, loaded.fields);
    const scored = scoreDeal({
      stage: ctx.stage,
      amountUsd: ctx.amountUsd ?? null,
      daysSinceActivity: ctx.daysSinceReply,
      activitiesLast14d: loaded.activitiesLast14d,
      hasChampion: ctx.hasChampion,
      competitorMentioned: ctx.competitorMentioned,
      replies: fieldNum(loaded.fields, "replies") ?? 0,
    });
    const factors = [
      { key: "stage", label: "Stage", detail: ctx.stage },
      { key: "amount", label: "Amount", detail: ctx.amountUsd === null || ctx.amountUsd === undefined ? "not set" : `$${ctx.amountUsd}` },
      { key: "champion", label: "Champion", detail: ctx.hasChampion ? "identified" : "not identified" },
      { key: "competitor", label: "Competitor", detail: ctx.competitorMentioned ? "mentioned" : "not mentioned" },
      { key: "engagement", label: "Engagement", detail: `${loaded.activitiesLast14d} activities in 14 days, ${ctx.daysSinceReply} days since reply` },
      { key: "model", label: "Model", detail: `winProbability ${scored.winProbability}, risk ${scored.risk}, confidence ${scored.confidence}` },
    ];
    return createAiScore(db, {
      tenantId,
      entityType: "deal",
      entityId: dealId,
      scoreType: "win_probability",
      score: Math.round(scored.winProbability * 100),
      factors: { factors, risk: scored.risk, engagementDecay: scored.engagementDecay },
    });
  }

  async function computeNextBestAction(db: Queryable, tenantId: string, dealId: string) {
    const loaded = await dealEinsteinContext(db, tenantId, dealId);
    if (!loaded) return null;
    const { ctx } = dealContextFromFields(loaded.deal, loaded.fields);
    const result = rankNextBestAction(ctx);
    if (!result) return null;
    return createAiScore(db, {
      tenantId,
      entityType: "deal",
      entityId: dealId,
      scoreType: "next_best_action",
      score: result.score,
      factors: result,
    });
  }

  /** Issue a rotating refresh token (plaintext returned once, hash stored). */
  async function issueRefreshToken(tenantId: string, userId: string): Promise<string> {
    const plaintext = randomBytes(32).toString("hex");
    await createRefreshToken(adminPool, {
      tenantId,
      userId,
      tokenHash: createHash("sha256").update(plaintext).digest("hex"),
      expiresAt: new Date(Date.now() + 30 * 86_400_000),
    });
    return plaintext;
  }

  /** Shared portal login completion: MFA challenge or full session token. */
  async function issuePortalSession(
    db: Queryable,
    tenantId: string,
    kind: "vendor" | "partner" | "portal",
    subjectId: string,
  ): Promise<string> {
    const token = signPortalToken({ sub: subjectId, tenantId, kind });
    const expiresAt = new Date(Date.now() + 8 * 3600 * 1000);
    if (kind === "vendor") {
      await createVendorSession(db, { tenantId, vendorUserId: subjectId, tokenHash: hashPortalToken(token), expiresAt });
    } else if (kind === "partner") {
      await createPartnerSession(db, { tenantId, partnerId: subjectId, tokenHash: hashPortalToken(token), expiresAt });
    } else {
      await createPortalSession(db, { tenantId, portalUserId: subjectId, tokenHash: hashPortalToken(token), expiresAt });
    }
    return token;
  }

  /** Match a TOTP code against counters step-1..step+1; returns step or null. */
  function totpStepFor(secret: string, code: string): number | null {
    const clean = String(code || "").replace(/\s+/g, "");
    if (!/^\d{6}$/.test(clean)) return null;
    const step = Math.floor(Date.now() / 30_000);
    for (const candidate of [step - 1, step, step + 1]) {
      if (totpCode(secret, candidate) === clean) return candidate;
    }
    return null;
  }

  /** Send a portal security email (verification/reset); never throws to caller. */
  async function sendPortalSecurityEmail(kind: "vendor" | "partner" | "portal", email: string, subject: string, link: string): Promise<void> {
    try {
      await sendExternalEmail(
        email,
        subject,
        `Hello,\n\nUse this link within the hour:\n${link}\n\nIf you did not request this, ignore this email.`,
      );
    } catch (err) {
      console.error(`[portal-${kind}] security email failed for ${email}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  /** Find-or-create a CRM user from SSO claims (shared by OIDC + SAML). */
  async function provisionSsoUser(
    tenantId: string,
    email: string,
    roles: string[],
  ): Promise<{ id: string; roles: string[]; tokenVersion: number } | { planLimit: true }> {
    const existing = await adminPool.query<{ id: string; roles: string[]; token_version: number }>(
      "SELECT id, roles, token_version FROM users WHERE tenant_id = $1 AND lower(email) = $2 LIMIT 1",
      [tenantId, email],
    );
    const found = existing.rows[0];
    if (found) return { id: found.id, roles: found.roles, tokenVersion: found.token_version };
    const { plan } = await tenantPlanRow(tenantId);
    const limit = planLimitsFor(plan).maxUsers;
    if (limit !== null) {
      const countRes = await adminPool.query<{ n: string }>(
        "SELECT count(*)::text AS n FROM users WHERE tenant_id = $1",
        [tenantId],
      );
      if (Number(countRes.rows[0]?.n ?? 0) >= limit) return { planLimit: true };
    }
    const created = await createUser(adminPool, {
      tenantId,
      email,
      passwordHash: await hashPassword(randomBytes(32).toString("hex")),
      roles,
    });
    return { id: created.id, roles: created.roles, tokenVersion: created.tokenVersion };
  }

  async function currentFieldsForType(
    db: Queryable,
    tenantId: string,
    type: string,
    wantedFields?: string[],
  ): Promise<Map<string, Map<string, unknown>>> {
    const params: unknown[] = [tenantId, type];
    let fieldFilter = "";
    if (wantedFields && wantedFields.length) {
      params.push(wantedFields);
      fieldFilter = ` AND ef.field = ANY($${params.length}::text[])`;
    }
    const res = await db.query<{
      entity_id: string;
      field: string;
      value: unknown;
    }>(
      `SELECT ef.entity_id, ef.field, ef.value
       FROM entity_fields ef
       JOIN entities e ON e.id = ef.entity_id
       WHERE ef.tenant_id = $1 AND e.entity_type = $2${fieldFilter}
         AND NOT EXISTS (
           SELECT 1 FROM entity_fields newer
           WHERE newer.tenant_id = ef.tenant_id
             AND newer.entity_id = ef.entity_id
             AND newer.field = ef.field
             AND newer.supersedes = ef.id
         )`,
      params,
    );
    const map = new Map<string, Map<string, unknown>>();
    for (const row of res.rows) {
      const inner = map.get(row.entity_id) ?? new Map<string, unknown>();
      inner.set(row.field, row.value);
      map.set(row.entity_id, inner);
    }
    return map;
  }

  async function activityStatsByAccount(
    db: Queryable,
    tenantId: string,
  ): Promise<Map<string, { lastAt: number; last14d: number }>> {
    const res = await db.query<{
      account_id: string;
      last_at: string;
      n14: string;
    }>(
      `SELECT a.value #>> '{}' AS account_id,
              max((r.value #>> '{}')::timestamptz)::text AS last_at,
              count(*) FILTER (
                WHERE (r.value #>> '{}')::timestamptz > now() - interval '14 days'
              )::text AS n14
       FROM entity_fields a
       JOIN entity_fields r
         ON r.entity_id = a.entity_id
        AND r.field = 'receivedAt'
        AND r.tenant_id = a.tenant_id
       JOIN entities e ON e.id = a.entity_id AND e.entity_type = 'activity'
       WHERE a.tenant_id = $1 AND a.field = 'accountId'
         AND NOT EXISTS (
           SELECT 1 FROM entity_fields n
           WHERE n.tenant_id = a.tenant_id AND n.entity_id = a.entity_id
             AND n.field = a.field AND n.supersedes = a.id
         )
         AND NOT EXISTS (
           SELECT 1 FROM entity_fields n
           WHERE n.tenant_id = r.tenant_id AND n.entity_id = r.entity_id
             AND n.field = r.field AND n.supersedes = r.id
         )
       GROUP BY 1`,
      [tenantId],
    );
    const map = new Map<string, { lastAt: number; last14d: number }>();
    for (const row of res.rows) {
      map.set(row.account_id, {
        lastAt: new Date(row.last_at).getTime(),
        last14d: Number(row.n14) || 0,
      });
    }
    return map;
  }

  function dealContextFromFields(
    deal: EntityRecord,
    fields: Map<string, unknown>,
  ): { ctx: DealContext; contactEmail: string | null } {
    const num = (v: unknown): number | null =>
      typeof v === "number" ? v : null;
    const ageDays = Math.max(
      0,
      Math.floor((Date.now() - new Date(deal.createdAt).getTime()) / 86_400_000),
    );
    const stageValue = fields.get("stage");
    const contactValue = fields.get("contactEmail");
    const renewalValue = fields.get("renewalDate");
    const renewalDaysUntil =
      typeof renewalValue === "string" && !Number.isNaN(new Date(renewalValue).getTime())
        ? Math.ceil((new Date(renewalValue).getTime() - Date.now()) / 86_400_000)
        : null;
    const churnValue = fields.get("churnRisk");
    return {
      ctx: {
        stage: typeof stageValue === "string" ? stageValue : "discovery",
        amountUsd: num(fields.get("amountUsd")),
        daysSinceReply: num(fields.get("daysSinceReply")) ?? ageDays,
        competitorMentioned: fields.get("competitorMentioned") === true,
        hasChampion: fields.get("hasChampion") === true,
        quoteSent: fields.get("quoteSent") === true,
        renewalDaysUntil,
        churnRisk: typeof churnValue === "string" ? churnValue : null,
      },
      contactEmail: typeof contactValue === "string" ? contactValue : null,
    };
  }

  const INBOX_TTL_MS = 60_000;

  async function ensureInboxFresh(
    db: Queryable,
    tenantId: string,
  ): Promise<void> {
    const latest = await latestSuggestionAt(db, tenantId);
    if (latest && Date.now() - latest.getTime() < INBOX_TTL_MS) return;
    const policyRes = await adminPool.query<{
      renewal_watch_days: number;
      churn_save_enabled: boolean;
      pack_id: string;
    }>(
      `SELECT renewal_watch_days, churn_save_enabled, pack_id FROM tenants WHERE id = $1`,
      [tenantId],
    );
    const policy = policyRes.rows[0];
    const tenantPack = policy?.pack_id ? getPack(policy.pack_id) : B2B_SAAS_PACK;
    const deals = await listEntities(db, tenantId, "deal");
    const fieldsByDeal = await currentFieldsForType(db, tenantId, "deal");
    const workflowRes = await db.query<{
      field: string;
      op: string;
      value: string | null;
      action_type: string;
      reason: string;
      entity_type: string;
      schedule: string;
    }>(
      `SELECT field, op, value, action_type, reason, entity_type, schedule
       FROM workflow_rules WHERE tenant_id = $1 AND enabled = true`,
      [tenantId],
    );
    const workflowRules: PackRule[] = workflowRes.rows.map((r) => ({
      action: r.action_type,
      reason: r.reason,
      weight: 0.65,
      when:
        r.op === "equals"
          ? { field: r.field, equals: r.value ?? "" }
          : r.op === "not_equals"
            ? { field: r.field, notEquals: r.value ?? "" }
            : r.op === "contains"
              ? { field: r.field, contains: r.value ?? "" }
              : r.op === "within_days"
                ? { field: r.field, withinDays: Number(r.value) || 0 }
                : r.op === "gte"
                  ? { field: r.field, gte: Number(r.value) || 0 }
                  : r.op === "lte"
                    ? { field: r.field, lte: Number(r.value) || 0 }
                    : { field: r.field, missing: true },
    }));
    // Incremental: after the first pass only recompute deals whose fields
    // changed (or that are new) since the last refresh.
    let changedIds: Set<string> | null = null;
    if (latest) {
      const changedRes = await db.query<{ id: string }>(
        `SELECT DISTINCT e.id FROM entities e
         WHERE e.tenant_id = $1 AND e.entity_type = 'deal'
           AND (
             e.created_at > $2
             OR EXISTS (
               SELECT 1 FROM entity_fields ef
               WHERE ef.tenant_id = e.tenant_id
                 AND ef.entity_id = e.id
                 AND ef.observed_at > $2
             )
           )`,
        [tenantId, latest],
      );
      changedIds = new Set(changedRes.rows.map((r) => r.id));
    }
    const rows: SuggestionRow[] = [];
    for (const deal of deals) {
      if (changedIds && !changedIds.has(deal.id)) continue;
      const { ctx, contactEmail } = dealContextFromFields(
        deal,
        fieldsByDeal.get(deal.id) ?? new Map(),
      );
      ctx.renewalWatchDays = policy?.renewal_watch_days ?? null;
      ctx.churnSaveEnabled = policy?.churn_save_enabled ?? null;
      for (const r of rankActions(ctx)) {
        rows.push({
          dealId: deal.id,
          actionType: r.type,
          reason: r.reason,
          score: r.score,
          stage: ctx.stage,
          amountUsd: ctx.amountUsd ?? null,
          contactEmail,
        });
      }
      for (const r of evaluatePackRules(
        fieldsByDeal.get(deal.id) ?? new Map(),
        tenantPack.suggestionRules,
      )) {
        rows.push({
          dealId: deal.id,
          actionType: r.type,
          reason: r.reason,
          score: r.weight,
          stage: ctx.stage,
          amountUsd: ctx.amountUsd ?? null,
          contactEmail,
        });
      }
      for (const r of evaluatePackRules(
        fieldsByDeal.get(deal.id) ?? new Map(),
        workflowRules,
      )) {
        rows.push({
          dealId: deal.id,
          actionType: r.type,
          reason: r.reason,
          score: r.weight,
          stage: ctx.stage,
          amountUsd: ctx.amountUsd ?? null,
          contactEmail,
        });
      }
    }
    if (changedIds) {
      await replaceSuggestionsForDeals(db, tenantId, [...changedIds], rows);
    } else {
      await replaceSuggestions(db, tenantId, rows);
    }
  }

  const uiField = (
    tenantId: string,
    entityId: string,
    field: string,
    value: unknown,
  ) => ({
    tenantId,
    entityId,
    field,
    value,
    sourceId: `ui:${entityId}`,
    confidence: 1,
    model: "ui/create",
    promptVersion: "v1",
  });

  // Token revocation: a user's token_version invalidates older JWTs (15s cache).
  const tokenVersionCache = new Map<string, { version: number; at: number }>();
  async function currentTokenVersion(userId: string): Promise<number | null> {
    const hit = tokenVersionCache.get(userId);
    if (hit && Date.now() - hit.at < 15_000) return hit.version;
    const res = await adminPool.query<{ token_version: number }>(
      `SELECT token_version FROM users WHERE id = $1`,
      [userId],
    );
    const version = res.rows[0]?.token_version ?? null;
    if (version !== null) tokenVersionCache.set(userId, { version, at: Date.now() });
    return version;
  }

  app.addHook("preHandler", async (req) => {
    const routePath = req.url.split("?")[0] ?? req.url;
    if (
      routePath === "/health" ||
      routePath === "/metrics" ||
      routePath === "/" ||
      routePath === "/login" ||
      routePath === "/app" ||
      routePath === "/api/v1/auth/login" ||
      routePath === "/api/v1/auth/request-reset" ||
      routePath === "/api/v1/auth/reset" ||
      routePath === "/api/v1/auth/signup" ||
      routePath === "/unsubscribe" ||
      routePath === "/api/v1/unsubscribe" ||
      routePath.startsWith("/api/v1/webhooks/") ||
      routePath === "/api/v1/integrations/slack/commands" ||
      routePath === "/manifest.webmanifest" ||
      routePath === "/sw.js" ||
      routePath === "/icon.svg" ||
      routePath === "/vendor-portal" ||
      routePath === "/partner-portal" ||
      routePath.startsWith("/api/v1/vendor/") ||
      routePath.startsWith("/api/v1/partner/") ||
      routePath.startsWith("/api/v1/auth/sso/") ||
      routePath === "/api/v1/auth/refresh" ||
      routePath === "/api/v1/auth/logout" ||
      routePath.startsWith("/api/v1/auth/saml/") ||
      routePath.startsWith("/api/v1/integrations/sync/") ||
      routePath === "/live-chat" ||
      routePath.startsWith("/api/v1/omnichannel/inbound/") ||
      routePath.startsWith("/api/v1/omnichannel/livechat/") ||
      routePath.startsWith("/portal") ||
      routePath.startsWith("/api/v1/portal/")
    ) {
      return;
    }
    const token = bearerToken(req.headers.authorization);
    if (token) {
      const ctx = await verifyAccessToken(token);
      if (ctx.userId) {
        const current = await currentTokenVersion(ctx.userId);
        if (current !== null && (ctx.tokenVersion ?? 0) < current) {
          throw new AuthError("session revoked; sign in again");
        }
      }
      req.ctx = ctx;
      return;
    }
    // Dev fallback: identity headers. Off in production unless explicitly enabled.
    const devHeadersEnabled =
      process.env.AUTH_DEV_HEADERS === "true" ||
      (process.env.AUTH_DEV_HEADERS !== "false" &&
        process.env.NODE_ENV !== "production");
    if (devHeadersEnabled) {
      req.ctx = resolveContext(req.headers);
      return;
    }
    throw new AuthError("unauthorized");
  });

  // Small per-process read cache: repeated GETs within the TTL skip the DB
  // aggregation entirely. Any write request clears it, so a read that follows
  // a write is always fresh; only idle re-reads are served from memory.
  const READ_CACHE_TTL_MS = 3000;
  const READ_CACHE_MAX = 500;
  const readCache = new Map<string, { at: number; payload: string }>();
  const readCacheKey = (req: FastifyRequest): string | null => {
    const ctx = req.ctx;
    if (!ctx?.tenantId) return null;
    return ctx.tenantId + ":" + (ctx.userId ?? "") + ":" + req.url;
  };
  app.addHook("preHandler", async (req, reply) => {
    if (req.method !== "GET") {
      readCache.clear();
      return;
    }
    if (!req.url.startsWith("/api/v1/")) return;
    const key = readCacheKey(req);
    if (!key) return;
    const hit = readCache.get(key);
    if (hit && Date.now() - hit.at < READ_CACHE_TTL_MS) {
      (req as FastifyRequest & { readCacheHit?: boolean }).readCacheHit = true;
      reply.header("x-cache", "hit").type("application/json").send(hit.payload);
    }
  });
  app.addHook("onSend", async (req, reply, payload) => {
    if (
      req.method === "GET" &&
      reply.statusCode === 200 &&
      req.url.startsWith("/api/v1/") &&
      !(req as FastifyRequest & { readCacheHit?: boolean }).readCacheHit &&
      typeof payload === "string"
    ) {
      const key = readCacheKey(req);
      if (key) {
        if (readCache.size >= READ_CACHE_MAX) {
          const oldest = readCache.keys().next().value;
          if (oldest !== undefined) readCache.delete(oldest);
        }
        readCache.set(key, { at: Date.now(), payload });
      }
    }
    return payload;
  });
  app.setErrorHandler((error, req, reply) => {
    const statusCode =
      (error as { statusCode?: number }).statusCode ?? 500;
    const message = error instanceof Error ? error.message : "internal error";
    if (statusCode >= 500) req.log.error(error);
    reply.status(statusCode).send({
      error:
        statusCode === 400
          ? "bad_request"
          : statusCode === 401
            ? "unauthorized"
            : statusCode === 403
              ? "forbidden"
              : statusCode === 404
                ? "not_found"
                : statusCode === 409
                  ? "conflict"
                  : statusCode === 429
                    ? "too_many_requests"
                    : "internal_error",
      message,
    });
  });

  app.addHook("onSend", async (_req, reply, payload) => {
    for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
      reply.header(name, value);
    }
    return payload;
  });

  // Per-process login throttling: lock an email+IP key after repeated failures.
  // Toggle: LOGIN_LOCKOUT_ENABLED env (default on) + admin endpoint flips at runtime.
  let loginLockoutEnabled = process.env.LOGIN_LOCKOUT_ENABLED !== "false";
  const requireAdmin = (ctx: RequestContext): void => {
    if (!ctx.roles.includes("admin")) {
      throw Object.assign(new Error("admin role required"), {
        statusCode: 403,
      });
    }
  };

  app.get("/api/v1/admin/settings/login-lockout", async (req) => {
    requireAdmin(req.ctx);
    return { enabled: loginLockoutEnabled };
  });

  app.put("/api/v1/admin/settings/login-lockout", async (req, reply) => {
    requireAdmin(req.ctx);
    const body = (req.body ?? {}) as { enabled?: unknown };
    if (typeof body.enabled !== "boolean") {
      return reply.status(400).send({
        error: "bad_request",
        message: "enabled (boolean) is required",
      });
    }
    loginLockoutEnabled = body.enabled;
    if (!loginLockoutEnabled) {
      await adminPool.query("DELETE FROM login_attempts");
    }
    return { enabled: loginLockoutEnabled };
  });

  app.get("/api/v1/war-room", async (req) => {
    const tenantId = req.ctx.tenantId;
    return withTenant(pool, tenantId, async (db) => {
      const [deals, dealFields, accounts, accountFields, usersRes, actionRes] =
        await Promise.all([
          listEntities(db, tenantId, "deal"),
          currentFieldsForType(db, tenantId, "deal", ["stage", "amountUsd", "accountId", "renewalDate", "churnRisk", "mrrUsd", "planTier", "daysSinceReply", "hasChampion"]),
          listEntities(db, tenantId, "account"),
          currentFieldsForType(db, tenantId, "account", ["ownerId"]),
          db.query<{ id: string; email: string }>(
            `SELECT id, email FROM users WHERE tenant_id = $1`,
            [tenantId],
          ),
          db.query<{ target_entity_id: string }>(
            `SELECT DISTINCT target_entity_id FROM actions
             WHERE tenant_id = $1 AND status = 'proposed'
               AND target_entity_id IS NOT NULL`,
            [tenantId],
          ),
        ]);
      const userEmail = new Map(usersRes.rows.map((r) => [r.id, r.email]));
      const accountNames = new Map(accounts.map((a) => [a.id, a.name]));
      const awaiting = new Set(actionRes.rows.map((r) => r.target_entity_id));
      const now = Date.now();
      interface Renewal {
        dealId: string;
        dealName: string | null;
        accountId: string | null;
        accountName: string | null;
        ownerEmail: string | null;
        stage: string;
        renewalDate: string;
        daysUntil: number;
        arrUsd: number;
        churnRisk: string | null;
        planTier: string | null;
        daysSinceReply: number | null;
        pendingApproval: boolean;
        blocker: string | null;
        status: string;
      }
      const renewals: Renewal[] = [];
      for (const deal of deals) {
        const f = dealFields.get(deal.id);
        if (!f) continue;
        const stage =
          typeof f.get("stage") === "string"
            ? (f.get("stage") as string)
            : "discovery";
        if (stage === "closed") continue;
        const renewalRaw = f.get("renewalDate");
        const renewalMs =
          typeof renewalRaw === "string" ? new Date(renewalRaw).getTime() : NaN;
        if (Number.isNaN(renewalMs)) continue;
        const daysUntil = Math.ceil((renewalMs - now) / 86_400_000);
        if (daysUntil < -30 || daysUntil > 90) continue;
        const accountId =
          typeof f.get("accountId") === "string"
            ? (f.get("accountId") as string)
            : null;
        const ownerId = accountId
          ? accountFields.get(accountId)?.get("ownerId")
          : undefined;
        const amount = Number(f.get("amountUsd") ?? 0) || 0;
        const mrr =
          typeof f.get("mrrUsd") === "number"
            ? (f.get("mrrUsd") as number)
            : null;
        const churnRisk =
          typeof f.get("churnRisk") === "string"
            ? (f.get("churnRisk") as string)
            : null;
        const daysSinceReply =
          typeof f.get("daysSinceReply") === "number"
            ? (f.get("daysSinceReply") as number)
            : null;
        const pendingApproval =
          awaiting.has(deal.id) ||
          (accountId !== null && awaiting.has(accountId));
        const blocker = pendingApproval
          ? "Approval pending in Deal Desk"
          : churnRisk === "high"
            ? "High churn risk flagged"
            : daysSinceReply !== null && daysSinceReply > 14
              ? "No reply for " + daysSinceReply + " days"
              : f.get("hasChampion") !== true
                ? "No champion identified"
                : null;
        const atRisk =
          churnRisk === "high" ||
          pendingApproval ||
          (daysSinceReply !== null && daysSinceReply > 14) ||
          blocker === "No champion identified";
        renewals.push({
          dealId: deal.id,
          dealName: deal.name,
          accountId,
          accountName: accountId ? (accountNames.get(accountId) ?? null) : null,
          ownerEmail:
            typeof ownerId === "string" ? (userEmail.get(ownerId) ?? null) : null,
          stage,
          renewalDate: new Date(renewalMs).toISOString(),
          daysUntil,
          arrUsd: Math.round(mrr !== null ? mrr * 12 : amount),
          churnRisk,
          planTier:
            typeof f.get("planTier") === "string"
              ? (f.get("planTier") as string)
              : null,
          daysSinceReply,
          pendingApproval,
          blocker,
          status: atRisk ? "At Risk" : "On Track",
        });
      }
      renewals.sort((a, b) => a.daysUntil - b.daysUntil);
      const windowUsd = renewals.reduce((s, r) => s + r.arrUsd, 0);
      const onTrackUsd = renewals
        .filter((r) => r.status === "On Track")
        .reduce((s, r) => s + r.arrUsd, 0);
      const atRiskUsd = renewals
        .filter((r) => r.status === "At Risk")
        .reduce((s, r) => s + r.arrUsd, 0);
      const openBlockers = renewals.filter((r) => r.blocker !== null).length;
      const nowDate = new Date();
      const quarterEnd = new Date(
        Date.UTC(
          nowDate.getUTCFullYear(),
          Math.floor(nowDate.getUTCMonth() / 3) * 3 + 3,
          1,
        ),
      );
      const daysLeftInQuarter = Math.max(
        0,
        Math.ceil((quarterEnd.getTime() - now) / 86_400_000),
      );
      return {
        windowDays: 90,
        daysLeftInQuarter,
        quarterEnd: quarterEnd.toISOString(),
        renewals,
        kpis: { windowUsd, onTrackUsd, atRiskUsd, openBlockers },
      };
    });
  });

  app.get("/api/v1/meta/deal-desk", async (req) => {
    const tenantId = req.ctx.tenantId;
    const res = await adminPool.query<{
      renewal_watch_days: number;
      churn_save_enabled: boolean;
    }>(
      `SELECT renewal_watch_days, churn_save_enabled FROM tenants WHERE id = $1`,
      [tenantId],
    );
    const policy = res.rows[0];
    return {
      pack: { id: B2B_SAAS_PACK.id, name: B2B_SAAS_PACK.name },
      discountMatrix: B2B_SAAS_PACK.discountMatrix ?? [],
      quoteThresholdUsd: QUOTE_APPROVAL_THRESHOLD_USD,
      discountThresholdPct: DISCOUNT_APPROVAL_THRESHOLD_PCT,
      renewalWatchDays: policy?.renewal_watch_days ?? RENEWAL_WATCH_DAYS,
      churnSaveEnabled: policy?.churn_save_enabled ?? true,
    };
  });

  app.put("/api/v1/admin/policy", async (req, reply) => {
    requireAdmin(req.ctx);
    const body = (req.body ?? {}) as {
      renewalWatchDays?: unknown;
      churnSaveEnabled?: unknown;
    };
    const days =
      typeof body.renewalWatchDays === "number" &&
      Number.isFinite(body.renewalWatchDays)
        ? Math.min(365, Math.max(1, Math.round(body.renewalWatchDays)))
        : undefined;
    const churn =
      typeof body.churnSaveEnabled === "boolean"
        ? body.churnSaveEnabled
        : undefined;
    if (days === undefined && churn === undefined) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "nothing to update" });
    }
    await adminPool.query(
      `UPDATE tenants SET renewal_watch_days = COALESCE($1, renewal_watch_days),
         churn_save_enabled = COALESCE($2, churn_save_enabled)
       WHERE id = $3`,
      [days ?? null, churn ?? null, req.ctx.tenantId],
    );
    return {
      renewalWatchDays: days,
      churnSaveEnabled: churn,
    };
  });
  app.get("/api/v1/localization", async (req) => {
    const tenantId = req.ctx.tenantId;
    const res = await adminPool.query<{ locale: string }>(
      `SELECT locale FROM tenants WHERE id = $1`,
      [tenantId],
    );
    const current = res.rows[0]?.locale ?? "MY";
    return {
      current,
      profile: ASEAN_LOCALES.find((l) => l.country === current) ?? ASEAN_LOCALES[0],
      locales: ASEAN_LOCALES,
      currencyNote:
        "Amounts are stored in USD; the locale controls number, date, and time formatting.",
    };
  });

  app.put("/api/v1/admin/locale", async (req, reply) => {
    requireAdmin(req.ctx);
    const body = (req.body ?? {}) as { country?: unknown };
    const country =
      typeof body.country === "string" ? body.country.toUpperCase() : "";
    const profile = ASEAN_LOCALES.find((l) => l.country === country);
    if (!profile) {
      return reply.status(400).send({
        error: "bad_request",
        message:
          "country must be one of: " + ASEAN_LOCALES.map((l) => l.country).join(", "),
      });
    }
    await adminPool.query(`UPDATE tenants SET locale = $1 WHERE id = $2`, [
      profile.country,
      req.ctx.tenantId,
    ]);
    return { current: profile.country, profile };
  });

  app.get("/api/v1/admin/quotas", async (req) => {
    requireAdmin(req.ctx);
    const tenantId = req.ctx.tenantId;
    const res = await withTenant(pool, tenantId, (db) =>
      db.query<{ id: string; email: string; quota_usd: string | null }>(
        `SELECT id, email, quota_usd FROM users WHERE tenant_id = $1 ORDER BY email`,
        [tenantId],
      ),
    );
    return {
      quotas: res.rows.map((r) => ({
        userId: r.id,
        email: r.email,
        quotaUsd: r.quota_usd === null ? null : Number(r.quota_usd),
      })),
    };
  });

  app.put("/api/v1/admin/quotas", async (req, reply) => {
    requireAdmin(req.ctx);
    const body = (req.body ?? {}) as { userId?: unknown; quotaUsd?: unknown };
    if (typeof body.userId !== "string" || !TenantId.safeParse(body.userId).success) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "valid userId is required" });
    }
    const quotaUsd =
      body.quotaUsd === null
        ? null
        : typeof body.quotaUsd === "number" &&
            Number.isFinite(body.quotaUsd) &&
            body.quotaUsd >= 0
          ? body.quotaUsd
          : undefined;
    if (quotaUsd === undefined) {
      return reply.status(400).send({
        error: "bad_request",
        message: "quotaUsd must be a non-negative number or null",
      });
    }
    const tenantId = req.ctx.tenantId;
    const updated = await withTenant(pool, tenantId, (db) =>
      db.query(
        `UPDATE users SET quota_usd = $1 WHERE tenant_id = $2 AND id = $3`,
        [quotaUsd, tenantId, body.userId],
      ),
    );
    if (updated.rowCount === 0) {
      return reply
        .status(404)
        .send({ error: "not_found", message: "user not found" });
    }
    return { userId: body.userId, quotaUsd };
  });

  app.get("/api/v1/reports/digest", async (req) => {
    const tenantId = req.ctx.tenantId;
    const userId = req.ctx.userId;
    if (!userId) return { schedule: null };
    const res = await withTenant(pool, tenantId, (db) =>
      db.query<{ frequency: string; last_sent_at: string | null }>(
        `SELECT frequency, last_sent_at::text FROM digest_schedules
         WHERE tenant_id = $1 AND user_id = $2`,
        [tenantId, userId],
      ),
    );
    const row = res.rows[0];
    return {
      schedule: row
        ? { frequency: row.frequency, lastSentAt: row.last_sent_at }
        : null,
    };
  });

  app.put("/api/v1/reports/digest", async (req, reply) => {
    const body = (req.body ?? {}) as { frequency?: unknown };
    if (body.frequency !== "daily" && body.frequency !== "weekly") {
      return reply.status(400).send({
        error: "bad_request",
        message: "frequency must be daily or weekly",
      });
    }
    const tenantId = req.ctx.tenantId;
    const userId = req.ctx.userId;
    if (!userId) {
      return reply
        .status(401)
        .send({ error: "unauthorized", message: "user required" });
    }
    await withTenant(pool, tenantId, (db) =>
      db.query(
        `INSERT INTO digest_schedules (tenant_id, user_id, frequency, last_sent_at)
         VALUES ($1, $2, $3, now())
         ON CONFLICT (tenant_id, user_id)
         DO UPDATE SET frequency = EXCLUDED.frequency`,
        [tenantId, userId, body.frequency],
      ),
    );
    return { schedule: { frequency: body.frequency } };
  });

  app.delete("/api/v1/reports/digest", async (req) => {
    const tenantId = req.ctx.tenantId;
    const userId = req.ctx.userId;
    if (!userId) return { deleted: false };
    const res = await withTenant(pool, tenantId, (db) =>
      db.query(
        `DELETE FROM digest_schedules WHERE tenant_id = $1 AND user_id = $2`,
        [tenantId, userId],
      ),
    );
    return { deleted: (res.rowCount ?? 0) > 0 };
  });

  // Process-level request metrics (no tenant data): counts, errors, latency.
  const metrics = {
    requests: 0,
    errors: 0,
    totalMs: 0,
    byRoute: new Map<string, { count: number; errors: number; ms: number }>(),
  };
  app.addHook("onResponse", async (req, reply) => {
    const route = req.routeOptions?.url ?? req.url.split("?")[0] ?? req.url;
    const ms = reply.elapsedTime;
    metrics.requests += 1;
    metrics.totalMs += ms;
    if (reply.statusCode >= 500) metrics.errors += 1;
    const agg = metrics.byRoute.get(route) ?? { count: 0, errors: 0, ms: 0 };
    agg.count += 1;
    agg.ms += ms;
    if (reply.statusCode >= 500) agg.errors += 1;
    metrics.byRoute.set(route, agg);
  });
  // Unsubscribe links: signed payloads so a link can only opt out its own email.
  const unsubSecret = () => process.env.JWT_SECRET ?? "dev-secret-change-me";
  const unsubSignature = (tenantId: string, email: string) =>
    createHmac("sha256", unsubSecret())
      .update(tenantId + "|" + email.toLowerCase())
      .digest("hex");
  const unsubPayload = (tenantId: string, email: string) =>
    Buffer.from(tenantId + "|" + email.toLowerCase()).toString("base64url") +
    "." +
    unsubSignature(tenantId, email);
  const parseUnsubPayload = (payload: string) => {
    const [encoded, sig] = payload.split(".");
    if (!encoded || !sig) return null;
    const decoded = Buffer.from(encoded, "base64url").toString("utf8");
    const [tenantId, email] = decoded.split("|");
    if (!tenantId || !email) return null;
    const expected = unsubSignature(tenantId, email);
    const given = Buffer.from(sig);
    const want = Buffer.from(expected);
    if (given.length !== want.length || !timingSafeEqual(given, want)) return null;
    return { tenantId, email };
  };
  app.get("/metrics", async () => {
    const lines = [
      "# Action CRM process metrics",
      "requests_total " + metrics.requests,
      "errors_total " + metrics.errors,
      "response_ms_avg " + (metrics.requests ? Math.round(metrics.totalMs / metrics.requests) : 0),
    ];
    for (const [route, m] of metrics.byRoute) {
      const label = route.replace(/"/g, "'");
      lines.push(
        'route_requests{route="' + label + '"} ' + m.count +
        ' ' + Math.round(m.ms / Math.max(1, m.count)) +
        ' ' + m.errors,
      );
    }
    return lines.join("\n");
  });

  app.get("/health", async () => ({ ok: true }));

  app.get("/", async (_req, reply) => reply.redirect("/login"));
  app.get("/login", async (_req, reply) =>
    reply.type("text/html").send(LOGIN_PAGE_HTML),
  );
  app.get("/app", async (_req, reply) =>
    reply.type("text/html").send(APP_PAGE_HTML),
  );

  app.get("/unsubscribe", async (_req, reply) =>
    reply.type("text/html").send(UNSUBSCRIBE_PAGE_HTML),
  );

  app.get("/live-chat", async (_req, reply) =>
    reply.type("text/html").send(LIVECHAT_PAGE_HTML),
  );

  app.get("/portal", async (_req, reply) =>
    reply.type("text/html").send(PORTAL_PAGE_HTML),
  );

  app.get("/portal/submit-lead", async (_req, reply) =>
    reply.type("text/html").send(PORTAL_SUBMIT_LEAD_HTML),
  );

  app.get("/portal/submit-contact", async (_req, reply) =>
    reply.type("text/html").send(PORTAL_SUBMIT_CONTACT_HTML),
  );

  app.get("/portal/quotes", async (_req, reply) =>
    reply.type("text/html").send(PORTAL_QUOTES_HTML),
  );

  app.get("/portal/documents", async (_req, reply) =>
    reply.type("text/html").send(PORTAL_DOCUMENTS_HTML),
  );

  app.get("/portal/knowledge", async (_req, reply) =>
    reply.type("text/html").send(PORTAL_KNOWLEDGE_HTML),
  );

  app.get("/portal/profile", async (_req, reply) =>
    reply.type("text/html").send(PORTAL_PROFILE_HTML),
  );

  app.get("/vendor-portal", async (_req, reply) =>
    reply.type("text/html").send(VENDOR_PORTAL_HTML),
  );

  app.get("/partner-portal", async (_req, reply) =>
    reply.type("text/html").send(PARTNER_PORTAL_HTML),
  );

  app.get("/manifest.webmanifest", async (_req, reply) =>
    reply.type("application/manifest+json").send(PWA_MANIFEST_JSON),
  );

  app.get("/sw.js", async (_req, reply) =>
    reply.type("application/javascript").send(PWA_SW_JS),
  );

  app.get("/icon.svg", async (_req, reply) =>
    reply.type("image/svg+xml").send(PWA_ICON_SVG),
  );

  app.post("/api/v1/unsubscribe", async (req, reply) => {
    const body = (req.body ?? {}) as { p?: unknown };
    const parsed = typeof body.p === "string" ? parseUnsubPayload(body.p) : null;
    if (!parsed) {
      return reply.status(400).send({
        error: "bad_request",
        message: "this unsubscribe link is invalid",
      });
    }
    await withTenant(pool, parsed.tenantId, (db) =>
      db.query(
        `INSERT INTO email_optouts (tenant_id, email, reason)
         VALUES ($1, $2, 'unsubscribe link') ON CONFLICT DO NOTHING`,
        [parsed.tenantId, parsed.email],
      ),
    );
    return { ok: true, email: parsed.email };
  });

  // ---- Portal: public submission endpoints (no auth) -----------------------
  async function resolvePortalTenant(req: FastifyRequest): Promise<string | null> {
    const hdr = (req.headers["x-portal-tenant"] as string | undefined)
      ?? (req.raw.headers["x-portal-tenant"] as string | undefined)
      ?? "";
    let q = "";
    try {
      const rawUrl = req.raw.url ?? "";
      const url = new URL(rawUrl, "http://localhost");
      q = url.searchParams.get("tenant") ?? "";
    } catch {}
    const name = (hdr || q || "").trim();
    if (!name) return null;
    // Pre-tenant lookup must run on the admin pool: the app pool is
    // RLS-subject and the tenants policy matches nothing without a GUC.
    const tenant = await findTenantByName(adminPool, name);
    return tenant?.id ?? null;
  }

  app.post("/api/v1/portal/leads", async (req, reply) => {
    const tenantId = await resolvePortalTenant(req);
    if (!tenantId) {
      return reply.status(400).send({
        error: "bad_request",
        message: "x-portal-tenant header or ?tenant= query parameter is required",
      });
    }
    const body = (req.body ?? {}) as {
      firstName?: unknown; lastName?: unknown; company?: unknown;
      title?: unknown; email?: unknown; source?: unknown; description?: unknown;
    };
    const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
    const firstName = str(body.firstName);
    const lastName = str(body.lastName);
    const company = str(body.company);
    const email = str(body.email).toLowerCase();
    if (!firstName && !lastName && !company) {
      return reply.status(400).send({
        error: "bad_request",
        message: "a name or company is required",
      });
    }
    if (email && !email.includes("@")) {
      return reply.status(400).send({ error: "bad_request", message: "email must contain @" });
    }
    const displayName =
      [firstName, lastName].filter(Boolean).join(" ") || company || email;
    const lead = await withTenant(pool, tenantId, async (db) => {
      const entity = await createEntity(db, {
        tenantId,
        entityType: "lead",
        name: displayName,
      });
      const field = (key: string, value: unknown) =>
        uiField(tenantId, entity.id, key, value);
      await setField(db, field("status", "new"));
      if (firstName) await setField(db, field("firstName", firstName));
      if (lastName) await setField(db, field("lastName", lastName));
      if (company) await setField(db, field("company", company));
      if (email) await setField(db, field("email", email));
      const title = str(body.title);
      if (title) await setField(db, field("title", title));
      const source = str(body.source);
      if (source) await setField(db, field("source", source));
      const description = str(body.description);
      if (description) await setField(db, field("description", description));
      return entity;
    });
    try {
      await withTenant(pool, tenantId, async (db) => {
        await autoAssignTerritory(db, tenantId, lead.id);
        await computeLeadScore(db, tenantId, lead.id);
      });
    } catch (err) {
      req.log.error(err);
    }
    if (email) {
      try {
        await sendExternalEmail(
          email,
          "We received your request",
          `Hi${firstName ? " " + firstName : ""},\n\nThanks for reaching out${company ? " from " + company : ""}. We received your details (reference ${lead.id}) and a member of our team will follow up shortly.\n\n— Action CRM`,
        );
      } catch (err) {
        req.log.error(err);
      }
    }
    return reply.status(201).send({ lead });
  });

  app.post("/api/v1/portal/contacts", async (req, reply) => {
    const tenantId = await resolvePortalTenant(req);
    if (!tenantId) {
      return reply.status(400).send({
        error: "bad_request",
        message: "x-portal-tenant header or ?tenant= query parameter is required",
      });
    }
    const body = (req.body ?? {}) as {
      firstName?: unknown; lastName?: unknown; email?: unknown;
      phone?: unknown; company?: unknown; title?: unknown; description?: unknown;
    };
    const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
    const firstName = str(body.firstName);
    const lastName = str(body.lastName);
    const email = str(body.email).toLowerCase();
    const company = str(body.company);
    if (!firstName && !lastName && !email && !company) {
      return reply.status(400).send({
        error: "bad_request",
        message: "a name, email, or company is required",
      });
    }
    if (email && !email.includes("@")) {
      return reply.status(400).send({ error: "bad_request", message: "email must contain @" });
    }
    const personName = [firstName, lastName].filter(Boolean).join(" ") || email || company;
    const contact = await withTenant(pool, tenantId, async (db) => {
      const entity = await createEntity(db, {
        tenantId,
        entityType: "person",
        name: personName,
      });
      const field = (key: string, value: unknown) =>
        uiField(tenantId, entity.id, key, value);
      await setField(db, field("status", "new"));
      if (firstName) await setField(db, field("firstName", firstName));
      if (lastName) await setField(db, field("lastName", lastName));
      if (email) await setField(db, field("email", email));
      const phone = str(body.phone);
      if (phone) await setField(db, field("phone", phone));
      if (company) await setField(db, field("company", company));
      const title = str(body.title);
      if (title) await setField(db, field("title", title));
      const description = str(body.description);
      if (description) await setField(db, field("description", description));
      return entity;
    });
    if (email) {
      try {
        await sendExternalEmail(
          email,
          "Thanks for contacting us",
          `Hi${firstName ? " " + firstName : ""},\n\nThanks for getting in touch${company ? " from " + company : ""}. We received your message (reference ${contact.id}) and will reply shortly.\n\n— Action CRM`,
        );
      } catch (err) {
        req.log.error(err);
      }
    }
    return reply.status(201).send({ contact });
  });

  app.get("/api/v1/portal/tenant", async (req, reply) => {
    const tenantId = await resolvePortalTenant(req);
    if (!tenantId) {
      return reply.status(400).send({
        error: "bad_request",
        message: "x-portal-tenant header or ?tenant= query parameter is required",
      });
    }
    const tenant = await withTenant(pool, tenantId, (db) =>
      db.query<{ id: string; name: string }>(
        `SELECT id, name FROM tenants WHERE id = $1`, [tenantId],
      ),
    );
    return { tenant: tenant.rows[0] };
  });

  app.get("/api/v1/email-templates", async (req) => {
    const tenantId = req.ctx.tenantId;
    const res = await withTenant(pool, tenantId, (db) =>
      db.query<{ id: string; name: string; subject: string; body_text: string }>(
        `SELECT id, name, subject, body_text FROM email_templates
         WHERE tenant_id = $1 ORDER BY created_at DESC`,
        [tenantId],
      ),
    );
    return {
      templates: res.rows.map((r) => ({ id: r.id, name: r.name, subject: r.subject, bodyText: r.body_text })),
    };
  });

  app.post("/api/v1/email-templates", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as { name?: unknown; subject?: unknown; bodyText?: unknown };
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const subject = typeof body.subject === "string" ? body.subject.trim() : "";
    const bodyText = typeof body.bodyText === "string" ? body.bodyText : "";
    if (!name || !subject || !bodyText.trim()) {
      return reply.status(400).send({
        error: "bad_request",
        message: "name, subject, and bodyText are required",
      });
    }
    const tenantId = req.ctx.tenantId;
    const res = await withTenant(pool, tenantId, (db) =>
      db.query<{ id: string }>(
        `INSERT INTO email_templates (tenant_id, name, subject, body_text)
         VALUES ($1, $2, $3, $4) RETURNING id`,
        [tenantId, name, subject, bodyText],
      ),
    );
    return reply.status(201).send({ template: { id: res.rows[0]?.id } });
  });

  app.delete("/api/v1/email-templates/:id", async (req, reply) => {
    requireWriter(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid template id" });
    }
    const tenantId = req.ctx.tenantId;
    const res = await withTenant(pool, tenantId, (db) =>
      db.query(`DELETE FROM email_templates WHERE tenant_id = $1 AND id = $2`, [tenantId, id]),
    );
    if (res.rowCount === 0) {
      return reply.status(404).send({ error: "not_found", message: "template not found" });
    }
    return { deleted: true };
  });
  app.post("/api/v1/auth/login", async (req, reply) => {
    const body = (req.body ?? {}) as {
      email?: unknown;
      password?: unknown;
      mfaCode?: unknown;
    };
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const mfaCode = typeof body.mfaCode === "string" ? body.mfaCode : "";
    const now = Date.now();
    const attemptRes = email
      ? await adminPool.query<{ failed: number; locked_until: string | null }>(
          `SELECT failed, locked_until::text FROM login_attempts WHERE email = $1`,
          [email],
        )
      : null;
    const lockedUntil = attemptRes?.rows[0]?.locked_until
      ? new Date(attemptRes.rows[0].locked_until).getTime()
      : 0;
    if (loginLockoutEnabled && lockedUntil > now) {
      const retryAfter = Math.ceil((lockedUntil - now) / 1000);
      return reply
        .status(429)
        .header("Retry-After", String(retryAfter))
        .send({
          error: "too_many_requests",
          message: "too many failed attempts; try again later",
        });
    }
    const recordFailure = async () => {
      if (!email || !loginLockoutEnabled) return;
      await adminPool.query(
        `INSERT INTO login_attempts (email, failed, locked_until, updated_at)
         VALUES ($1, 1, NULL, now())
         ON CONFLICT (email) DO UPDATE
         SET failed = login_attempts.failed + 1,
             locked_until = CASE WHEN login_attempts.failed + 1 >= $2
               THEN now() + make_interval(secs => $3) ELSE login_attempts.locked_until END,
             updated_at = now()`,
        [email, LOGIN_MAX_FAILURES, LOGIN_LOCK_MS / 1000],
      );
    };
    const invalid = async () => {
      await recordFailure();
      return reply
        .status(401)
        .send({ error: "unauthorized", message: "invalid credentials" });
    };
    if (!email || !password) return invalid();
    const user = await findUserByEmail(adminPool, email);
    if (!user) return invalid();
    const ok = await verifyPassword(password, user.passwordHash);
    if (!ok) return invalid();
    const mfaRes = await adminPool.query<{
      mfa_secret: string | null;
      mfa_enabled: boolean;
    }>(`SELECT mfa_secret, mfa_enabled FROM users WHERE id = $1`, [user.id]);
    const mfa = mfaRes.rows[0];
    if (mfa?.mfa_enabled && mfa.mfa_secret) {
      if (!mfaCode) {
        return reply.status(401).send({
          error: "mfa_required",
          mfaRequired: true,
          message: "enter the 6-digit code from your authenticator app",
        });
      }
      if (!verifyTotp(mfa.mfa_secret, mfaCode)) {
        await recordFailure();
        return reply.status(401).send({
          error: "mfa_invalid",
          mfaRequired: true,
          message: "that code is not valid; enter the current code",
        });
      }
    }
    await adminPool.query(`DELETE FROM login_attempts WHERE email = $1`, [email]);
    const localeRes = await adminPool.query<{ locale: string }>(
      `SELECT locale FROM tenants WHERE id = $1`,
      [user.tenantId],
    );
    const locale = localeRes.rows[0]?.locale ?? "MY";
    const localeProfile =
      ASEAN_LOCALES.find((l) => l.country === locale) ?? ASEAN_LOCALES[0];
    const token = await signAccessToken({
      tenantId: user.tenantId,
      userId: user.id,
      roles: user.roles,
      tokenVersion: user.tokenVersion,
    });
    const refreshToken = await issueRefreshToken(user.tenantId, user.id);
    return {
      token,
      refreshToken,
      tenantId: user.tenantId,
      locale,
      localeProfile,
      user: { id: user.id, email: user.email, roles: user.roles },
    };
  });

  app.post("/api/v1/auth/signup", async (req, reply) => {
    const body = (req.body ?? {}) as {
      tenantName?: unknown;
      email?: unknown;
      password?: unknown;
    };
    const tenantName =
      typeof body.tenantName === "string" ? body.tenantName.trim() : "";
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    if (!tenantName || !email.includes("@") || password.length < 8) {
      return reply.status(400).send({
        error: "bad_request",
        message:
          "workspace name, a valid email, and a password of at least 8 characters are required",
      });
    }
    const existing = await adminPool.query(
      `SELECT 1 FROM users WHERE lower(email) = $1 LIMIT 1`,
      [email],
    );
    if (existing.rows.length) {
      return reply.status(409).send({
        error: "conflict",
        message: "an account with this email already exists; sign in instead",
      });
    }
    const tenantId = randomUUID();
    const passwordHash = await hashPassword(password);
    await adminPool.query(
      `INSERT INTO tenants (id, name, locale, plan) VALUES ($1, $2, 'MY', 'trial')`,
      [tenantId, tenantName],
    );
    let user;
    try {
      user = await createUser(adminPool, {
        tenantId,
        email,
        passwordHash,
        roles: ["admin"],
      });
    } catch (err) {
      await adminPool.query(`DELETE FROM tenants WHERE id = $1`, [tenantId]);
      throw err;
    }
    await withTenant(pool, tenantId, (db) =>
      seedPackFields(db, tenantId, B2B_SAAS_PACK),
    ).catch(() => undefined);
    const localeProfile =
      ASEAN_LOCALES.find((l) => l.country === "MY") ?? ASEAN_LOCALES[0];
    const token = await signAccessToken({
      tenantId,
      userId: user.id,
      roles: user.roles,
      tokenVersion: user.tokenVersion,
    });
    const refreshToken = await issueRefreshToken(tenantId, user.id);
    return reply.status(201).send({
      token,
      refreshToken,
      tenantId,
      locale: "MY",
      localeProfile,
      user: { id: user.id, email: user.email, roles: user.roles },
    });
  });
  app.post("/api/v1/auth/request-reset", async (req) => {
    const body = (req.body ?? {}) as { email?: unknown };
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    if (email) {
      const user = await findUserByEmail(adminPool, email);
      if (user) {
        const token = randomBytes(32).toString("hex");
        const tokenHash = createHash("sha256").update(token).digest("hex");
        await adminPool.query(
          `INSERT INTO password_reset_tokens (token_hash, user_id, tenant_id, expires_at)
           VALUES ($1, $2, $3, now() + interval '1 hour')`,
          [tokenHash, user.id, user.tenantId],
        );
        console.log(
          `[dev-email] password reset for ${email}: open /login and paste this token: ${token}`,
        );
      }
    }
    return {
      ok: true,
      message: "If that email exists, a reset link has been sent.",
    };
  });

  app.post("/api/v1/auth/reset", async (req, reply) => {
    const body = (req.body ?? {}) as { token?: unknown; newPassword?: unknown };
    const token = typeof body.token === "string" ? body.token : "";
    const newPassword =
      typeof body.newPassword === "string" ? body.newPassword : "";
    if (!token || newPassword.length < 8) {
      return reply.status(400).send({
        error: "bad_request",
        message: "token and a password of at least 8 characters are required",
      });
    }
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const res = await adminPool.query<{ user_id: string }>(
      `UPDATE password_reset_tokens SET used_at = now()
       WHERE token_hash = $1 AND used_at IS NULL AND expires_at > now()
       RETURNING user_id`,
      [tokenHash],
    );
    const row = res.rows[0];
    if (!row) {
      return reply.status(400).send({
        error: "bad_request",
        message: "this reset token is invalid or expired; request a new one",
      });
    }
    const passwordHash = await hashPassword(newPassword);
    await adminPool.query(
      `UPDATE users SET password_hash = $1, token_version = token_version + 1 WHERE id = $2`,
      [passwordHash, row.user_id],
    );
    const ownerRow = await adminPool.query<{ tenant_id: string }>(
      "SELECT tenant_id FROM users WHERE id = $1",
      [row.user_id],
    );
    if (ownerRow.rows[0]) {
      await revokeAllUserRefreshTokens(adminPool, ownerRow.rows[0].tenant_id, row.user_id);
    }
    await adminPool.query(
      `DELETE FROM login_attempts WHERE email = (SELECT lower(email) FROM users WHERE id = $1)`,
      [row.user_id],
    );
    return { ok: true };
  });

  app.post("/api/v1/auth/refresh", async (req, reply) => {
    const body = (req.body ?? {}) as { refreshToken?: unknown };
    const presented = typeof body.refreshToken === "string" ? body.refreshToken : "";
    if (!presented) {
      return reply.status(400).send({ error: "bad_request", message: "refreshToken is required" });
    }
    const hash = createHash("sha256").update(presented).digest("hex");
    const record = await findRefreshTokenByHash(adminPool, hash);
    if (!record) {
      return reply.status(401).send({ error: "unauthorized", message: "invalid refresh token" });
    }
    if (record.revokedAt) {
      // Reuse of a rotated/revoked token: treat as theft, kill every session token.
      await revokeAllUserRefreshTokens(adminPool, record.tenantId, record.userId);
      return reply.status(401).send({ error: "unauthorized", message: "refresh token reuse detected; sign in again" });
    }
    if (new Date(record.expiresAt).getTime() <= Date.now()) {
      return reply.status(401).send({ error: "unauthorized", message: "refresh token expired" });
    }
    const userRes = await adminPool.query<{ id: string; roles: string[]; token_version: number; tenant_id: string }>(
      "SELECT id, roles, token_version, tenant_id FROM users WHERE id = $1 AND tenant_id = $2",
      [record.userId, record.tenantId],
    );
    const user = userRes.rows[0];
    if (!user) {
      return reply.status(401).send({ error: "unauthorized", message: "user no longer exists" });
    }
    await revokeRefreshToken(adminPool, hash);
    const token = await signAccessToken({
      tenantId: user.tenant_id,
      userId: user.id,
      roles: user.roles,
      tokenVersion: user.token_version,
    });
    const refreshToken = await issueRefreshToken(user.tenant_id, user.id);
    return { token, refreshToken, tenantId: user.tenant_id };
  });

  app.post("/api/v1/auth/logout", async (req) => {
    const body = (req.body ?? {}) as { refreshToken?: unknown };
    const presented = typeof body.refreshToken === "string" ? body.refreshToken : "";
    if (presented) {
      await revokeRefreshToken(adminPool, createHash("sha256").update(presented).digest("hex"));
    }
    return { loggedOut: true };
  });

  app.get("/api/v1/me/mfa", async (req) => {
    const userId = req.ctx.userId;
    if (!userId) return { enabled: false };
    const res = await withTenant(pool, req.ctx.tenantId, (db) =>
      db.query<{ mfa_enabled: boolean }>(
        `SELECT mfa_enabled FROM users WHERE id = $1`,
        [userId],
      ),
    );
    return { enabled: !!res.rows[0]?.mfa_enabled };
  });

  app.post("/api/v1/me/mfa/enroll", async (req, reply) => {
    const userId = req.ctx.userId;
    if (!userId) {
      return reply
        .status(401)
        .send({ error: "unauthorized", message: "sign in first" });
    }
    const secret = base32Encode(randomBytes(20));
    const res = await withTenant(pool, req.ctx.tenantId, async (db) => {
      await db.query(
        `UPDATE users SET mfa_secret = $1, mfa_enabled = false WHERE id = $2`,
        [secret, userId],
      );
      return db.query<{ email: string }>(
        `SELECT email FROM users WHERE id = $1`,
        [userId],
      );
    });
    const email = res.rows[0]?.email ?? "user";
    return {
      secret,
      otpauthUrl:
        "otpauth://totp/Action%20CRM:" +
        encodeURIComponent(email) +
        "?secret=" +
        secret +
        "&issuer=Action%20CRM",
    };
  });

  app.post("/api/v1/me/mfa/activate", async (req, reply) => {
    const userId = req.ctx.userId;
    if (!userId) {
      return reply
        .status(401)
        .send({ error: "unauthorized", message: "sign in first" });
    }
    const body = (req.body ?? {}) as { code?: unknown };
    const code = typeof body.code === "string" ? body.code : "";
    const res = await withTenant(pool, req.ctx.tenantId, (db) =>
      db.query<{ mfa_secret: string | null }>(
        `SELECT mfa_secret FROM users WHERE id = $1`,
        [userId],
      ),
    );
    const secret = res.rows[0]?.mfa_secret;
    if (!secret) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "start enrollment first" });
    }
    if (!verifyTotp(secret, code)) {
      return reply.status(400).send({
        error: "bad_request",
        message: "that code is not valid; check your authenticator app and try again",
      });
    }
    await withTenant(pool, req.ctx.tenantId, (db) =>
      db.query(`UPDATE users SET mfa_enabled = true WHERE id = $1`, [userId]),
    );
    return { enabled: true };
  });

  app.post("/api/v1/me/mfa/disable", async (req, reply) => {
    const userId = req.ctx.userId;
    if (!userId) {
      return reply
        .status(401)
        .send({ error: "unauthorized", message: "sign in first" });
    }
    const body = (req.body ?? {}) as { password?: unknown };
    const password = typeof body.password === "string" ? body.password : "";
    const res = await withTenant(pool, req.ctx.tenantId, (db) =>
      db.query<{ password_hash: string }>(
        `SELECT password_hash FROM users WHERE id = $1`,
        [userId],
      ),
    );
    const ok = await verifyPassword(password, res.rows[0]?.password_hash ?? "");
    if (!ok) {
      return reply
        .status(401)
        .send({ error: "unauthorized", message: "password is incorrect" });
    }
    await withTenant(pool, req.ctx.tenantId, (db) =>
      db.query(
        `UPDATE users SET mfa_enabled = false, mfa_secret = NULL WHERE id = $1`,
        [userId],
      ),
    );
    return { enabled: false };
  });

  app.post("/api/v1/me/password", async (req, reply) => {
    const userId = req.ctx.userId;
    if (!userId) {
      return reply
        .status(401)
        .send({ error: "unauthorized", message: "sign in first" });
    }
    const body = (req.body ?? {}) as {
      currentPassword?: unknown;
      newPassword?: unknown;
    };
    const currentPassword =
      typeof body.currentPassword === "string" ? body.currentPassword : "";
    const newPassword =
      typeof body.newPassword === "string" ? body.newPassword : "";
    if (newPassword.length < 8) {
      return reply.status(400).send({
        error: "bad_request",
        message: "the new password must be at least 8 characters",
      });
    }
    const currentHash = await withTenant(pool, req.ctx.tenantId, (db) =>
      db
        .query<{ password_hash: string }>(
          `SELECT password_hash FROM users WHERE id = $1`,
          [userId],
        )
        .then((r) => r.rows[0]?.password_hash ?? ""),
    );
    const ok = await verifyPassword(currentPassword, currentHash);
    if (!ok) {
      return reply.status(401).send({
        error: "unauthorized",
        message: "the current password is incorrect",
      });
    }
    const passwordHash = await hashPassword(newPassword);
    await withTenant(pool, req.ctx.tenantId, (db) =>
      db.query(
        `UPDATE users SET password_hash = $1, token_version = token_version + 1 WHERE id = $2`,
        [passwordHash, userId],
      ),
    );
    await revokeAllUserRefreshTokens(adminPool, req.ctx.tenantId, userId);
    return { ok: true };
  });

  app.get("/api/v1/accounts", async (req) => {
    const tenantId = req.ctx.tenantId;
    const q = req.query as {
      limit?: string;
      offset?: string;
      q?: string;
      segment?: string;
      owner?: string;
      health?: string;
    };
    const limit = Math.min(200, Math.max(1, Number(q.limit ?? 50) || 50));
    const offset = Math.max(0, Number(q.offset ?? 0) || 0);
    const search =
      typeof q.q === "string" && q.q.trim()
        ? q.q.trim().toLowerCase()
        : undefined;
    const segment =
      typeof q.segment === "string" && q.segment.trim()
        ? q.segment.trim()
        : undefined;
    const owner =
      typeof q.owner === "string" && q.owner.trim() ? q.owner.trim() : undefined;
    const health =
      q.health === "healthy" || q.health === "at_risk" ? q.health : undefined;
    return withTenant(pool, tenantId, async (db) => {
      const [allAccounts, accountFields, deals, dealFields] = await Promise.all([
        listEntities(db, tenantId, "account"),
        currentFieldsForType(db, tenantId, "account", ["segment", "region", "ownerId"]),
        listEntities(db, tenantId, "deal"),
        currentFieldsForType(db, tenantId, "deal", ["accountId", "stage", "amountUsd"]),
      ]);
      const stageRank: Record<string, number> = {
        discovery: 0,
        evaluation: 1,
        proposal: 2,
        negotiation: 3,
        closed: 4,
      };
      const dealAgg = new Map<
        string,
        {
          count: number;
          openCount: number;
          pipelineValueUsd: number;
          topStage: string | null;
        }
      >();
      for (const deal of deals) {
        const fields = dealFields.get(deal.id);
        if (!fields) continue;
        const accountId = fields.get("accountId");
        if (typeof accountId !== "string") continue;
        const stage =
          typeof fields.get("stage") === "string"
            ? (fields.get("stage") as string)
            : "";
        const amount = Number(fields.get("amountUsd") ?? 0) || 0;
        const agg = dealAgg.get(accountId) ?? {
          count: 0,
          openCount: 0,
          pipelineValueUsd: 0,
          topStage: null,
        };
        agg.count += 1;
        if (stage !== "closed") {
          agg.openCount += 1;
          agg.pipelineValueUsd += amount;
        }
        if (
          stage &&
          (agg.topStage === null ||
            (stageRank[stage] ?? 0) > (stageRank[agg.topStage] ?? 0))
        ) {
          agg.topStage = stage;
        }
        dealAgg.set(accountId, agg);
      }
      const activityStats = await activityStatsByAccount(db, tenantId);
      const usersRes = await db.query<{ id: string; email: string }>(
        `SELECT id, email FROM users WHERE tenant_id = $1`,
        [tenantId],
      );
      const userEmail = new Map(usersRes.rows.map((r) => [r.id, r.email]));
      const healthOf = (accountId: string): "healthy" | "at_risk" =>
        accountHealth(
          dealAgg.get(accountId)?.openCount ?? 0,
          activityStats.get(accountId)?.lastAt ?? null,
        );
      const ownerFacet = new Map<string, number>();
      const filtered = [];
      for (const account of allAccounts) {
        const fields = accountFields.get(account.id);
        const acctSegment = fields?.get("segment");
        const ownerId = fields?.get("ownerId");
        if (typeof ownerId === "string") {
          ownerFacet.set(ownerId, (ownerFacet.get(ownerId) ?? 0) + 1);
        }
        if (search && !(account.name ?? "").toLowerCase().includes(search)) continue;
        if (segment && acctSegment !== segment) continue;
        if (owner && ownerId !== owner) continue;
        if (health && healthOf(account.id) !== health) continue;
        filtered.push(account);
      }
      const healthSummary = { healthy: 0, atRisk: 0 };
      for (const account of allAccounts) {
        if (healthOf(account.id) === "at_risk") healthSummary.atRisk += 1;
        else healthSummary.healthy += 1;
      }
      const page = filtered.slice(offset, offset + limit);
      const enriched = page.map((account) => {
        const fields = accountFields.get(account.id);
        const get = (f: string) => fields?.get(f);
        const agg = dealAgg.get(account.id);
        const ownerId = get("ownerId");
        const last = activityStats.get(account.id)?.lastAt;
        return {
          ...account,
          region: typeof get("region") === "string" ? get("region") : null,
          segment: typeof get("segment") === "string" ? get("segment") : null,
          dealCount: agg?.count ?? 0,
          openDealCount: agg?.openCount ?? 0,
          pipelineValueUsd: agg?.pipelineValueUsd ?? 0,
          topStage: agg?.topStage ?? null,
          owner:
            typeof ownerId === "string"
              ? { id: ownerId, email: userEmail.get(ownerId) ?? null }
              : null,
          lastActivityAt: last ? new Date(last).toISOString() : null,
          health: healthOf(account.id),
        };
      });
      const owners = [...ownerFacet.entries()]
        .map(([id, count]) => ({ id, email: userEmail.get(id) ?? null, count }))
        .sort((a, b) => b.count - a.count);
      return {
        accounts: enriched,
        total: filtered.length,
        limit,
        offset,
        owners,
        healthSummary,
      };
    });
  });

  app.get("/api/v1/accounts/:id", async (req, reply) => {
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "invalid account id" });
    }
    const account = await withTenant(pool, req.ctx.tenantId, async (db) => {
      const entity = await getEntity(db, req.ctx.tenantId, id);
      if (!entity) return null;
      const fields = new Map(
        (await listCurrentFields(db, req.ctx.tenantId, id)).map((f) => [f.field, f.value]),
      );
      await assertRecordReadable(db, req.ctx.tenantId, req.ctx, fields);
      return entity;
    });
    if (!account) {
      return reply
        .status(404)
        .send({ error: "not_found", message: "account not found" });
    }
    return { account };
  });

  app.get("/api/v1/accounts/:id/record", async (req, reply) => {
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "invalid account id" });
    }
    const tenantId = req.ctx.tenantId;
    const record = await withTenant(pool, tenantId, async (db) => {
      const entity = await getEntity(db, tenantId, id);
      if (!entity) return null;
      const fields = await explainEntity(db, tenantId, id);
      await assertRecordReadable(
        db,
        tenantId,
        req.ctx,
        new Map(fields.map((f) => [f.field, f.value])),
      );

      async function linkedOfType(type: "person" | "deal" | "activity") {
        const all = await listEntities(db, tenantId, type);
        const byId = await currentFieldsForType(db, tenantId, type);
        const out: {
          id: string;
          name: string | null;
          email?: string | null;
          stage?: string | null;
          amountUsd?: number | null;
          title?: string;
          at?: string;
        }[] = [];
        for (const e of all) {
          const fmap = byId.get(e.id);
          if (!fmap || fmap.get("accountId") !== id) continue;
          if (type === "activity") {
            const subj = fmap.get("subject") ?? fmap.get("summary");
            const when = fmap.get("receivedAt") ?? fmap.get("startAt");
            out.push({
              id: e.id,
              name: e.name,
              title: typeof subj === "string" ? subj : (e.name ?? "Activity"),
              at: typeof when === "string" ? when : e.createdAt,
            });
          } else if (type === "person") {
            const email = fmap.get("email");
            const title = fmap.get("title");
            out.push({
              id: e.id,
              name: e.name,
              email: typeof email === "string" ? email : null,
              title: typeof title === "string" ? title : undefined,
            });
          } else {
            const stage = fmap.get("stage");
            const amount = fmap.get("amountUsd");
            out.push({
              id: e.id,
              name: e.name,
              stage: typeof stage === "string" ? stage : null,
              amountUsd: typeof amount === "number" ? amount : null,
            });
          }
        }
        return out;
      }

      const ownerIds = [
        ...new Set(
          fields
            .filter((f) => f.field === "ownerId")
            .map((f) => String(f.value)),
        ),
      ];
      const accountIds = [
        ...new Set(
          fields
            .filter((f) => f.field === "accountId")
            .map((f) => String(f.value)),
        ),
      ];
      const emails = new Map<string, string>();
      if (ownerIds.length) {
        const res = await db.query<{ id: string; email: string }>(
          "SELECT id, email FROM users WHERE tenant_id = $1 AND id = ANY($2::uuid[])",
          [tenantId, ownerIds],
        );
        for (const r of res.rows) emails.set(r.id, r.email);
      }
      const accountNames = new Map<string, string>();
      if (accountIds.length) {
        const res = await db.query<{ id: string; name: string | null }>(
          "SELECT id, name FROM entities WHERE tenant_id = $1 AND id = ANY($2::uuid[])",
          [tenantId, accountIds],
        );
        for (const r of res.rows) accountNames.set(r.id, r.name ?? r.id);
      }
      const enrichedFields = fields.map((f) => {
        if (f.field === "ownerId") {
          return { ...f, value: emails.get(String(f.value)) ?? f.value };
        }
        if (f.field === "accountId") {
          return {
            ...f,
            value: accountNames.get(String(f.value)) ?? f.value,
          };
        }
        return f;
      });

      const isAccount = entity.entityType === "account";
      const people = isAccount ? await linkedOfType("person") : [];
      const deals = isAccount ? await linkedOfType("deal") : [];
      const activities = isAccount
        ? (await linkedOfType("activity")).sort((a, b) =>
            (b.at ?? "").localeCompare(a.at ?? ""),
          )
        : [];
      const openDeals = deals.filter((d) => d.stage !== "closed");
      const lastActivityMs = activities.length
        ? new Date(activities[0]?.at ?? "").getTime()
        : null;
      const health = isAccount
        ? accountHealth(
            openDeals.length,
            lastActivityMs !== null && !Number.isNaN(lastActivityMs)
              ? lastActivityMs
              : null,
          )
        : null;
      const targetIds = [id, ...deals.map((d) => d.id)];
      const pendingRes = await db.query<{
        id: string;
        type: string;
        payload: unknown;
      }>(
        `SELECT id, type, payload FROM actions
         WHERE tenant_id = $1 AND status = 'proposed'
           AND target_entity_id = ANY($2::uuid[])`,
        [tenantId, targetIds],
      );
      const pendingApprovals = pendingRes.rows.map((r) => {
        const payload = (r.payload ?? {}) as { amountUsd?: unknown };
        return {
          id: r.id,
          type: r.type,
          amountUsd:
            typeof payload.amountUsd === "number" ? payload.amountUsd : null,
        };
      });
      return {
        entity,
        fields: enrichedFields,
        linked: { people, deals },
        activities,
        health,
        pendingApprovals,
      };
    });
    if (!record) {
      return reply
        .status(404)
        .send({ error: "not_found", message: "account not found" });
    }
    return record;
  });

  app.get("/api/v1/inbox", async (req) => {
    const tenantId = req.ctx.tenantId;
    const q = req.query as { limit?: string; offset?: string; dealId?: string };
    const limit = Math.min(200, Math.max(1, Number(q.limit ?? 25) || 25));
    const offset = Math.max(0, Number(q.offset ?? 0) || 0);
    const dealId =
      typeof q.dealId === "string" && q.dealId ? q.dealId : undefined;
    return withTenant(pool, tenantId, async (db) => {
      await ensureInboxFresh(db, tenantId);
      const [deals, dealFields, accounts, accountFields, usersRes] =
        await Promise.all([
          listEntities(db, tenantId, "deal"),
          currentFieldsForType(db, tenantId, "deal", ["stage", "amountUsd", "accountId", "daysSinceReply", "hasChampion", "competitorMentioned", "contactEmail", "quoteSent"]),
          listEntities(db, tenantId, "account"),
          currentFieldsForType(db, tenantId, "account", ["ownerId"]),
          db.query<{ id: string; email: string }>(
            `SELECT id, email FROM users WHERE tenant_id = $1`,
            [tenantId],
          ),
        ]);
      const names = new Map(deals.map((d) => [d.id, d.name]));
      const accountNames = new Map(accounts.map((a) => [a.id, a.name]));
      const userEmail = new Map(usersRes.rows.map((r) => [r.id, r.email]));
      const { items, total } = await listSuggestions(db, tenantId, {
        limit,
        offset,
        dealId,
      });
      return {
        items: items.map((i) => {
          const dealFieldMap = dealFields.get(i.dealId);
          const accountIdValue = dealFieldMap?.get("accountId");
          const accountId =
            typeof accountIdValue === "string" ? accountIdValue : null;
          const ownerId = accountId
            ? accountFields.get(accountId)?.get("ownerId")
            : undefined;
          return {
            ...i,
            dealName: names.get(i.dealId) ?? i.dealId,
            accountId,
            accountName: accountId ? (accountNames.get(accountId) ?? null) : null,
            ownerEmail:
              typeof ownerId === "string" ? (userEmail.get(ownerId) ?? null) : null,
          };
        }),
        total,
        limit,
        offset,
      };
    });
  });

  app.post("/api/v1/drafts", async (req) => {
    const body = (req.body ?? {}) as { context?: Record<string, unknown> };
    const c = body.context ?? {};
    const contactEmail =
      typeof c.contactEmail === "string"
        ? c.contactEmail.trim().toLowerCase()
        : "";
    let recipientName =
      typeof c.recipientName === "string" ? c.recipientName : undefined;
    if (!recipientName && contactEmail) {
      recipientName = await withTenant(pool, req.ctx.tenantId, async (db) => {
        const personId = await findEntityIdByFieldValue(
          db,
          req.ctx.tenantId,
          "person",
          "email",
          contactEmail,
        );
        if (!personId) return undefined;
        const person = await getEntity(db, req.ctx.tenantId, personId);
        return person?.name ?? undefined;
      });
      if (!recipientName) {
        const first = (contactEmail.split("@")[0] ?? "").split(/[._-]/)[0];
        if (first) {
          recipientName = first.charAt(0).toUpperCase() + first.slice(1);
        }
      }
    }
    const context: DraftContext = {
      recipientName,
      company: typeof c.company === "string" ? c.company : undefined,
      stage: typeof c.stage === "string" ? c.stage : undefined,
      amountUsd: typeof c.amountUsd === "number" ? c.amountUsd : null,
      lastTouch:
        typeof c.lastTouch === "string" ? c.lastTouch : undefined,
      goal: typeof c.goal === "string" ? c.goal : undefined,
    };
    return generateDraft(gateway, { tenantId: req.ctx.tenantId, context });
  });

  app.post("/api/v1/actions", async (req, reply) => {
    const body = (req.body ?? {}) as {
      type?: unknown;
      payload?: unknown;
      targetEntityId?: unknown;
    };
    if (typeof body.type !== "string" || body.type.length === 0) {
      return reply.status(400).send({
        error: "bad_request",
        message: "type (string) is required",
      });
    }
    const tenantId = req.ctx.tenantId;
    const action = await withTenant(pool, tenantId, (db) =>
      createAction(db, {
        tenantId,
        type: body.type as string,
        targetEntityId:
          typeof body.targetEntityId === "string"
            ? body.targetEntityId
            : null,
        payload: body.payload ?? {},
      }),
    );
    try {
      await emitIntegrationEvent(
        tenantId,
        "action.approval_requested",
        {
          actionId: action.id,
          actionType: action.type,
          targetEntityId: action.targetEntityId,
        },
        `action.proposed:${action.id}`,
      );
    } catch (err) {
      req.log.error(err);
    }
    return reply.status(201).send({ action });
  });

  app.post("/api/v1/actions/:id/execute", async (req, reply) => {
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "invalid action id" });
    }
    const tenantId = req.ctx.tenantId;
    const result = await withTenant(pool, tenantId, (db) =>
      executeAction(db, actorOf(req), tenantId, id, executorDeps),
    );
    return result;
  });

  app.get("/api/v1/approvals", async (req) => {
    const tenantId = req.ctx.tenantId;
    const q = req.query as { limit?: string; offset?: string; status?: string };
    const limit = Math.min(200, Math.max(1, Number(q.limit ?? 25) || 25));
    const offset = Math.max(0, Number(q.offset ?? 0) || 0);
    const status = (
      ["proposed", "approved", "executed", "rejected", "failed"].includes(
        q.status ?? "",
      )
        ? q.status
        : undefined
    ) as ActionStatus | undefined;
    const result = await withTenant(pool, tenantId, async (db) => {
      const [page, total] = await Promise.all([
        listActions(db, tenantId, { status, limit, offset }),
        countActions(db, tenantId, status),
      ]);
      const all = page;
      const deals = await listEntities(db, tenantId, "deal");
      const accounts = await listEntities(db, tenantId, "account");
      const dealFields = await currentFieldsForType(db, tenantId, "deal");
      const dealNames = new Map(deals.map((d) => [d.id, d.name ?? d.id]));
      const accountNames = new Map(
        accounts.map((a) => [a.id, a.name ?? a.id]),
      );
      const enriched = all.map((a) => {
        const payload = (a.payload ?? {}) as {
          dealId?: string;
          quoteId?: string;
        };
        const dealId =
          payload.dealId ??
          (a.targetEntityId && dealNames.has(a.targetEntityId)
            ? a.targetEntityId
            : null);
        const accountId = dealId
          ? (dealFields.get(dealId)?.get("accountId") as string | undefined)
          : undefined;
        return {
          ...a,
          dealName: dealId ? (dealNames.get(dealId) ?? null) : null,
          accountName: accountId
            ? (accountNames.get(accountId) ?? null)
            : null,
        };
      });
      return { actions: enriched, total, limit, offset };
    });
    return result;
  });

  const decide = async (
    req: FastifyRequest,
    reply: { status: (code: number) => { send: (body: unknown) => unknown } },
    decision: "approved" | "rejected",
  ) => {
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "invalid action id" });
    }
    const tenantId = req.ctx.tenantId;
    const action = await withTenant(pool, tenantId, (db) =>
      decideApproval(db, actorOf(req), tenantId, id, decision),
    );
    return { action };
  };

  app.post("/api/v1/actions/:id/approve", async (req, reply) =>
    decide(req, reply, "approved"),
  );
  app.post("/api/v1/actions/:id/reject", async (req, reply) =>
    decide(req, reply, "rejected"),
  );

  const STAGE_WEIGHTS: Record<string, number> = {
    discovery: 0.2,
    evaluation: 0.4,
    proposal: 0.7,
    negotiation: 0.9,
    closed: 1,
  };

  app.get("/api/v1/pipeline", async (req) => {
    const tenantId = req.ctx.tenantId;
    type PipelineDeal = {
      id: string;
      name: string | null;
      amountUsd: number | null;
      accountId: string | null;
      accountName: string | null;
      owner: { id: string; email: string | null } | null;
      stage: string;
      daysSinceReply: number | null;
      winProbability: number;
      risk: number;
      confidence: number;
      pendingApproval: boolean;
      nextAction: string | null;
      nextStep: string | null;
    };
    return withTenant(pool, tenantId, async (db) => {
      const [
        deals,
        dealFields,
        accounts,
        accountFields,
        activityStats,
        usersRes,
        suggestionRes,
        actionRes,
      ] = await Promise.all([
        listEntities(db, tenantId, "deal"),
        currentFieldsForType(db, tenantId, "deal", ["accountId", "stage", "amountUsd", "daysSinceReply", "hasChampion", "competitorMentioned"]),
        listEntities(db, tenantId, "account"),
        currentFieldsForType(db, tenantId, "account", ["ownerId"]),
        activityStatsByAccount(db, tenantId),
        db.query<{ id: string; email: string }>(
          `SELECT id, email FROM users WHERE tenant_id = $1`,
          [tenantId],
        ),
        db.query<{ deal_id: string; action_type: string; reason: string }>(
          `SELECT DISTINCT ON (deal_id) deal_id, action_type, reason
           FROM inbox_suggestions
           WHERE tenant_id = $1
           ORDER BY deal_id, score DESC`,
          [tenantId],
        ),
        db.query<{ target_entity_id: string }>(
          `SELECT DISTINCT target_entity_id FROM actions
           WHERE tenant_id = $1 AND status = 'proposed'
             AND target_entity_id IS NOT NULL`,
          [tenantId],
        ),
      ]);
      const userEmail = new Map(usersRes.rows.map((r) => [r.id, r.email]));
      const accountName = new Map(accounts.map((a) => [a.id, a.name]));
      const accountOwner = new Map<string, string>();
      for (const [accountId, fields] of accountFields) {
        const ownerId = fields.get("ownerId");
        if (typeof ownerId === "string") accountOwner.set(accountId, ownerId);
      }
      const nextStep = new Map(
        suggestionRes.rows.map((r) => [
          r.deal_id,
          { actionType: r.action_type, reason: r.reason },
        ]),
      );
      const awaitingIds = new Set(
        actionRes.rows.map((r) => r.target_entity_id),
      );
      const byStage = new Map<string, PipelineDeal[]>();
      for (const stage of PIPELINE_STAGES) byStage.set(stage, []);
      const summary = {
        openValueUsd: 0,
        openDeals: 0,
        weightedValueUsd: 0,
        stalledDeals: 0,
        awaitingApproval: 0,
      };
      const ownerFacet = new Map<string, number>();
      const now = Date.now();
      for (const deal of deals) {
        const fields = dealFields.get(deal.id) ?? new Map<string, unknown>();
        const stageValue = fields.get("stage");
        const stage = typeof stageValue === "string" ? stageValue : "discovery";
        const amountValue = fields.get("amountUsd");
        const amountUsd = typeof amountValue === "number" ? amountValue : null;
        const accountIdValue = fields.get("accountId");
        const accountId =
          typeof accountIdValue === "string" ? accountIdValue : null;
        const ownerId = accountId ? (accountOwner.get(accountId) ?? null) : null;
        if (ownerId) {
          ownerFacet.set(ownerId, (ownerFacet.get(ownerId) ?? 0) + 1);
        }
        const replyValue = fields.get("daysSinceReply");
        const daysSinceReply =
          typeof replyValue === "number" ? replyValue : null;
        const stats = accountId ? activityStats.get(accountId) : undefined;
        const daysSinceActivity =
          daysSinceReply ??
          (stats
            ? Math.max(0, Math.floor((now - stats.lastAt) / 86_400_000))
            : 30);
        const score = scoreDeal({
          stage,
          amountUsd,
          daysSinceActivity,
          activitiesLast14d: stats?.last14d ?? 0,
          hasChampion: fields.get("hasChampion") === true,
          competitorMentioned: fields.get("competitorMentioned") === true,
        });
        const pendingApproval = awaitingIds.has(deal.id);
        const step = nextStep.get(deal.id) ?? null;
        const entry: PipelineDeal = {
          id: deal.id,
          name: deal.name,
          amountUsd,
          accountId,
          accountName: accountId ? (accountName.get(accountId) ?? null) : null,
          owner: ownerId
            ? { id: ownerId, email: userEmail.get(ownerId) ?? null }
            : null,
          stage,
          daysSinceReply,
          winProbability: score.winProbability,
          risk: score.risk,
          confidence: score.confidence,
          pendingApproval,
          nextAction: step ? step.actionType : null,
          nextStep: step ? step.reason : null,
        };
        (byStage.get(stage) ?? []).push(entry);
        if (stage !== "closed") {
          summary.openDeals += 1;
          if (amountUsd) {
            summary.openValueUsd += amountUsd;
            summary.weightedValueUsd +=
              amountUsd * (STAGE_WEIGHTS[stage] ?? 0);
          }
          if (daysSinceReply !== null && daysSinceReply >= 7) {
            summary.stalledDeals += 1;
          }
          if (pendingApproval) summary.awaitingApproval += 1;
        }
      }
      const owners = [...ownerFacet.entries()]
        .map(([id, count]) => ({ id, email: userEmail.get(id) ?? null, count }))
        .sort((a, b) => b.count - a.count);
      const columns = [...byStage.entries()].map(([stage, stageDeals]) => ({
        stage,
        weight: STAGE_WEIGHTS[stage] ?? 0,
        deals: stageDeals.sort((a, b) => (b.amountUsd ?? 0) - (a.amountUsd ?? 0)),
      }));
      return { columns, summary, owners };
    });
  });

  app.post("/api/v1/deals/:id/stage", async (req, reply) => {
    const { id } = req.params as { id: string };
    const body = (req.body ?? {}) as { stage?: unknown };
    if (!TenantId.safeParse(id).success) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "invalid deal id" });
    }
    if (
      typeof body.stage !== "string" ||
      !PIPELINE_STAGES.includes(body.stage)
    ) {
      return reply.status(400).send({
        error: "bad_request",
        message: `stage must be one of: ${PIPELINE_STAGES.join(", ")}`,
      });
    }
    const tenantId = req.ctx.tenantId;
    const stage = body.stage;
    const result = await withTenant(pool, tenantId, async (db) => {
      const action = await createAction(db, {
        tenantId,
        type: "update_stage",
        targetEntityId: id,
        payload: { entityId: id, field: "stage", value: stage },
      });
      return executeAction(db, actorOf(req), tenantId, action.id, executorDeps);
    });
    try {
      const dealName = await withTenant(pool, tenantId, async (db) => {
        const e = await getEntity(db, tenantId, id);
        return e?.name ?? null;
      });
      await emitIntegrationEvent(
        tenantId,
        "deal.stage_changed",
        { dealId: id, dealName, stage },
        `deal.stage:${id}:${stage}:${isoDate(new Date())}`,
      );
    } catch (err) {
      req.log.error(err);
    }
    if (stage === "closed") {
      try {
        await awardDealClosedGamification(tenantId, id);
      } catch (err) {
        req.log.error(err);
      }
    }
    try {
      await withTenant(pool, tenantId, async (db) => {
        await computeWinProbability(db, tenantId, id);
        await computeNextBestAction(db, tenantId, id);
      });
    } catch (err) {
      req.log.error(err);
    }
    return result;
  });

  app.get("/api/v1/deals/:id/detail", async (req, reply) => {
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "invalid deal id" });
    }
    const tenantId = req.ctx.tenantId;
    const detail = await withTenant(pool, tenantId, async (db) => {
      const deal = await getEntity(db, tenantId, id);
      if (!deal || deal.entityType !== "deal") return null;
      const fields = await explainEntity(db, tenantId, id);
      await assertRecordReadable(
        db,
        tenantId,
        req.ctx,
        new Map(fields.map((f) => [f.field, f.value])),
      );
      const fieldValue = (name: string) =>
        fields.find((f) => f.field === name)?.value;
      const stage =
        typeof fieldValue("stage") === "string"
          ? (fieldValue("stage") as string)
          : "discovery";
      const amountValue = fieldValue("amountUsd");
      const amountUsd = typeof amountValue === "number" ? amountValue : null;
      const accountIdValue = fieldValue("accountId");
      const accountId =
        typeof accountIdValue === "string" ? accountIdValue : null;
      const replyValue = fieldValue("daysSinceReply");
      const daysSinceReply =
        typeof replyValue === "number" ? replyValue : null;
      const [activityStats, account] = await Promise.all([
        activityStatsByAccount(db, tenantId),
        accountId ? getEntity(db, tenantId, accountId) : Promise.resolve(null),
      ]);
      const stats = accountId ? activityStats.get(accountId) : undefined;
      const daysSinceActivity =
        daysSinceReply ??
        (stats
          ? Math.max(0, Math.floor((Date.now() - stats.lastAt) / 86_400_000))
          : 30);
      const score = scoreDeal({
        stage,
        amountUsd,
        daysSinceActivity,
        activitiesLast14d: stats?.last14d ?? 0,
        hasChampion: fieldValue("hasChampion") === true,
        competitorMentioned: fieldValue("competitorMentioned") === true,
      });
      let accountInfo = null;
      if (account) {
        const accountFieldList = await listCurrentFields(db, tenantId, account.id);
        const accField = (name: string) =>
          accountFieldList.find((f) => f.field === name)?.value;
        const ownerId = accField("ownerId");
        let ownerEmail: string | null = null;
        if (typeof ownerId === "string") {
          const ownerRes = await db.query<{ email: string }>(
            `SELECT email FROM users WHERE tenant_id = $1 AND id = $2`,
            [tenantId, ownerId],
          );
          ownerEmail = ownerRes.rows[0]?.email ?? null;
        }
        const allDeals = await listEntities(db, tenantId, "deal");
        const allDealFields = await currentFieldsForType(db, tenantId, "deal");
        let openDeals = 0;
        for (const d of allDeals) {
          const f = allDealFields.get(d.id);
          if (!f || f.get("accountId") !== account.id) continue;
          if (f.get("stage") !== "closed") openDeals += 1;
        }
        accountInfo = {
          id: account.id,
          name: account.name,
          segment: typeof accField("segment") === "string" ? accField("segment") : null,
          region: typeof accField("region") === "string" ? accField("region") : null,
          ownerEmail,
          health: accountHealth(openDeals, stats?.lastAt ?? null),
        };
      }
      const suggRes = await db.query<{
        action_type: string;
        reason: string;
        score: string;
      }>(
        `SELECT action_type, reason, score::text FROM inbox_suggestions
         WHERE tenant_id = $1 AND deal_id = $2
         ORDER BY score DESC LIMIT 1`,
        [tenantId, id],
      );
      const suggRow = suggRes.rows[0];
      const pendingRes = await db.query<{
        id: string;
        type: string;
        payload: unknown;
        created_at: string;
      }>(
        `SELECT id, type, payload, created_at::text FROM actions
         WHERE tenant_id = $1 AND target_entity_id = $2 AND status = 'proposed'
         ORDER BY created_at DESC`,
        [tenantId, id],
      );
      const pendingApprovals = pendingRes.rows.map((r) => {
        const payload = (r.payload ?? {}) as {
          amountUsd?: unknown;
          totalUsd?: unknown;
        };
        const amount =
          typeof payload.totalUsd === "number"
            ? payload.totalUsd
            : typeof payload.amountUsd === "number"
              ? payload.amountUsd
              : null;
        return {
          id: r.id,
          type: r.type,
          amountUsd: amount,
          createdAt: r.created_at,
        };
      });
      const people = await listEntities(db, tenantId, "person");
      const personFields = await currentFieldsForType(db, tenantId, "person");
      const contacts = [];
      for (const p of people) {
        const f = personFields.get(p.id);
        if (!f || f.get("accountId") !== accountId) continue;
        const email = f.get("email");
        contacts.push({
          id: p.id,
          name: p.name,
          email: typeof email === "string" ? email : null,
        });
      }
      const activityEntities = await listEntities(db, tenantId, "activity");
      const activityFields = await currentFieldsForType(db, tenantId, "activity");
      const activities = [];
      for (const a of activityEntities) {
        const f = activityFields.get(a.id);
        if (!f || f.get("accountId") !== accountId) continue;
        const subj = f.get("subject") ?? f.get("summary");
        const when = f.get("receivedAt") ?? f.get("startAt");
        activities.push({
          id: a.id,
          title: typeof subj === "string" ? subj : (a.name ?? "Activity"),
          at: typeof when === "string" ? when : a.createdAt,
        });
      }
      activities.sort((a, b) => (b.at ?? "").localeCompare(a.at ?? ""));
      return {
        deal: {
          id: deal.id,
          name: deal.name,
          stage,
          amountUsd,
          contactEmail:
            typeof fieldValue("contactEmail") === "string"
              ? fieldValue("contactEmail")
              : null,
          daysSinceReply,
          hasChampion: fieldValue("hasChampion") === true,
          competitorMentioned: fieldValue("competitorMentioned") === true,
          quoteSent: fieldValue("quoteSent") === true,
        },
        fields,
        score,
        account: accountInfo,
        suggestion: suggRow
          ? {
              actionType: suggRow.action_type,
              reason: suggRow.reason,
              score: Number(suggRow.score),
            }
          : null,
        pendingApprovals,
        contacts,
        activities: activities.slice(0, 10),
      };
    });
    if (!detail) {
      return reply
        .status(404)
        .send({ error: "not_found", message: "deal not found" });
    }
    return detail;
  });

  app.patch("/api/v1/deals/:id", async (req, reply) => {
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "invalid deal id" });
    }
    const body = (req.body ?? {}) as { name?: unknown; fields?: unknown };
    const name = typeof body.name === "string" ? body.name.trim() : undefined;
    if (name !== undefined && !name) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "name cannot be empty" });
    }
    const rawFields =
      body.fields && typeof body.fields === "object" && !Array.isArray(body.fields)
        ? (body.fields as Record<string, unknown>)
        : {};
    const updates: [string, string | number][] = [];
    for (const [key, value] of Object.entries(rawFields)) {
      if (key !== "amountUsd" && key !== "contactEmail") {
        return reply.status(400).send({
          error: "bad_request",
          message: `field ${key} is not editable`,
        });
      }
      if (key === "amountUsd") {
        if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
          return reply.status(400).send({
            error: "bad_request",
            message: "amountUsd must be a non-negative number",
          });
        }
        updates.push([key, value]);
      } else {
        if (typeof value !== "string") {
          return reply.status(400).send({
            error: "bad_request",
            message: "contactEmail must be a string",
          });
        }
        if (!value.trim()) continue;
        updates.push([key, value.trim()]);
      }
    }
    if (name === undefined && updates.length === 0) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "nothing to update" });
    }
    const tenantId = req.ctx.tenantId;
    const deal = await withTenant(pool, tenantId, async (db) => {
      const entity = await getEntity(db, tenantId, id);
      if (!entity || entity.entityType !== "deal") return null;
      if (name) {
        await db.query(
          `UPDATE entities SET name = $1, updated_at = now() WHERE tenant_id = $2 AND id = $3`,
          [name, tenantId, id],
        );
        await setField(db, {
          ...uiField(tenantId, id, "name", name),
          model: "ui/update",
        });
      }
      for (const [field, value] of updates) {
        await setField(db, {
          ...uiField(tenantId, id, field, value),
          model: "ui/update",
        });
      }
      return getEntity(db, tenantId, id);
    });
    if (!deal) {
      return reply
        .status(404)
        .send({ error: "not_found", message: "deal not found" });
    }
    return { deal };
  });

  app.post("/api/v1/deal-desk/simulate", async (req) => {
    const body = (req.body ?? {}) as {
      listUsd?: unknown;
      discountPct?: unknown;
      termMonths?: unknown;
    };
    const listUsd =
      typeof body.listUsd === "number" &&
      Number.isFinite(body.listUsd) &&
      body.listUsd >= 0
        ? body.listUsd
        : 0;
    const discountPct =
      typeof body.discountPct === "number" && Number.isFinite(body.discountPct)
        ? Math.min(100, Math.max(0, body.discountPct))
        : 0;
    const termMonths =
      typeof body.termMonths === "number" && body.termMonths >= 1
        ? Math.min(120, Math.round(body.termMonths))
        : 12;
    const tenantId = req.ctx.tenantId;
    const netArrUsd = Math.round(listUsd * (1 - discountPct / 100));
    const tcvUsd = Math.round(netArrUsd * (termMonths / 12));
    const actor: Actor = { userId: req.ctx.userId, roles: req.ctx.roles };
    const quoteDecision = authorize(actor, {
      type: "generate_quote",
      tenantId,
      amountUsd: netArrUsd,
    });
    const discountDecision = authorize(actor, {
      type: "apply_discount",
      tenantId,
      discountPct,
    });
    return {
      netArrUsd,
      tcvUsd,
      quoteDecision,
      discountDecision,
      thresholds: {
        quoteUsd: QUOTE_APPROVAL_THRESHOLD_USD,
        discountPct: DISCOUNT_APPROVAL_THRESHOLD_PCT,
      },
    };
  });

  app.get("/api/v1/applets", async (req) => {
    const roles = req.ctx.roles;
    return {
      applets: APPLET_CATALOG.filter((a) =>
        a.roles.some((r) => roles.includes(r)),
      ),
    };
  });

  app.get("/api/v1/me/dashboard", async (req) => {
    const tenantId = req.ctx.tenantId;
    const userId = req.ctx.userId;
    if (!userId) return { layout: defaultLayout(req.ctx.roles) };
    const saved = await withTenant(pool, tenantId, (db) =>
      getDashboard(db, tenantId, userId),
    );
    return { layout: saved?.layout ?? defaultLayout(req.ctx.roles) };
  });

  app.put("/api/v1/me/dashboard", async (req, reply) => {
    const body = (req.body ?? {}) as { layout?: { applets?: unknown } };
    const raw = body.layout?.applets;
    if (!Array.isArray(raw) || raw.length > 12) {
      return reply.status(400).send({
        error: "bad_request",
        message: "layout.applets must be an array of at most 12 entries",
      });
    }
    const applets: { id: string; span: number }[] = [];
    for (const entry of raw) {
      const e = entry as { id?: unknown; span?: unknown };
      const def = APPLET_CATALOG.find((a) => a.id === e.id);
      if (!def) {
        return reply.status(400).send({
          error: "bad_request",
          message: `unknown applet: ${String(e.id)}`,
        });
      }
      if (!def.roles.some((r) => req.ctx.roles.includes(r))) {
        return reply.status(400).send({
          error: "bad_request",
          message: `applet not available for your role: ${def.id}`,
        });
      }
      applets.push({ id: def.id, span: e.span === 2 ? 2 : 1 });
    }
    const userId = req.ctx.userId;
    if (!userId) {
      return reply
        .status(401)
        .send({ error: "unauthorized", message: "sign in to save a dashboard" });
    }
    const tenantId = req.ctx.tenantId;
    const saved = await withTenant(pool, tenantId, (db) =>
      saveDashboard(db, tenantId, userId, { applets }),
    );
    return { layout: saved.layout };
  });

  app.get("/api/v1/me/model-usage", async (req) => {
    const tenantId = req.ctx.tenantId;
    return withTenant(pool, tenantId, async (db) => {
      const res = await db.query<{ calls: string; cost: string }>(
        `SELECT count(*)::text AS calls,
                COALESCE(sum(cost_usd), 0)::text AS cost
         FROM model_calls
         WHERE tenant_id = $1 AND created_at > now() - interval '7 days'`,
        [tenantId],
      );
      const row = res.rows[0];
      return {
        calls: Number(row?.calls ?? 0),
        costUsd: Number(row?.cost ?? 0),
      };
    });
  });

  // Idempotent send: one clientRequestId -> at most one action + one execution.
  app.post("/api/v1/actions/send", async (req, reply) => {
    const body = (req.body ?? {}) as {
      clientRequestId?: unknown;
      to?: unknown;
      subject?: unknown;
      bodyText?: unknown;
      targetEntityId?: unknown;
    };
    const clientRequestId =
      typeof body.clientRequestId === "string" ? body.clientRequestId : "";
    const to = typeof body.to === "string" ? body.to : "";
    const subject = typeof body.subject === "string" ? body.subject : "";
    const bodyText = typeof body.bodyText === "string" ? body.bodyText : "";
    if (!clientRequestId || !to || !subject || !bodyText) {
      return reply.status(400).send({
        error: "bad_request",
        message: "clientRequestId, to, subject, and bodyText are required",
      });
    }
    const tenantId = req.ctx.tenantId;
    const targetEntityId =
      typeof body.targetEntityId === "string" ? body.targetEntityId : null;
    const result = await withTenant(pool, tenantId, async (db) => {
      let action = await getActionByIdempotencyKey(
        db,
        tenantId,
        `send:${clientRequestId}`,
      );
      if (!action) {
        action = await createAction(db, {
          tenantId,
          type: "send_email",
          targetEntityId,
          payload: { to, subject, bodyText },
          idempotencyKey: `send:${clientRequestId}`,
        });
      }
      const executed = await executeAction(
        db,
        actorOf(req),
        tenantId,
        action.id,
        executorDeps,
      );
      return executed;
    });
    return result;
  });

  app.get("/api/v1/people", async (req) => {
    const tenantId = req.ctx.tenantId;
    const q = req.query as {
      limit?: string;
      offset?: string;
      q?: string;
      role?: string;
    };
    const limit = Math.min(200, Math.max(1, Number(q.limit ?? 50) || 50));
    const offset = Math.max(0, Number(q.offset ?? 0) || 0);
    const search =
      typeof q.q === "string" && q.q.trim()
        ? q.q.trim().toLowerCase()
        : undefined;
    const roleFilter =
      q.role === "buyer" || q.role === "champion" || q.role === "legal" || q.role === "other"
        ? q.role
        : undefined;
    return withTenant(pool, tenantId, async (db) => {
      const [allPeople, personFields, accounts, activityStats, deals, dealFields] =
        await Promise.all([
          listEntities(db, tenantId, "person"),
          currentFieldsForType(db, tenantId, "person", ["email", "title", "accountId", "name"]),
          listEntities(db, tenantId, "account"),
          activityStatsByAccount(db, tenantId),
          listEntities(db, tenantId, "deal"),
          currentFieldsForType(db, tenantId, "deal", ["accountId", "stage", "amountUsd"]),
        ]);
      const accountNames = new Map(accounts.map((a) => [a.id, a.name]));
      const topDeal = new Map<
        string,
        { id: string; name: string | null; amountUsd: number | null; stage: string }
      >();
      for (const deal of deals) {
        const f = dealFields.get(deal.id);
        if (!f) continue;
        const accountId = f.get("accountId");
        if (typeof accountId !== "string") continue;
        const stage =
          typeof f.get("stage") === "string"
            ? (f.get("stage") as string)
            : "discovery";
        if (stage === "closed") continue;
        const amount =
          typeof f.get("amountUsd") === "number"
            ? (f.get("amountUsd") as number)
            : null;
        const cur = topDeal.get(accountId);
        if (!cur || (amount ?? 0) > (cur.amountUsd ?? 0)) {
          topDeal.set(accountId, {
            id: deal.id,
            name: deal.name,
            amountUsd: amount,
            stage,
          });
        }
      }
      const pendingRes = await db.query<{ target_entity_id: string }>(
        `SELECT DISTINCT target_entity_id FROM actions
         WHERE tenant_id = $1 AND status = 'proposed'
           AND target_entity_id IS NOT NULL`,
        [tenantId],
      );
      const pendingTargets = new Set(
        pendingRes.rows.map((r) => r.target_entity_id),
      );
      const now = Date.now();
      const DAY = 86_400_000;
      const personInfo = (personId: string, name: string | null) => {
        const f = personFields.get(personId);
        const str = (k: string) =>
          typeof f?.get(k) === "string" ? (f.get(k) as string) : null;
        const title = str("title");
        const email = str("email");
        const accountId = str("accountId");
        const stats = accountId ? activityStats.get(accountId) : undefined;
        const lastTouch = stats ? stats.lastAt : null;
        const daysSince =
          lastTouch === null ? null : Math.floor((now - lastTouch) / DAY);
        const role = buyingGroup(title);
        const deal = accountId ? topDeal.get(accountId) : undefined;
        let status: string;
        if (
          accountId &&
          (pendingTargets.has(accountId) || (deal && pendingTargets.has(deal.id)))
        ) {
          status = "Action due";
        } else if (daysSince === null) {
          status = "No touch yet";
        } else if (daysSince > 14) {
          status = "Stalled " + daysSince + "d";
        } else {
          status = "Engaged";
        }
        return {
          id: personId,
          name: name ?? str("name"),
          email,
          title,
          role,
          accountId,
          accountName: accountId ? (accountNames.get(accountId) ?? null) : null,
          activeDeal: deal
            ? {
                id: deal.id,
                name: deal.name,
                amountUsd: deal.amountUsd,
                stage: deal.stage,
              }
            : null,
          lastTouchAt: lastTouch === null ? null : new Date(lastTouch).toISOString(),
          status,
        };
      };
      const all = allPeople.map((p) => personInfo(p.id, p.name));
      const roles = { buyer: 0, champion: 0, legal: 0, other: 0 };
      const accountSet = new Set<string>();
      let engagedThisWeek = 0;
      let staleThreads = 0;
      for (const p of all) {
        roles[p.role] += 1;
        if (p.accountId) accountSet.add(p.accountId);
        var touch = p.lastTouchAt ? new Date(p.lastTouchAt).getTime() : null;
        if (touch !== null && now - touch < 7 * DAY) engagedThisWeek += 1;
        if (touch === null || now - touch > 14 * DAY) staleThreads += 1;
      }
      const filtered = all.filter((p) => {
        if (roleFilter && p.role !== roleFilter) return false;
        if (!search) return true;
        return [p.name, p.email, p.title, p.accountName]
          .join(" ")
          .toLowerCase()
          .includes(search);
      });
      return {
        people: filtered.slice(offset, offset + limit),
        total: filtered.length,
        limit,
        offset,
        summary: {
          total: all.length,
          accounts: accountSet.size,
          decisionMakers: roles.buyer,
          engagedThisWeek,
          staleThreads,
          roles,
        },
      };
    });
  });

  const CASE_STATUSES = [
    "new",
    "in_progress",
    "awaiting_customer",
    "resolved",
    "closed",
  ];
  const CASE_PRIORITIES = ["low", "medium", "high", "urgent"];

  app.get("/api/v1/cases", async (req) => {
    const tenantId = req.ctx.tenantId;
    const q = req.query as {
      limit?: string;
      offset?: string;
      status?: string;
      q?: string;
    };
    const limit = Math.min(200, Math.max(1, Number(q.limit ?? 50) || 50));
    const offset = Math.max(0, Number(q.offset ?? 0) || 0);
    const statusFilter =
      typeof q.status === "string" && CASE_STATUSES.includes(q.status)
        ? q.status
        : undefined;
    const search =
      typeof q.q === "string" && q.q.trim()
        ? q.q.trim().toLowerCase()
        : undefined;
    return withTenant(pool, tenantId, async (db) => {
      const [all, fields, accounts] = await Promise.all([
        listEntities(db, tenantId, "case", { order: "desc" }),
        currentFieldsForType(db, tenantId, "case", ["subject", "status", "priority", "accountId", "dueAt"]),
        listEntities(db, tenantId, "account"),
      ]);
      const accountNames = new Map(accounts.map((a) => [a.id, a.name]));
      const items = [];
      for (const c of all) {
        const f = fields.get(c.id) ?? new Map<string, unknown>();
        const status = String(f.get("status") ?? "new");
        if (statusFilter && status !== statusFilter) continue;
        const subject = String(f.get("subject") ?? c.name ?? "Case");
        const accountId =
          typeof f.get("accountId") === "string"
            ? (f.get("accountId") as string)
            : null;
        const hay = (
          subject + " " + (accountId ? (accountNames.get(accountId) ?? "") : "")
        ).toLowerCase();
        if (search && hay.indexOf(search) === -1) continue;
        items.push({
          id: c.id,
          subject,
          status,
          priority: String(f.get("priority") ?? "medium"),
          accountId,
          accountName: accountId ? (accountNames.get(accountId) ?? null) : null,
          dueAt: typeof f.get("dueAt") === "string" ? f.get("dueAt") : null,
          createdAt: c.createdAt,
          updatedAt: c.updatedAt,
        });
      }
      return {
        cases: items.slice(offset, offset + limit),
        total: items.length,
        limit,
        offset,
      };
    });
  });

  app.post("/api/v1/cases", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as {
      subject?: unknown;
      description?: unknown;
      accountId?: unknown;
      priority?: unknown;
      dueAt?: unknown;
    };
    const subject = typeof body.subject === "string" ? body.subject.trim() : "";
    if (!subject) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "subject is required" });
    }
    const description =
      typeof body.description === "string" ? body.description.trim() : "";
    const accountId =
      typeof body.accountId === "string" && body.accountId
        ? body.accountId
        : null;
    const priority =
      typeof body.priority === "string" && CASE_PRIORITIES.includes(body.priority)
        ? body.priority
        : "medium";
    const dueAt =
      typeof body.dueAt === "string" &&
      !Number.isNaN(new Date(body.dueAt).getTime())
        ? new Date(body.dueAt).toISOString()
        : null;
    const tenantId = req.ctx.tenantId;
    const created = await withTenant(pool, tenantId, async (db) => {
      if (accountId) {
        const account = await getEntity(db, tenantId, accountId);
        if (!account || account.entityType !== "account") {
          throw Object.assign(new Error("linked account not found"), {
            statusCode: 400,
          });
        }
      }
      const entity = await createEntity(db, {
        tenantId,
        entityType: "case",
        name: subject,
      });
      const field = (key: string, value: unknown) =>
        uiField(tenantId, entity.id, key, value);
      await setField(db, field("subject", subject));
      await setField(db, field("status", "new"));
      await setField(db, field("priority", priority));
      if (description) await setField(db, field("description", description));
      if (accountId) await setField(db, field("accountId", accountId));
      if (dueAt) await setField(db, field("dueAt", dueAt));
      const caseFields = new Map<string, unknown>([
        ["subject", subject],
        ["status", "new"],
        ["priority", priority],
        ...(accountId ? ([["accountId", accountId]] as [string, unknown][]) : []),
        ...(description ? ([["description", description]] as [string, unknown][]) : []),
      ]);
      await assignCaseOmnichannel(db, tenantId, entity.id, entity.createdAt, caseFields);
      return entity;
    });
    return reply.status(201).send({ case: created });
  });

  app.get("/api/v1/cases/:id", async (req, reply) => {
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "invalid case id" });
    }
    const tenantId = req.ctx.tenantId;
    const detail = await withTenant(pool, tenantId, async (db) => {
      const entity = await getEntity(db, tenantId, id);
      if (!entity || entity.entityType !== "case") return null;
      const fields = await explainEntity(db, tenantId, id);
      const fmap = new Map(fields.map((f) => [f.field, f.value]));
      await assertRecordReadable(db, tenantId, req.ctx, fmap);
      const accountId =
        typeof fmap.get("accountId") === "string"
          ? (fmap.get("accountId") as string)
          : null;
      const account = accountId ? await getEntity(db, tenantId, accountId) : null;
      return {
        entity,
        fields,
        account: account ? { id: account.id, name: account.name } : null,
      };
    });
    if (!detail) {
      return reply
        .status(404)
        .send({ error: "not_found", message: "case not found" });
    }
    return detail;
  });

  app.patch("/api/v1/cases/:id", async (req, reply) => {
    requireWriter(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "invalid case id" });
    }
    const body = (req.body ?? {}) as {
      status?: unknown;
      priority?: unknown;
      resolution?: unknown;
      subject?: unknown;
    };
    const updates: [string, string][] = [];
    if (typeof body.status === "string") {
      if (!CASE_STATUSES.includes(body.status)) {
        return reply.status(400).send({
          error: "bad_request",
          message: "status must be one of: " + CASE_STATUSES.join(", "),
        });
      }
      updates.push(["status", body.status]);
    }
    if (typeof body.priority === "string") {
      if (!CASE_PRIORITIES.includes(body.priority)) {
        return reply
          .status(400)
          .send({ error: "bad_request", message: "invalid priority" });
      }
      updates.push(["priority", body.priority]);
    }
    if (typeof body.resolution === "string" && body.resolution.trim()) {
      updates.push(["resolution", body.resolution.trim()]);
    }
    if (typeof body.subject === "string" && body.subject.trim()) {
      updates.push(["subject", body.subject.trim()]);
    }
    if (!updates.length) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "nothing to update" });
    }
    const tenantId = req.ctx.tenantId;
    const updated = await withTenant(pool, tenantId, async (db) => {
      const entity = await getEntity(db, tenantId, id);
      if (!entity || entity.entityType !== "case") return null;
      for (const [key, value] of updates) {
        await setField(db, {
          ...uiField(tenantId, id, key, value),
          model: "ui/update",
        });
      }
      const subjectUpdate = updates.find(([k]) => k === "subject");
      if (subjectUpdate) {
        await db.query(
          `UPDATE entities SET name = $1, updated_at = now() WHERE tenant_id = $2 AND id = $3`,
          [subjectUpdate[1], tenantId, id],
        );
      }
      const statusUpdate = updates.find(([k]) => k === "status");
      if (statusUpdate) {
        const nextStatus = statusUpdate[1];
        if (nextStatus === "in_progress" || nextStatus === "awaiting_customer" || nextStatus === "resolved" || nextStatus === "closed") {
          await markSlaFirstResponse(db, tenantId, id, new Date());
        }
        if (nextStatus === "resolved" || nextStatus === "closed") {
          await markSlaResolved(db, tenantId, id, new Date());
        }
      }
      return getEntity(db, tenantId, id);
    });
    if (!updated) {
      return reply
        .status(404)
        .send({ error: "not_found", message: "case not found" });
    }
    return { case: updated };
  });

  const LEAD_STATUSES = ["new", "in_process", "converted", "recycled", "dead"];

  app.get("/api/v1/leads", async (req) => {
    const tenantId = req.ctx.tenantId;
    const q = req.query as {
      limit?: string;
      offset?: string;
      status?: string;
      q?: string;
    };
    const limit = Math.min(200, Math.max(1, Number(q.limit ?? 50) || 50));
    const offset = Math.max(0, Number(q.offset ?? 0) || 0);
    const statusFilter =
      typeof q.status === "string" && LEAD_STATUSES.includes(q.status)
        ? q.status
        : undefined;
    const search =
      typeof q.q === "string" && q.q.trim()
        ? q.q.trim().toLowerCase()
        : undefined;
    return withTenant(pool, tenantId, async (db) => {
      const [all, fields] = await Promise.all([
        listEntities(db, tenantId, "lead", { order: "desc" }),
        currentFieldsForType(db, tenantId, "lead", ["company", "email", "title", "status", "source", "firstName", "lastName"]),
      ]);
      const items = [];
      for (const lead of all) {
        const f = fields.get(lead.id) ?? new Map<string, unknown>();
        const status = String(f.get("status") ?? "new");
        if (statusFilter && status !== statusFilter) continue;
        const name =
          [f.get("firstName"), f.get("lastName")]
            .filter((v): v is string => typeof v === "string" && v.length > 0)
            .join(" ") || lead.name || "Lead";
        const company = typeof f.get("company") === "string" ? (f.get("company") as string) : null;
        const email = typeof f.get("email") === "string" ? (f.get("email") as string) : null;
        const hay = (name + " " + (company ?? "") + " " + (email ?? "")).toLowerCase();
        if (search && hay.indexOf(search) === -1) continue;
        items.push({
          id: lead.id,
          name,
          company,
          email,
          title: typeof f.get("title") === "string" ? f.get("title") : null,
          source: typeof f.get("source") === "string" ? f.get("source") : null,
          status,
          createdAt: lead.createdAt,
          updatedAt: lead.updatedAt,
        });
      }
      return {
        leads: items.slice(offset, offset + limit),
        total: items.length,
        limit,
        offset,
      };
    });
  });

  app.post("/api/v1/leads", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as {
      firstName?: unknown;
      lastName?: unknown;
      company?: unknown;
      title?: unknown;
      email?: unknown;
      source?: unknown;
      description?: unknown;
    };
    const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
    const firstName = str(body.firstName);
    const lastName = str(body.lastName);
    const company = str(body.company);
    const email = str(body.email).toLowerCase();
    if (!firstName && !lastName && !company) {
      return reply.status(400).send({
        error: "bad_request",
        message: "a name or company is required",
      });
    }
    if (email && !email.includes("@")) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "email must contain @" });
    }
    const tenantId = req.ctx.tenantId;
    const displayName =
      [firstName, lastName].filter(Boolean).join(" ") || company || email;
    const lead = await withTenant(pool, tenantId, async (db) => {
      const entity = await createEntity(db, {
        tenantId,
        entityType: "lead",
        name: displayName,
      });
      const field = (key: string, value: unknown) =>
        uiField(tenantId, entity.id, key, value);
      await setField(db, field("status", "new"));
      if (firstName) await setField(db, field("firstName", firstName));
      if (lastName) await setField(db, field("lastName", lastName));
      if (company) await setField(db, field("company", company));
      if (email) await setField(db, field("email", email));
      const title = str(body.title);
      if (title) await setField(db, field("title", title));
      const source = str(body.source);
      if (source) await setField(db, field("source", source));
      const description = str(body.description);
      if (description) await setField(db, field("description", description));
      await autoAssignTerritory(db, tenantId, entity.id);
      return entity;
    });
    try {
      await withTenant(pool, tenantId, (db) => computeLeadScore(db, tenantId, lead.id));
    } catch (err) {
      req.log.error(err);
    }
    return reply.status(201).send({ lead });
  });

  app.get("/api/v1/leads/:id", async (req, reply) => {
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "invalid lead id" });
    }
    const tenantId = req.ctx.tenantId;
    const detail = await withTenant(pool, tenantId, async (db) => {
      const entity = await getEntity(db, tenantId, id);
      if (!entity || entity.entityType !== "lead") return null;
      const fields = await explainEntity(db, tenantId, id);
      const fmap = new Map(fields.map((f) => [f.field, f.value]));
      const accountId =
        typeof fmap.get("convertedAccountId") === "string"
          ? (fmap.get("convertedAccountId") as string)
          : null;
      const account = accountId ? await getEntity(db, tenantId, accountId) : null;
      return {
        entity,
        fields,
        convertedAccount: account ? { id: account.id, name: account.name } : null,
      };
    });
    if (!detail) {
      return reply
        .status(404)
        .send({ error: "not_found", message: "lead not found" });
    }
    return detail;
  });

  app.patch("/api/v1/leads/:id", async (req, reply) => {
    requireWriter(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "invalid lead id" });
    }
    const body = (req.body ?? {}) as { status?: unknown; source?: unknown; description?: unknown };
    const updates: [string, string][] = [];
    if (typeof body.status === "string") {
      if (!LEAD_STATUSES.includes(body.status)) {
        return reply.status(400).send({
          error: "bad_request",
          message: "status must be one of: " + LEAD_STATUSES.join(", "),
        });
      }
      updates.push(["status", body.status]);
    }
    if (typeof body.source === "string" && body.source.trim()) {
      updates.push(["source", body.source.trim()]);
    }
    if (typeof body.description === "string" && body.description.trim()) {
      updates.push(["description", body.description.trim()]);
    }
    if (!updates.length) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "nothing to update" });
    }
    const tenantId = req.ctx.tenantId;
    const updated = await withTenant(pool, tenantId, async (db) => {
      const entity = await getEntity(db, tenantId, id);
      if (!entity || entity.entityType !== "lead") return null;
      for (const [key, value] of updates) {
        await setField(db, {
          ...uiField(tenantId, id, key, value),
          model: "ui/update",
        });
      }
      return getEntity(db, tenantId, id);
    });
    if (!updated) {
      return reply
        .status(404)
        .send({ error: "not_found", message: "lead not found" });
    }
    return { lead: updated };
  });

  app.post("/api/v1/leads/:id/convert", async (req, reply) => {
    requireWriter(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "invalid lead id" });
    }
    const body = (req.body ?? {}) as { createDeal?: unknown; amountUsd?: unknown };
    const tenantId = req.ctx.tenantId;
    const result = await withTenant(pool, tenantId, async (db) => {
      const lead = await getEntity(db, tenantId, id);
      if (!lead || lead.entityType !== "lead") return null;
      const current = await listCurrentFields(db, tenantId, id);
      const fmap = new Map(current.map((f) => [f.field, f.value]));
      if (fmap.get("status") === "converted") {
        throw Object.assign(new Error("this lead was already converted"), {
          statusCode: 400,
        });
      }
      const str = (k: string) =>
        typeof fmap.get(k) === "string" ? (fmap.get(k) as string).trim() : "";
      const company = str("company");
      const email = str("email").toLowerCase();
      const personName =
        [str("firstName"), str("lastName")].filter(Boolean).join(" ") ||
        lead.name ||
        email ||
        "Lead contact";
      let accountId: string | null = null;
      if (company) {
        const accounts = await listEntities(db, tenantId, "account");
        const found = accounts.find(
          (a) => (a.name ?? "").trim().toLowerCase() === company.toLowerCase(),
        );
        if (found) {
          accountId = found.id;
        } else {
          const account = await createEntity(db, {
            tenantId,
            entityType: "account",
            name: company,
          });
          await setField(db, uiField(tenantId, account.id, "name", company));
          accountId = account.id;
        }
      }
      let personId: string | null = null;
      if (email) {
        personId = await findEntityIdByFieldValue(
          db,
          tenantId,
          "person",
          "email",
          email,
        );
      }
      if (!personId) {
        const person = await createEntity(db, {
          tenantId,
          entityType: "person",
          name: personName,
        });
        await setField(db, uiField(tenantId, person.id, "name", personName));
        if (email) {
          await setField(db, uiField(tenantId, person.id, "email", email));
        }
        if (accountId) {
          await setField(db, uiField(tenantId, person.id, "accountId", accountId));
        }
        personId = person.id;
      }
      let dealId: string | null = null;
      if (body.createDeal === true && accountId) {
        const dealName =
          (company || personName) + " - New opportunity";
        const deal = await createEntity(db, {
          tenantId,
          entityType: "deal",
          name: dealName,
        });
        const dealField = (key: string, value: unknown) =>
          uiField(tenantId, deal.id, key, value);
        await setField(db, dealField("name", dealName));
        await setField(db, dealField("stage", "discovery"));
        await setField(db, dealField("accountId", accountId));
        if (
          typeof body.amountUsd === "number" &&
          Number.isFinite(body.amountUsd) &&
          body.amountUsd >= 0
        ) {
          await setField(db, dealField("amountUsd", body.amountUsd));
        }
        dealId = deal.id;
      }
      const convertField = (key: string, value: unknown) => ({
        ...uiField(tenantId, id, key, value),
        model: "ui/update",
      });
      await setField(db, convertField("status", "converted"));
      if (accountId) await setField(db, convertField("convertedAccountId", accountId));
      if (personId) await setField(db, convertField("convertedPersonId", personId));
      if (dealId) await setField(db, convertField("convertedDealId", dealId));
      return { accountId, personId, dealId };
    });
    if (!result) {
      return reply
        .status(404)
        .send({ error: "not_found", message: "lead not found" });
    }
    return result;
  });

  const CONTRACT_STATUSES = ["draft", "active", "expiring", "expired", "terminated"];

  app.get("/api/v1/contracts", async (req) => {
    const tenantId = req.ctx.tenantId;
    const q = req.query as { limit?: string; offset?: string; status?: string; q?: string };
    const limit = Math.min(200, Math.max(1, Number(q.limit ?? 50) || 50));
    const offset = Math.max(0, Number(q.offset ?? 0) || 0);
    const statusFilter = typeof q.status === "string" && CONTRACT_STATUSES.includes(q.status) ? q.status : undefined;
    const search = typeof q.q === "string" && q.q.trim() ? q.q.trim().toLowerCase() : undefined;
    return withTenant(pool, tenantId, async (db) => {
      const [all, fields, accounts] = await Promise.all([
        listEntities(db, tenantId, "contract", { order: "desc" }),
        currentFieldsForType(db, tenantId, "contract", ["status", "accountId", "valueUsd", "startDate", "endDate"]),
        listEntities(db, tenantId, "account"),
      ]);
      const accountNames = new Map(accounts.map((a) => [a.id, a.name]));
      const items = [];
      for (const contract of all) {
        const f = fields.get(contract.id) ?? new Map<string, unknown>();
        const status = String(f.get("status") ?? "draft");
        if (statusFilter && status !== statusFilter) continue;
        const accountId = typeof f.get("accountId") === "string" ? (f.get("accountId") as string) : null;
        const accountName = accountId ? (accountNames.get(accountId) ?? null) : null;
        const name = contract.name ?? "Contract";
        if (search && (name + " " + (accountName ?? "")).toLowerCase().indexOf(search) === -1) continue;
        items.push({
          id: contract.id,
          name,
          accountId,
          accountName,
          status,
          valueUsd: typeof f.get("valueUsd") === "number" ? (f.get("valueUsd") as number) : null,
          startDate: typeof f.get("startDate") === "string" ? f.get("startDate") : null,
          endDate: typeof f.get("endDate") === "string" ? f.get("endDate") : null,
          createdAt: contract.createdAt,
        });
      }
      return { contracts: items.slice(offset, offset + limit), total: items.length, limit, offset };
    });
  });

  app.post("/api/v1/contracts", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as { name?: unknown; accountId?: unknown; valueUsd?: unknown; startDate?: unknown; endDate?: unknown; notes?: unknown };
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name) return reply.status(400).send({ error: "bad_request", message: "name is required" });
    const accountId = typeof body.accountId === "string" && body.accountId ? body.accountId : null;
    const valueUsd = typeof body.valueUsd === "number" && Number.isFinite(body.valueUsd) && body.valueUsd >= 0 ? body.valueUsd : null;
    const dateOf = (v: unknown) => (typeof v === "string" && !Number.isNaN(new Date(v).getTime()) ? new Date(v).toISOString().slice(0, 10) : null);
    const startDate = dateOf(body.startDate);
    const endDate = dateOf(body.endDate);
    const notes = typeof body.notes === "string" ? body.notes.trim() : "";
    const tenantId = req.ctx.tenantId;
    const contract = await withTenant(pool, tenantId, async (db) => {
      if (accountId) {
        const account = await getEntity(db, tenantId, accountId);
        if (!account || account.entityType !== "account") throw Object.assign(new Error("linked account not found"), { statusCode: 400 });
      }
      const entity = await createEntity(db, { tenantId, entityType: "contract", name });
      const field = (k: string, v: unknown) => uiField(tenantId, entity.id, k, v);
      await setField(db, field("name", name));
      await setField(db, field("status", "draft"));
      if (accountId) await setField(db, field("accountId", accountId));
      if (valueUsd !== null) await setField(db, field("valueUsd", valueUsd));
      if (startDate) await setField(db, field("startDate", startDate));
      if (endDate) await setField(db, field("endDate", endDate));
      if (notes) await setField(db, field("notes", notes));
      return entity;
    });
    return reply.status(201).send({ contract });
  });

  app.patch("/api/v1/contracts/:id", async (req, reply) => {
    requireWriter(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) return reply.status(400).send({ error: "bad_request", message: "invalid contract id" });
    const body = (req.body ?? {}) as { status?: unknown; valueUsd?: unknown; endDate?: unknown };
    const updates: [string, unknown][] = [];
    if (typeof body.status === "string") {
      if (!CONTRACT_STATUSES.includes(body.status)) return reply.status(400).send({ error: "bad_request", message: "status must be one of: " + CONTRACT_STATUSES.join(", ") });
      updates.push(["status", body.status]);
    }
    if (typeof body.valueUsd === "number" && Number.isFinite(body.valueUsd) && body.valueUsd >= 0) updates.push(["valueUsd", body.valueUsd]);
    if (typeof body.endDate === "string" && !Number.isNaN(new Date(body.endDate).getTime())) updates.push(["endDate", new Date(body.endDate).toISOString().slice(0, 10)]);
    if (!updates.length) return reply.status(400).send({ error: "bad_request", message: "nothing to update" });
    const tenantId = req.ctx.tenantId;
    const updated = await withTenant(pool, tenantId, async (db) => {
      const entity = await getEntity(db, tenantId, id);
      if (!entity || entity.entityType !== "contract") return null;
      for (const [key, value] of updates) {
        await setField(db, { ...uiField(tenantId, id, key, value), model: "ui/update" });
      }
      return getEntity(db, tenantId, id);
    });
    if (!updated) return reply.status(404).send({ error: "not_found", message: "contract not found" });
    return { contract: updated };
  });

  const DOCUMENT_KINDS = ["proposal", "contract", "security", "sow", "invoice", "other"];

  app.get("/api/v1/documents", async (req) => {
    const tenantId = req.ctx.tenantId;
    const q = req.query as { limit?: string; offset?: string; kind?: string; q?: string; folderId?: string };
    const limit = Math.min(200, Math.max(1, Number(q.limit ?? 50) || 50));
    const offset = Math.max(0, Number(q.offset ?? 0) || 0);
    const kindFilter = typeof q.kind === "string" && DOCUMENT_KINDS.includes(q.kind) ? q.kind : undefined;
    const folderFilter = q.folderId && TenantId.safeParse(q.folderId).success ? q.folderId : undefined;
    const search = typeof q.q === "string" && q.q.trim() ? q.q.trim().toLowerCase() : undefined;
    return withTenant(pool, tenantId, async (db) => {
      const [all, fields, accounts] = await Promise.all([
        listEntities(db, tenantId, "document", { order: "desc" }),
        currentFieldsForType(db, tenantId, "document", ["kind", "accountId", "dealId", "status", "url", "notes", "folderId"]),
        listEntities(db, tenantId, "account"),
      ]);
      const accountNames = new Map(accounts.map((a) => [a.id, a.name]));
      const items = [];
      for (const doc of all) {
        const f = fields.get(doc.id) ?? new Map<string, unknown>();
        const kind = String(f.get("kind") ?? "other");
        if (kindFilter && kind !== kindFilter) continue;
        if (folderFilter && f.get("folderId") !== folderFilter) continue;
        const accountId = typeof f.get("accountId") === "string" ? (f.get("accountId") as string) : null;
        const accountName = accountId ? (accountNames.get(accountId) ?? null) : null;
        const title = doc.name ?? "Document";
        if (search && (title + " " + (accountName ?? "")).toLowerCase().indexOf(search) === -1) continue;
        items.push({
          id: doc.id,
          title,
          kind,
          status: String(f.get("status") ?? "draft"),
          accountId,
          accountName,
          dealId: typeof f.get("dealId") === "string" ? f.get("dealId") : null,
          url: typeof f.get("url") === "string" ? f.get("url") : null,
          folderId: typeof f.get("folderId") === "string" ? f.get("folderId") : null,
          notes: typeof f.get("notes") === "string" ? f.get("notes") : null,
          createdAt: doc.createdAt,
        });
      }
      return { documents: items.slice(offset, offset + limit), total: items.length, limit, offset };
    });
  });

  app.post("/api/v1/documents", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as { title?: unknown; kind?: unknown; accountId?: unknown; dealId?: unknown; url?: unknown; notes?: unknown };
    const title = typeof body.title === "string" ? body.title.trim() : "";
    if (!title) return reply.status(400).send({ error: "bad_request", message: "title is required" });
    const kind = typeof body.kind === "string" && DOCUMENT_KINDS.includes(body.kind) ? body.kind : "other";
    const accountId = typeof body.accountId === "string" && body.accountId ? body.accountId : null;
    const dealId = typeof body.dealId === "string" && body.dealId ? body.dealId : null;
    const url = typeof body.url === "string" ? body.url.trim() : "";
    const notes = typeof body.notes === "string" ? body.notes.trim() : "";
    const tenantId = req.ctx.tenantId;
    const document = await withTenant(pool, tenantId, async (db) => {
      if (accountId) {
        const account = await getEntity(db, tenantId, accountId);
        if (!account || account.entityType !== "account") throw Object.assign(new Error("linked account not found"), { statusCode: 400 });
      }
      if (dealId) {
        const deal = await getEntity(db, tenantId, dealId);
        if (!deal || deal.entityType !== "deal") throw Object.assign(new Error("linked deal not found"), { statusCode: 400 });
      }
      const entity = await createEntity(db, { tenantId, entityType: "document", name: title });
      const field = (k: string, v: unknown) => uiField(tenantId, entity.id, k, v);
      await setField(db, field("title", title));
      await setField(db, field("kind", kind));
      await setField(db, field("status", "draft"));
      if (accountId) await setField(db, field("accountId", accountId));
      if (dealId) await setField(db, field("dealId", dealId));
      if (url) await setField(db, field("url", url));
      if (notes) await setField(db, field("notes", notes));
      return entity;
    });
    return reply.status(201).send({ document });
  });

  app.patch("/api/v1/documents/:id", async (req, reply) => {
    requireWriter(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) return reply.status(400).send({ error: "bad_request", message: "invalid document id" });
    const body = (req.body ?? {}) as { status?: unknown; notes?: unknown; url?: unknown };
    const updates: [string, string][] = [];
    if (body.status === "draft" || body.status === "final" || body.status === "archived") updates.push(["status", body.status]);
    if (typeof body.notes === "string" && body.notes.trim()) updates.push(["notes", body.notes.trim()]);
    if (typeof body.url === "string" && body.url.trim()) updates.push(["url", body.url.trim()]);
    if (!updates.length) return reply.status(400).send({ error: "bad_request", message: "nothing to update" });
    const tenantId = req.ctx.tenantId;
    const updated = await withTenant(pool, tenantId, async (db) => {
      const entity = await getEntity(db, tenantId, id);
      if (!entity || entity.entityType !== "document") return null;
      for (const [key, value] of updates) {
        await setField(db, { ...uiField(tenantId, id, key, value), model: "ui/update" });
      }
      return getEntity(db, tenantId, id);
    });
    if (!updated) return reply.status(404).send({ error: "not_found", message: "document not found" });
    return { document: updated };
  });

  const TARGET_STATUSES = ["new", "contacted", "converted", "dead"];

  app.get("/api/v1/targets", async (req) => {
    const tenantId = req.ctx.tenantId;
    const q = req.query as { limit?: string; offset?: string; status?: string; q?: string };
    const limit = Math.min(200, Math.max(1, Number(q.limit ?? 50) || 50));
    const offset = Math.max(0, Number(q.offset ?? 0) || 0);
    const statusFilter = typeof q.status === "string" && TARGET_STATUSES.includes(q.status) ? q.status : undefined;
    const search = typeof q.q === "string" && q.q.trim() ? q.q.trim().toLowerCase() : undefined;
    return withTenant(pool, tenantId, async (db) => {
      const [all, fields] = await Promise.all([
        listEntities(db, tenantId, "target", { order: "desc" }),
        currentFieldsForType(db, tenantId, "target", ["company", "email", "title", "status", "firstName", "lastName"]),
      ]);
      const items = [];
      for (const target of all) {
        const f = fields.get(target.id) ?? new Map<string, unknown>();
        const status = String(f.get("status") ?? "new");
        if (statusFilter && status !== statusFilter) continue;
        const name = [f.get("firstName"), f.get("lastName")].filter((v): v is string => typeof v === "string" && v.length > 0).join(" ") || target.name || "Target";
        const company = typeof f.get("company") === "string" ? (f.get("company") as string) : null;
        const email = typeof f.get("email") === "string" ? (f.get("email") as string) : null;
        if (search && (name + " " + (company ?? "") + " " + (email ?? "")).toLowerCase().indexOf(search) === -1) continue;
        items.push({ id: target.id, name, company, email, title: typeof f.get("title") === "string" ? f.get("title") : null, status, createdAt: target.createdAt });
      }
      return { targets: items.slice(offset, offset + limit), total: items.length, limit, offset };
    });
  });

  app.post("/api/v1/targets", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as { firstName?: unknown; lastName?: unknown; company?: unknown; email?: unknown; title?: unknown };
    const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
    const firstName = str(body.firstName);
    const lastName = str(body.lastName);
    const company = str(body.company);
    const email = str(body.email).toLowerCase();
    if (!firstName && !lastName && !company) return reply.status(400).send({ error: "bad_request", message: "a name or company is required" });
    if (email && !email.includes("@")) return reply.status(400).send({ error: "bad_request", message: "email must contain @" });
    const tenantId = req.ctx.tenantId;
    const target = await withTenant(pool, tenantId, async (db) => {
      const displayName = [firstName, lastName].filter(Boolean).join(" ") || company || email;
      const entity = await createEntity(db, { tenantId, entityType: "target", name: displayName });
      const field = (k: string, v: unknown) => uiField(tenantId, entity.id, k, v);
      await setField(db, field("status", "new"));
      if (firstName) await setField(db, field("firstName", firstName));
      if (lastName) await setField(db, field("lastName", lastName));
      if (company) await setField(db, field("company", company));
      if (email) await setField(db, field("email", email));
      if (str(body.title)) await setField(db, field("title", str(body.title)));
      return entity;
    });
    return reply.status(201).send({ target });
  });

  app.post("/api/v1/targets/:id/convert", async (req, reply) => {
    requireWriter(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) return reply.status(400).send({ error: "bad_request", message: "invalid target id" });
    const tenantId = req.ctx.tenantId;
    const result = await withTenant(pool, tenantId, async (db) => {
      const target = await getEntity(db, tenantId, id);
      if (!target || target.entityType !== "target") return null;
      const current = await listCurrentFields(db, tenantId, id);
      const fmap = new Map(current.map((f) => [f.field, f.value]));
      if (fmap.get("status") === "converted") throw Object.assign(new Error("this target was already converted"), { statusCode: 400 });
      const str = (k: string) => (typeof fmap.get(k) === "string" ? (fmap.get(k) as string) : "");
      const lead = await createEntity(db, { tenantId, entityType: "lead", name: target.name ?? "Target" });
      const field = (k: string, v: unknown) => uiField(tenantId, lead.id, k, v);
      await setField(db, field("status", "new"));
      for (const key of ["firstName", "lastName", "company", "email", "title"]) {
        if (str(key)) await setField(db, field(key, str(key)));
      }
      await setField(db, { ...uiField(tenantId, id, "status", "converted"), model: "ui/update" });
      await setField(db, { ...uiField(tenantId, id, "convertedLeadId", lead.id), model: "ui/update" });
      return { leadId: lead.id };
    });
    if (!result) return reply.status(404).send({ error: "not_found", message: "target not found" });
    return result;
  });

  const WORKFLOW_OPS = ["equals", "not_equals", "within_days", "contains", "gte", "lte", "missing"];

  app.get("/api/v1/workflows", async (req) => {
    const tenantId = req.ctx.tenantId;
    const res = await withTenant(pool, tenantId, (db) =>
      db.query<{
        id: string;
        name: string;
        field: string;
        op: string;
        value: string | null;
        action_type: string;
        reason: string;
        enabled: boolean;
        entity_type: string;
        schedule: string;
      }>(
        `SELECT id, name, field, op, value, action_type, reason, enabled, entity_type, schedule
         FROM workflow_rules WHERE tenant_id = $1 ORDER BY created_at DESC`,
        [tenantId],
      ),
    );
    return {
      rules: res.rows.map((r) => ({
        id: r.id,
        name: r.name,
        field: r.field,
        op: r.op,
        value: r.value,
        actionType: r.action_type,
        reason: r.reason,
        enabled: r.enabled,
        entityType: r.entity_type,
        schedule: r.schedule,
      })),
    };
  });

  app.post("/api/v1/workflows", async (req, reply) => {
    requireAdmin(req.ctx);
    const body = (req.body ?? {}) as {
      name?: unknown;
      field?: unknown;
      op?: unknown;
      value?: unknown;
      actionType?: unknown;
      reason?: unknown;
      entityType?: unknown;
      schedule?: unknown;
    };
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const fieldName = typeof body.field === "string" ? body.field.trim() : "";
    const op = typeof body.op === "string" && WORKFLOW_OPS.includes(body.op) ? body.op : null;
    const actionType = typeof body.actionType === "string" ? body.actionType.trim() : "";
    const reason = typeof body.reason === "string" ? body.reason.trim() : "";
    const entityType = typeof body.entityType === "string" ? body.entityType.trim() : "deal";
    const schedule = typeof body.schedule === "string" && ["none", "daily", "weekly"].includes(body.schedule) ? body.schedule : "none";
    const value = typeof body.value === "string" && body.value.trim() ? body.value.trim() : null;
    if (!name || !fieldName || !op || !actionType || !reason) {
      return reply.status(400).send({ error: "bad_request", message: "name, field, op, actionType, and reason are required" });
    }
    if (op !== "missing" && !value) {
      return reply.status(400).send({ error: "bad_request", message: "value is required for " + op });
    }
    if (op === "within_days" && !(Number(value) > 0)) {
      return reply.status(400).send({ error: "bad_request", message: "within_days needs a positive number of days" });
    }
    const tenantId = req.ctx.tenantId;
    const res = await withTenant(pool, tenantId, (db) =>
      db.query<{ id: string }>(
        `INSERT INTO workflow_rules (tenant_id, name, field, op, value, action_type, reason, entity_type, schedule)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`,
        [tenantId, name, fieldName, op, value, actionType, reason, entityType, schedule],
      ).then((r) => db.query(`DELETE FROM inbox_suggestions WHERE tenant_id = $1`, [tenantId]).then(() => r)),
    );
    return reply.status(201).send({ rule: { id: res.rows[0]?.id } });
  });

  app.patch("/api/v1/workflows/:id", async (req, reply) => {
    requireAdmin(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) return reply.status(400).send({ error: "bad_request", message: "invalid rule id" });
    const body = (req.body ?? {}) as { enabled?: unknown };
    if (typeof body.enabled !== "boolean") return reply.status(400).send({ error: "bad_request", message: "enabled (boolean) is required" });
    const tenantId = req.ctx.tenantId;
    const res = await withTenant(pool, tenantId, (db) =>
      db.query(`UPDATE workflow_rules SET enabled = $1 WHERE tenant_id = $2 AND id = $3`, [body.enabled, tenantId, id])
        .then((r) => db.query(`DELETE FROM inbox_suggestions WHERE tenant_id = $1`, [tenantId]).then(() => r)),
    );
    if (res.rowCount === 0) return reply.status(404).send({ error: "not_found", message: "rule not found" });
    return { id, enabled: body.enabled };
  });

  app.delete("/api/v1/workflows/:id", async (req, reply) => {
    requireAdmin(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) return reply.status(400).send({ error: "bad_request", message: "invalid rule id" });
    const tenantId = req.ctx.tenantId;
    const res = await withTenant(pool, tenantId, (db) =>
      db.query(`DELETE FROM workflow_rules WHERE tenant_id = $1 AND id = $2`, [tenantId, id])
        .then((r) => db.query(`DELETE FROM inbox_suggestions WHERE tenant_id = $1`, [tenantId]).then(() => r)),
    );
    if (res.rowCount === 0) return reply.status(404).send({ error: "not_found", message: "rule not found" });
    return { deleted: true };
  });

  app.post("/api/v1/workflows/process-scheduled", async (req, _reply) => {
    requireAdmin(req.ctx);
    const tenantId = req.ctx.tenantId;
    const now = Date.now();
    const today = new Date(now).toISOString().slice(0, 10);
    const week = new Date(now).toISOString().slice(0, 4) + "-W" + String(
      Math.ceil((new Date(now).getDate() + new Date(now).getDay()) / 7),
    ).padStart(2, "0");
    const period = (schedule: string) => (schedule === "weekly" ? week : today);

    const res = await withTenant(pool, tenantId, async (db) => {
      const rules = await db.query<{
        id: string;
        name: string;
        field: string;
        op: string;
        value: string | null;
        action_type: string;
        reason: string;
        entity_type: string;
        schedule: string;
      }>(
        `SELECT id, field, op, value, action_type, reason, entity_type, schedule
         FROM workflow_rules WHERE tenant_id = $1 AND enabled = true AND schedule <> 'none'`,
        [tenantId],
      );

      let created = 0;
      let skipped = 0;

      for (const rule of rules.rows) {
        const entities = await listEntities(db, tenantId, rule.entity_type as any);
        const fieldsByEntity = await currentFieldsForType(db, tenantId, rule.entity_type as any);

        const rulesForEval: PackRule[] = [{
          action: rule.action_type,
          reason: rule.reason,
          weight: 0.65,
          when:
            rule.op === "equals"
              ? { field: rule.field, equals: rule.value ?? "" }
              : rule.op === "not_equals"
                ? { field: rule.field, notEquals: rule.value ?? "" }
                : rule.op === "contains"
                  ? { field: rule.field, contains: rule.value ?? "" }
                  : rule.op === "within_days"
                    ? { field: rule.field, withinDays: Number(rule.value) || 0 }
                    : rule.op === "gte"
                      ? { field: rule.field, gte: Number(rule.value) || 0 }
                      : rule.op === "lte"
                        ? { field: rule.field, lte: Number(rule.value) || 0 }
                        : { field: rule.field, missing: true },
        }];

        for (const entity of entities) {
          const fields = fieldsByEntity.get(entity.id) ?? new Map();
          const matches = evaluatePackRules(fields, rulesForEval, now);
          if (matches.length === 0) continue;
          const matched = matches[0]!;

          const idemKey = `wf:${rule.id}:${entity.id}:${period(rule.schedule)}`;
          const existing = await getActionByIdempotencyKey(db, tenantId, idemKey);
          if (existing) {
            skipped++;
            continue;
          }

          await createAction(db, {
            tenantId,
            type: rule.action_type,
            targetEntityId: entity.id,
            payload: {
              workflowRuleId: rule.id,
              workflowRuleName: rule.name,
              matchedAction: matched.type,
              matchedReason: matched.reason,
              entityType: rule.entity_type,
              schedule: rule.schedule,
            },
            idempotencyKey: idemKey,
            reversible: true,
          });
          created++;
        }
      }

      return { created, skipped, processedRules: rules.rows.length };
    });

    return res;
  });

  app.get("/api/v1/optouts", async (req) => {
    const tenantId = req.ctx.tenantId;
    const res = await withTenant(pool, tenantId, (db) =>
      db.query<{ email: string; reason: string | null; created_at: string }>(
        `SELECT email, reason, created_at::text FROM email_optouts
         WHERE tenant_id = $1 ORDER BY created_at DESC`,
        [tenantId],
      ),
    );
    return {
      optouts: res.rows.map((r) => ({ email: r.email, reason: r.reason, at: r.created_at })),
    };
  });

  app.delete("/api/v1/optouts/:email", async (req, reply) => {
    requireWriter(req.ctx);
    const { email } = req.params as { email: string };
    const tenantId = req.ctx.tenantId;
    const target = decodeURIComponent(email).toLowerCase();
    const res = await withTenant(pool, tenantId, (db) =>
      db.query(`DELETE FROM email_optouts WHERE tenant_id = $1 AND email = $2`, [tenantId, target]),
    );
    if (res.rowCount === 0) return reply.status(404).send({ error: "not_found", message: "no opt-out for that email" });
    return { deleted: true, email: target };
  });
  app.post("/api/v1/campaigns/:id/track", async (req, reply) => {
    requireWriter(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) return reply.status(400).send({ error: "bad_request", message: "invalid campaign id" });
    const body = (req.body ?? {}) as { contactEmail?: unknown; event?: unknown };
    const contactEmail = typeof body.contactEmail === "string" ? body.contactEmail.trim().toLowerCase() : "";
    const events = ["sent", "opened", "clicked", "replied", "bounced", "unsubscribed"];
    const event = typeof body.event === "string" && events.includes(body.event) ? body.event : null;
    if (!contactEmail.includes("@") || !event) {
      return reply.status(400).send({ error: "bad_request", message: "contactEmail and a valid event are required" });
    }
    const tenantId = req.ctx.tenantId;
    const found = await withTenant(pool, tenantId, async (db) => {
      const campaign = await getCampaign(db, tenantId, id);
      if (!campaign) return null;
      await db.query(
        `INSERT INTO campaign_events (tenant_id, campaign_id, contact_email, event)
         VALUES ($1, $2, $3, $4)`,
        [tenantId, id, contactEmail, event],
      );
      if (event === "unsubscribed") {
        await db.query(
          `INSERT INTO email_optouts (tenant_id, email, reason)
           VALUES ($1, $2, 'campaign unsubscribe')
           ON CONFLICT DO NOTHING`,
          [tenantId, contactEmail],
        );
      }
      return campaign;
    });
    if (!found) return reply.status(404).send({ error: "not_found", message: "campaign not found" });
    return { recorded: true, campaignId: id, contactEmail, event };
  });
  const QUOTE_STATUSES = ["draft", "in_review", "approved", "sent", "accepted", "rejected", "expired"];
  const QUOTE_TRANSITIONS: Record<string, string[]> = {
    draft: ["in_review", "expired"],
    in_review: ["approved", "rejected", "draft"],
    approved: ["sent", "expired"],
    sent: ["accepted", "rejected", "expired"],
    accepted: [],
    rejected: ["draft"],
    expired: ["draft"],
  };

  app.get("/api/v1/quotes", async (req) => {
    const tenantId = req.ctx.tenantId;
    const q = req.query as { limit?: string; offset?: string; status?: string; q?: string };
    const limit = Math.min(200, Math.max(1, Number(q.limit ?? 50) || 50));
    const offset = Math.max(0, Number(q.offset ?? 0) || 0);
    const statusFilter = typeof q.status === "string" && QUOTE_STATUSES.includes(q.status) ? q.status : undefined;
    const search = typeof q.q === "string" && q.q.trim() ? q.q.trim().toLowerCase() : undefined;
    return withTenant(pool, tenantId, async (db) => {
      const [all, fields, accounts, deals] = await Promise.all([
        listEntities(db, tenantId, "quote", { order: "desc" }),
        currentFieldsForType(db, tenantId, "quote", ["status", "accountId", "dealId", "totalUsd", "validUntil", "discountPct"]),
        listEntities(db, tenantId, "account"),
        listEntities(db, tenantId, "deal"),
      ]);
      const accountNames = new Map(accounts.map((a) => [a.id, a.name]));
      const dealNames = new Map(deals.map((d) => [d.id, d.name]));
      const items = [];
      for (const quote of all) {
        const f = fields.get(quote.id) ?? new Map<string, unknown>();
        const status = String(f.get("status") ?? "draft");
        if (statusFilter && status !== statusFilter) continue;
        const accountId = typeof f.get("accountId") === "string" ? (f.get("accountId") as string) : null;
        const dealId = typeof f.get("dealId") === "string" ? (f.get("dealId") as string) : null;
        const accountName = accountId ? (accountNames.get(accountId) ?? null) : null;
        const dealName = dealId ? (dealNames.get(dealId) ?? null) : null;
        const name = quote.name ?? "Quote";
        if (search && (name + " " + (accountName ?? "") + " " + (dealName ?? "")).toLowerCase().indexOf(search) === -1) continue;
        items.push({
          id: quote.id,
          name,
          accountId,
          accountName,
          dealId,
          dealName,
          status,
          totalUsd: typeof f.get("totalUsd") === "number" ? (f.get("totalUsd") as number) : null,
          discountPct: typeof f.get("discountPct") === "number" ? (f.get("discountPct") as number) : null,
          validUntil: typeof f.get("validUntil") === "string" ? f.get("validUntil") : null,
          createdAt: quote.createdAt,
        });
      }
      return { quotes: items.slice(offset, offset + limit), total: items.length, limit, offset };
    });
  });

  app.post("/api/v1/quotes", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as {
      accountId?: unknown;
      dealId?: unknown;
      lines?: unknown;
      discountPct?: unknown;
      validUntil?: unknown;
      contactEmail?: unknown;
    };
    const rawLines = Array.isArray(body.lines) ? body.lines : [];
    if (rawLines.length === 0 || rawLines.length > 50) {
      return reply.status(400).send({ error: "bad_request", message: "lines must contain 1 to 50 items" });
    }
    const discountPct =
      typeof body.discountPct === "number" && Number.isFinite(body.discountPct)
        ? Math.min(100, Math.max(0, body.discountPct))
        : 0;
    const accountId = typeof body.accountId === "string" && body.accountId ? body.accountId : null;
    const dealId = typeof body.dealId === "string" && body.dealId ? body.dealId : null;
    const validUntil =
      typeof body.validUntil === "string" && !Number.isNaN(new Date(body.validUntil).getTime())
        ? new Date(body.validUntil).toISOString().slice(0, 10)
        : null;
    const contactEmail =
      typeof body.contactEmail === "string" && body.contactEmail.includes("@")
        ? body.contactEmail.trim().toLowerCase()
        : null;
    const tenantId = req.ctx.tenantId;
    const quote = await withTenant(pool, tenantId, async (db) => {
      const products = await listProducts(db, tenantId);
      const byId = new Map(products.map((p) => [p.id, p]));
      const lines: { productId: string; name: string; qty: number; unitPriceUsd: number }[] = [];
      let subtotal = 0;
      for (const raw of rawLines) {
        const line = (raw ?? {}) as { productId?: unknown; qty?: unknown };
        const product = typeof line.productId === "string" ? byId.get(line.productId) : undefined;
        const qty = typeof line.qty === "number" && Number.isFinite(line.qty) ? Math.floor(line.qty) : 0;
        if (!product || qty < 1) {
          throw Object.assign(new Error("each line needs a catalog product and a quantity of at least 1"), { statusCode: 400 });
        }
        lines.push({ productId: product.id, name: product.name, qty, unitPriceUsd: product.unitPriceUsd });
        subtotal += product.unitPriceUsd * qty;
      }
      if (accountId) {
        const account = await getEntity(db, tenantId, accountId);
        if (!account || account.entityType !== "account") throw Object.assign(new Error("linked account not found"), { statusCode: 400 });
      }
      if (dealId) {
        const deal = await getEntity(db, tenantId, dealId);
        if (!deal || deal.entityType !== "deal") throw Object.assign(new Error("linked deal not found"), { statusCode: 400 });
      }
      const total = Math.round(subtotal * (1 - discountPct / 100) * 100) / 100;
      const entity = await createEntity(db, { tenantId, entityType: "quote", name: "Quote - " + new Date().toISOString().slice(0, 10) });
      const field = (k: string, v: unknown) => uiField(tenantId, entity.id, k, v);
      await setField(db, field("status", "draft"));
      await setField(db, field("lines", lines));
      await setField(db, field("subtotalUsd", subtotal));
      await setField(db, field("discountPct", discountPct));
      await setField(db, field("totalUsd", total));
      if (accountId) await setField(db, field("accountId", accountId));
      if (dealId) await setField(db, field("dealId", dealId));
      if (validUntil) await setField(db, field("validUntil", validUntil));
      if (contactEmail) await setField(db, field("contactEmail", contactEmail));
      return entity;
    });
    return reply.status(201).send({ quote });
  });

  app.get("/api/v1/quotes/:id", async (req, reply) => {
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) return reply.status(400).send({ error: "bad_request", message: "invalid quote id" });
    const tenantId = req.ctx.tenantId;
    const detail = await withTenant(pool, tenantId, async (db) => {
      const entity = await getEntity(db, tenantId, id);
      if (!entity || entity.entityType !== "quote") return null;
      const fields = await explainEntity(db, tenantId, id);
      const fmap = new Map(fields.map((f) => [f.field, f.value]));
      const accountId = typeof fmap.get("accountId") === "string" ? (fmap.get("accountId") as string) : null;
      const dealId = typeof fmap.get("dealId") === "string" ? (fmap.get("dealId") as string) : null;
      const account = accountId ? await getEntity(db, tenantId, accountId) : null;
      const deal = dealId ? await getEntity(db, tenantId, dealId) : null;
      return {
        entity,
        fields,
        account: account ? { id: account.id, name: account.name } : null,
        deal: deal ? { id: deal.id, name: deal.name } : null,
      };
    });
    if (!detail) return reply.status(404).send({ error: "not_found", message: "quote not found" });
    return detail;
  });

  app.patch("/api/v1/quotes/:id", async (req, reply) => {
    requireWriter(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) return reply.status(400).send({ error: "bad_request", message: "invalid quote id" });
    const body = (req.body ?? {}) as { status?: unknown; discountPct?: unknown; validUntil?: unknown; notes?: unknown };
    const tenantId = req.ctx.tenantId;
    const updated = await withTenant(pool, tenantId, async (db) => {
      const entity = await getEntity(db, tenantId, id);
      if (!entity || entity.entityType !== "quote") return { error: { statusCode: 404, message: "quote not found" } };
      const current = new Map((await listCurrentFields(db, tenantId, id)).map((f) => [f.field, f.value]));
      const updates: [string, unknown][] = [];
      if (typeof body.status === "string") {
        const currentStatus = String(current.get("status") ?? "draft");
        const allowed = QUOTE_TRANSITIONS[currentStatus] ?? [];
        if (!allowed.includes(body.status)) {
          return { error: { statusCode: 400, message: `cannot move a quote from ${currentStatus} to ${body.status}` } };
        }
        if (body.status === "approved" && !req.ctx.roles.some((r) => r === "approver" || r === "admin")) {
          return { error: { statusCode: 403, message: "approver or admin role required to approve a quote" } };
        }
        updates.push(["status", body.status]);
      }
      if (typeof body.discountPct === "number" && Number.isFinite(body.discountPct)) {
        const pct = Math.min(100, Math.max(0, body.discountPct));
        const subtotal = Number(current.get("subtotalUsd") ?? 0) || 0;
        updates.push(["discountPct", pct]);
        updates.push(["totalUsd", Math.round(subtotal * (1 - pct / 100) * 100) / 100]);
      }
      if (typeof body.validUntil === "string" && !Number.isNaN(new Date(body.validUntil).getTime())) {
        updates.push(["validUntil", new Date(body.validUntil).toISOString().slice(0, 10)]);
      }
      if (typeof body.notes === "string" && body.notes.trim()) updates.push(["notes", body.notes.trim()]);
      if (!updates.length) return { error: { statusCode: 400, message: "nothing to update" } };
      for (const [key, value] of updates) {
        await setField(db, { ...uiField(tenantId, id, key, value), model: "ui/update" });
      }
      return { quote: await getEntity(db, tenantId, id) };
    });
    if ("error" in updated && updated.error) {
      return reply.status(updated.error.statusCode).send({ error: updated.error.statusCode === 403 ? "forbidden" : "bad_request", message: updated.error.message });
    }
    if (body.status === "accepted") {
      try {
        await emitIntegrationEvent(
          tenantId,
          "quote.accepted",
          { quoteId: id },
          `quote.accepted:${id}`,
        );
      } catch (err) {
        req.log.error(err);
      }
    }
    return updated;
  });

  app.post("/api/v1/quotes/:id/submit", async (req, reply) => {
    requireWriter(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) return reply.status(400).send({ error: "bad_request", message: "invalid quote id" });
    const tenantId = req.ctx.tenantId;
    const result = await withTenant(pool, tenantId, async (db) => {
      const entity = await getEntity(db, tenantId, id);
      if (!entity || entity.entityType !== "quote") return { error: { statusCode: 404, message: "quote not found" } };
      const current = new Map((await listCurrentFields(db, tenantId, id)).map((f) => [f.field, f.value]));
      const status = String(current.get("status") ?? "draft");
      if (status !== "draft") return { error: { statusCode: 400, message: "only draft quotes can be submitted" } };
      const totalUsd = Number(current.get("totalUsd") ?? 0) || 0;
      const discountPct = Number(current.get("discountPct") ?? 0) || 0;
      const dealId = typeof current.get("dealId") === "string" ? (current.get("dealId") as string) : null;
      const action = await createAction(db, {
        tenantId,
        type: "generate_quote",
        targetEntityId: dealId,
        payload: { quoteId: id, dealId, totalUsd, discountPct },
      });
      await setField(db, { ...uiField(tenantId, id, "status", "in_review"), model: "ui/update" });
      await setField(db, { ...uiField(tenantId, id, "approvalActionId", action.id), model: "ui/update" });
      return { actionId: action.id, status: "in_review" };
    });
    if ("error" in result && result.error) return reply.status(result.error.statusCode).send({ error: "bad_request", message: result.error.message });
    return result;
  });

  app.get("/api/v1/activities", async (req) => {
    const tenantId = req.ctx.tenantId;
    const q = req.query as { limit?: string; offset?: string };
    const limit = Math.min(200, Math.max(1, Number(q.limit ?? 50) || 50));
    const offset = Math.max(0, Number(q.offset ?? 0) || 0);
    const result = await withTenant(pool, tenantId, async (db) => {
      const items = await listEntities(db, tenantId, "activity", {
        limit,
        offset,
        order: "desc",
      });
      const total = await countEntities(db, tenantId, "activity");
      const out = [];
      for (const item of items) {
        const current = await listCurrentFields(db, tenantId, item.id);
        const fields: Record<string, unknown> = {};
        for (const f of current) fields[f.field] = f.value;
        out.push({
          id: item.id,
          title:
            (typeof fields.subject === "string" && fields.subject) ||
            (typeof fields.summary === "string" && fields.summary) ||
            item.name ||
            "Activity",
          at:
            (typeof fields.receivedAt === "string" && fields.receivedAt) ||
            (typeof fields.startAt === "string" && fields.startAt) ||
            item.createdAt,
          createdAt: item.createdAt,
        });
      }
      return { activities: out, total, limit, offset };
    });
    return result;
  });

  app.post("/api/v1/activities", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as { note?: unknown; accountId?: unknown };
    const note = typeof body.note === "string" ? body.note.trim() : "";
    if (!note) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "note is required" });
    }
    const tenantId = req.ctx.tenantId;
    const accountId =
      typeof body.accountId === "string" && body.accountId
        ? body.accountId
        : null;
    const activity = await withTenant(pool, tenantId, async (db) => {
      if (accountId) {
        const account = await getEntity(db, tenantId, accountId);
        if (!account || account.entityType !== "account") {
          throw Object.assign(new Error("linked account not found"), {
            statusCode: 400,
          });
        }
      }
      const entity = await createEntity(db, {
        tenantId,
        entityType: "activity",
        name: note.slice(0, 80),
      });
      await setField(db, uiField(tenantId, entity.id, "subject", note));
      await setField(
        db,
        uiField(tenantId, entity.id, "receivedAt", new Date().toISOString()),
      );
      if (accountId) {
        await setField(db, uiField(tenantId, entity.id, "accountId", accountId));
      }
      if (req.ctx.userId) {
        await setField(db, {
          ...uiField(tenantId, entity.id, "createdByUserId", req.ctx.userId),
          model: "ui/create",
        });
      }
      return entity;
    });
    try {
      await awardActivityGamification(tenantId, req.ctx.userId, activity.id);
    } catch (err) {
      req.log.error(err);
    }
    return reply.status(201).send({ activity });
  });

  app.post("/api/v1/accounts", async (req, reply) => {
    const body = (req.body ?? {}) as { name?: unknown };
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "name is required" });
    }
    const tenantId = req.ctx.tenantId;
    const account = await withTenant(pool, tenantId, async (db) => {
      const entity = await createEntity(db, {
        tenantId,
        entityType: "account",
        name,
      });
      await setField(db, uiField(tenantId, entity.id, "name", name));
      await autoAssignTerritory(db, tenantId, entity.id);
      return entity;
    });
    return reply.status(201).send({ account });
  });

  app.post("/api/v1/onboarding/sample-data", async (req) => {
    requireAdmin(req.ctx);
    const tenantId = req.ctx.tenantId;
    return withTenant(pool, tenantId, async (db) => {
      const existing = await listEntities(db, tenantId, "account");
      const byName = new Map(
        existing.map((a) => [(a.name ?? "").trim().toLowerCase(), a.id]),
      );
      const usersRes = await db.query<{ id: string }>(
        `SELECT id FROM users WHERE tenant_id = $1 ORDER BY email LIMIT 1`,
        [tenantId],
      );
      const ownerId = usersRes.rows[0]?.id ?? null;
      const field = (entityId: string, name: string, value: unknown) => ({
        tenantId,
        entityId,
        field: name,
        value,
        sourceId: "sample:onboarding",
        confidence: 1,
        model: "sample/seed",
        promptVersion: "v1",
      });
      const accountSpecs = [
        { name: "Meridian Freight Sdn Bhd", segment: "mid_market", region: "Central" },
        { name: "Kluang Precision Manufacturing", segment: "enterprise", region: "South" },
        { name: "Penang Cloud Labs", segment: "smb", region: "North" },
      ];
      const contactSpecs = [
        { account: "Meridian Freight Sdn Bhd", name: "Aisyah Rahman", email: "aisyah@meridianfreight.example", title: "Procurement" },
        { account: "Kluang Precision Manufacturing", name: "Tan Wei Ming", email: "weiming@kluangprecision.example", title: "CTO" },
        { account: "Penang Cloud Labs", name: "Priya Nair", email: "priya@penangcloud.example", title: "Owner" },
      ];
      const dealSpecs = [
        { account: "Meridian Freight Sdn Bhd", name: "Meridian Freight - Fleet Telemetry", stage: "discovery", amount: 48000, daysSinceReply: 2, renewalDays: 12, churnRisk: "high", mrr: 1500, planTier: "growth" },
        { account: "Meridian Freight Sdn Bhd", name: "Meridian Freight - Warehouse Sensors", stage: "proposal", amount: 96000, daysSinceReply: 12, renewalDays: 34, churnRisk: "medium", mrr: 3200, planTier: "growth" },
        { account: "Kluang Precision Manufacturing", name: "Kluang Precision - Line Automation", stage: "negotiation", amount: 145000, daysSinceReply: 1, renewalDays: 21, churnRisk: "low", mrr: 4800, planTier: "scale" },
        { account: "Kluang Precision Manufacturing", name: "Kluang Precision - Spare Parts Portal", stage: "evaluation", amount: 32000, daysSinceReply: 35, renewalDays: 58, churnRisk: "high", mrr: 900, planTier: "starter" },
        { account: "Penang Cloud Labs", name: "Penang Cloud - Team Plan Upgrade", stage: "proposal", amount: 18000, daysSinceReply: 9, renewalDays: 45, churnRisk: "low", mrr: 650, planTier: "starter" },
      ];
      let accountsCreated = 0;
      let peopleCreated = 0;
      let dealsCreated = 0;
      let skipped = 0;
      for (const spec of accountSpecs) {
        const existingId = byName.get(spec.name.toLowerCase());
        if (existingId) {
          skipped += 1;
          continue;
        }
        const entity = await createEntity(db, { tenantId, entityType: "account", name: spec.name });
        await setField(db, field(entity.id, "name", spec.name));
        await setField(db, field(entity.id, "segment", spec.segment));
        await setField(db, field(entity.id, "region", spec.region));
        if (ownerId) await setField(db, field(entity.id, "ownerId", ownerId));
        byName.set(spec.name.toLowerCase(), entity.id);
        accountsCreated += 1;
      }
      for (const spec of contactSpecs) {
        const accountId = byName.get(spec.account.toLowerCase());
        if (!accountId) continue;
        const existingEmail = await findEntityIdByFieldValue(
          db,
          tenantId,
          "person",
          "email",
          spec.email,
        );
        if (existingEmail) {
          skipped += 1;
          continue;
        }
        const entity = await createEntity(db, { tenantId, entityType: "person", name: spec.name });
        await setField(db, field(entity.id, "name", spec.name));
        await setField(db, field(entity.id, "email", spec.email));
        await setField(db, field(entity.id, "title", spec.title));
        await setField(db, field(entity.id, "accountId", accountId));
        peopleCreated += 1;
      }
      const existingDeals = new Set(
        (await listEntities(db, tenantId, "deal")).map((d) => (d.name ?? "").toLowerCase()),
      );
      for (const spec of dealSpecs) {
        if (existingDeals.has(spec.name.toLowerCase())) {
          skipped += 1;
          continue;
        }
        const accountId = byName.get(spec.account.toLowerCase());
        if (!accountId) continue;
        const entity = await createEntity(db, { tenantId, entityType: "deal", name: spec.name });
        await setField(db, field(entity.id, "name", spec.name));
        await setField(db, field(entity.id, "stage", spec.stage));
        await setField(db, field(entity.id, "amountUsd", spec.amount));
        await setField(db, field(entity.id, "accountId", accountId));
        await setField(db, field(entity.id, "daysSinceReply", spec.daysSinceReply));
        await setField(db, field(entity.id, "renewalDate", new Date(Date.now() + spec.renewalDays * 86_400_000).toISOString().slice(0, 10)));
        await setField(db, field(entity.id, "churnRisk", spec.churnRisk));
        await setField(db, field(entity.id, "mrrUsd", spec.mrr));
        await setField(db, field(entity.id, "planTier", spec.planTier));
        dealsCreated += 1;
      }
      return { accountsCreated, peopleCreated, dealsCreated, skipped };
    });
  });

  const MIGRATION_SPEC: Record<
    string,
    { required: string[]; optional: string[]; aliases: Record<string, string[]> }
  > = {
    account: {
      required: ["name"],
      optional: ["segment", "region", "owner", "domain", "industry", "revenue"],
      aliases: {
        name: ["name", "account name", "company", "account", "company name", "organization", "organization name"],
        segment: ["segment", "tier", "account type", "customer segment"],
        region: ["region", "territory", "state", "billing state/province", "billing state"],
        owner: ["owner", "owner email", "account owner", "account owner email", "owner name", "account owner name"],
        domain: ["domain", "website", "company domain name", "account site", "web site"],
        industry: ["industry"],
        revenue: ["annual revenue", "revenue", "arr"],
      },
    },
    person: {
      required: ["name"],
      optional: ["firstName", "lastName", "email", "title", "account"],
      aliases: {
        name: ["name", "full name", "contact", "contact name", "person - name"],
        firstName: ["first name", "given name"],
        lastName: ["last name", "surname", "family name"],
        email: ["email", "email address", "work email", "person - email"],
        title: ["title", "role", "job title", "job title "],
        account: ["account", "company", "account name", "company name", "organization - name", "parent customer"],
      },
    },
    deal: {
      required: ["name"],
      optional: ["amount", "stage", "account", "closeDate"],
      aliases: {
        name: ["name", "deal name", "opportunity", "opportunity name", "deal - title", "topic", "deal title"],
        amount: ["amount", "amount usd", "value", "deal value", "arr", "deal - value", "estimated revenue", "expected revenue", "opportunity amount"],
        stage: ["stage", "deal stage", "status", "deal - stage", "sales stage", "opportunity stage", "pipeline stage"],
        account: ["account", "company", "account name", "organization", "organization - name", "associated company", "customer"],
        closeDate: ["close date", "closing date", "expected close date", "deal - expected close date", "estimated close date"],
      },
    },
  };

  const normalizeMigratedStage = (raw: string): string => {
    const s = raw.toLowerCase().trim();
    if (!s) return "discovery";
    if (/closed|won|lost|signed|churn/.test(s)) return "closed";
    if (/negotiat|contract|legal review/.test(s)) return "negotiation";
    if (/propos|quote|price|pricing|presentation|demo|decision maker|value/.test(s)) return "proposal";
    if (/qualif|needs analysis|evaluation|develop|appointment|schedul|lead in|analysis/.test(s)) return "evaluation";
    return "discovery";
  };

  app.post("/api/v1/migration/csv", async (req, reply) => {
    requireAdmin(req.ctx);
    const body = (req.body ?? {}) as {
      entityType?: unknown;
      csv?: unknown;
      mapping?: unknown;
      dryRun?: unknown;
    };
    const entityType =
      body.entityType === "account" ||
      body.entityType === "person" ||
      body.entityType === "deal"
        ? body.entityType
        : null;
    if (!entityType) {
      return reply.status(400).send({
        error: "bad_request",
        message: "entityType must be account, person, or deal",
      });
    }
    const csv = typeof body.csv === "string" ? body.csv : "";
    if (!csv.trim()) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "csv is required" });
    }
    const dryRun = body.dryRun === true;
    const mappingOverride =
      body.mapping && typeof body.mapping === "object"
        ? (body.mapping as Record<string, string>)
        : {};
    const rows = parseCsv(csv);
    if (rows.length < 2) {
      return reply.status(400).send({
        error: "bad_request",
        message: "csv needs a header row and at least one data row",
      });
    }
    if (rows.length > 5001) {
      return reply.status(400).send({
        error: "bad_request",
        message: "csv is limited to 5000 data rows",
      });
    }
    const header = (rows[0] ?? []).map((c) => c.trim().toLowerCase());
    const spec = MIGRATION_SPEC[entityType];
    if (!spec) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "unsupported entity type" });
    }
    const mapping: Record<string, number> = {};
    for (const field of [...spec.required, ...spec.optional]) {
      const override = mappingOverride[field];
      if (override !== undefined) {
        const idx = header.indexOf(String(override).toLowerCase());
        if (idx !== -1) mapping[field] = idx;
        continue;
      }
      for (const alias of spec.aliases[field] ?? [field]) {
        const idx = header.indexOf(alias);
        if (idx !== -1) {
          mapping[field] = idx;
          break;
        }
      }
    }
    const composedName =
      entityType === "person" &&
      mapping.name === undefined &&
      (mapping.firstName !== undefined || mapping.lastName !== undefined);
    if (mapping.name === undefined && !composedName) {
      return reply.status(400).send({
        error: "bad_request",
        message: "could not find a name column; pass mapping.name",
      });
    }
    const dataRows = rows.slice(1);
    const tenantId = req.ctx.tenantId;
    const result = await withTenant(pool, tenantId, async (db) => {
      const [accounts, accountFields, people, personFields, deals, dealFields, usersRes] =
        await Promise.all([
          listEntities(db, tenantId, "account"),
          currentFieldsForType(db, tenantId, "account", ["ownerId"]),
          listEntities(db, tenantId, "person"),
          currentFieldsForType(db, tenantId, "person", ["email", "accountId"]),
          listEntities(db, tenantId, "deal"),
          currentFieldsForType(db, tenantId, "deal", ["accountId"]),
          db.query<{ id: string; email: string }>(
            `SELECT id, email FROM users WHERE tenant_id = $1 ORDER BY email`,
            [tenantId],
          ),
        ]);
      void people;
      void accountFields;
      const accountByName = new Map(
        accounts.map((a) => [(a.name ?? "").trim().toLowerCase(), a.id]),
      );
      const personByEmail = new Map<string, string>();
      for (const [personId, f] of personFields) {
        const email = f.get("email");
        if (typeof email === "string") personByEmail.set(email.toLowerCase(), personId);
      }
      const dealByKey = new Map<string, string>();
      for (const d of deals) {
        const accountId = dealFields.get(d.id)?.get("accountId");
        dealByKey.set(
          (d.name ?? "").trim().toLowerCase() + "|" + String(accountId ?? ""),
          d.id,
        );
      }
      const userByEmail = new Map(
        usersRes.rows.map((u) => [u.email.toLowerCase(), u.id]),
      );
      const defaultOwner = usersRes.rows[0]?.id ?? null;
      const batchId = randomBytes(8).toString("hex");
      const field = (entityId: string, name: string, value: unknown) => ({
        tenantId,
        entityId,
        field: name,
        value,
        sourceId: `import:${batchId}`,
        confidence: 1,
        model: "import/csv",
        promptVersion: "v1",
      });
      const created: string[] = [];
      const skipped: { line: number; reason: string }[] = [];
      const failed: { line: number; error: string }[] = [];
      const warnings: { line: number; warning: string }[] = [];
      const sample: Record<string, unknown>[] = [];
      for (let r = 0; r < dataRows.length; r++) {
        const row = dataRows[r] ?? [];
        const line = r + 2;
        const get = (name: string) =>
          mapping[name] === undefined
            ? ""
            : (row[mapping[name] as number] ?? "").trim();
        const name = composedName
          ? [get("firstName"), get("lastName")].filter(Boolean).join(" ")
          : get("name");
        if (!name) {
          failed.push({ line, error: "name is required" });
          continue;
        }
        if (entityType === "account") {
          const key = name.toLowerCase();
          if (accountByName.has(key)) {
            skipped.push({ line, reason: "account already exists" });
            continue;
          }
          if (!dryRun) {
            const entity = await createEntity(db, {
              tenantId,
              entityType: "account",
              name,
            });
            await setField(db, field(entity.id, "name", name));
            const segment = get("segment");
            if (segment) {
              await setField(
                db,
                field(entity.id, "segment", segment.toLowerCase().replace(/\s+/g, "_")),
              );
            }
            const region = get("region");
            if (region) await setField(db, field(entity.id, "region", region));
            const domain = get("domain");
            if (domain) await setField(db, field(entity.id, "domain", domain));
            const industry = get("industry");
            if (industry) await setField(db, field(entity.id, "industry", industry));
            const revenueRaw = get("revenue").replace(/[$,]/g, "");
            if (revenueRaw) {
              const revenue = Number(revenueRaw);
              if (Number.isFinite(revenue)) {
                await setField(db, field(entity.id, "annualRevenueUsd", revenue));
              }
            }
            const ownerText = get("owner");
            if (ownerText) {
              const ownerId =
                userByEmail.get(ownerText.toLowerCase()) ?? defaultOwner;
              if (ownerId) await setField(db, field(entity.id, "ownerId", ownerId));
              else warnings.push({ line, warning: `owner not found: ${ownerText}` });
            }
            accountByName.set(key, entity.id);
          }
          created.push(name);
        } else if (entityType === "person") {
          const email = get("email").toLowerCase();
          if (email && personByEmail.has(email)) {
            skipped.push({ line, reason: "contact already exists (email)" });
            continue;
          }
          if (!dryRun) {
            const entity = await createEntity(db, {
              tenantId,
              entityType: "person",
              name,
            });
            await setField(db, field(entity.id, "name", name));
            if (email) await setField(db, field(entity.id, "email", email));
            const title = get("title");
            if (title) await setField(db, field(entity.id, "title", title));
            const accountText = get("account");
            if (accountText) {
              const accountId = accountByName.get(accountText.toLowerCase());
              if (accountId) await setField(db, field(entity.id, "accountId", accountId));
              else warnings.push({ line, warning: `account not found: ${accountText}` });
            }
            if (email) personByEmail.set(email, entity.id);
          }
          created.push(name);
        } else {
          const accountText = get("account");
          const accountId = accountText
            ? (accountByName.get(accountText.toLowerCase()) ?? null)
            : null;
          const key = name.toLowerCase() + "|" + String(accountId ?? "");
          if (dealByKey.has(key)) {
            skipped.push({ line, reason: "deal already exists" });
            continue;
          }
          const amountRaw = get("amount").replace(/[$,]/g, "");
          const amount = amountRaw ? Number(amountRaw) : null;
          if (amount !== null && (!Number.isFinite(amount) || amount < 0)) {
            failed.push({ line, error: "amount must be a non-negative number" });
            continue;
          }
          const stage = normalizeMigratedStage(get("stage"));
          if (!dryRun) {
            const entity = await createEntity(db, {
              tenantId,
              entityType: "deal",
              name,
            });
            await setField(db, field(entity.id, "name", name));
            await setField(db, field(entity.id, "stage", stage));
            if (amount !== null) await setField(db, field(entity.id, "amountUsd", amount));
            const closeRaw = get("closeDate");
            if (closeRaw) {
              const parsedClose = new Date(closeRaw);
              if (Number.isNaN(parsedClose.getTime())) {
                warnings.push({ line, warning: `could not parse close date: ${closeRaw}` });
              } else {
                await setField(db, field(entity.id, "expectedCloseDate", parsedClose.toISOString()));
              }
            }
            if (accountId) await setField(db, field(entity.id, "accountId", accountId));
            else if (accountText) warnings.push({ line, warning: `account not found: ${accountText}` });
            dealByKey.set(key, entity.id);
          }
          created.push(name);
        }
        if (sample.length < 5) sample.push({ line, name });
      }
      return {
        batchId,
        entityType,
        dryRun,
        mapping: Object.fromEntries(
          Object.entries(mapping).map(([k, v]) => [k, header[v] ?? ""]),
        ),
        created: created.length,
        skipped,
        failed,
        warnings,
        sample,
        provenanceSource: `import:${batchId}`,
      };
    });
    return result;
  });

  const ACCOUNT_EDITABLE_FIELDS = [
    "domain",
    "segment",
    "region",
    "ownerId",
    "annualRevenueUsd",
    "headcount",
    "billingTier",
  ];

  app.patch("/api/v1/accounts/:id", async (req, reply) => {
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "invalid account id" });
    }
    const body = (req.body ?? {}) as { name?: unknown; fields?: unknown };
    const name = typeof body.name === "string" ? body.name.trim() : undefined;
    if (name !== undefined && !name) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "name cannot be empty" });
    }
    const rawFields =
      body.fields && typeof body.fields === "object" && !Array.isArray(body.fields)
        ? (body.fields as Record<string, unknown>)
        : {};
    const updates: [string, string | number][] = [];
    for (const [key, value] of Object.entries(rawFields)) {
      if (!ACCOUNT_EDITABLE_FIELDS.includes(key)) {
        return reply.status(400).send({
          error: "bad_request",
          message: `field ${key} is not editable`,
        });
      }
      if (typeof value !== "string" && typeof value !== "number") {
        return reply.status(400).send({
          error: "bad_request",
          message: `field ${key} must be a string or number`,
        });
      }
      if (typeof value === "string" && !value.trim()) continue;
      if (key === "ownerId" && !TenantId.safeParse(value).success) {
        return reply
          .status(400)
          .send({ error: "bad_request", message: "invalid owner id" });
      }
      updates.push([key, typeof value === "string" ? value.trim() : value]);
    }
    if (name === undefined && updates.length === 0) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "nothing to update" });
    }
    const tenantId = req.ctx.tenantId;
    const account = await withTenant(pool, tenantId, async (db) => {
      const entity = await getEntity(db, tenantId, id);
      if (!entity || entity.entityType !== "account") return null;
      if (name) {
        await db.query(
          `UPDATE entities SET name = $1, updated_at = now() WHERE tenant_id = $2 AND id = $3`,
          [name, tenantId, id],
        );
        await setField(db, {
          ...uiField(tenantId, id, "name", name),
          model: "ui/update",
        });
      }
      for (const [field, value] of updates) {
        await setField(db, {
          ...uiField(tenantId, id, field, value),
          model: "ui/update",
        });
      }
      await autoAssignTerritory(db, tenantId, id);
      return getEntity(db, tenantId, id);
    });
    if (!account) {
      return reply
        .status(404)
        .send({ error: "not_found", message: "account not found" });
    }
    return { account };
  });

  app.get("/api/v1/users", async (req) => {
    const tenantId = req.ctx.tenantId;
    const res = await withTenant(pool, tenantId, (db) =>
      db.query<{ id: string; email: string; roles: string[] }>(
        `SELECT id, email, roles FROM users WHERE tenant_id = $1 ORDER BY email`,
        [tenantId],
      ),
    );
    return { users: res.rows };
  });

  app.post("/api/v1/people", async (req, reply) => {
    const body = (req.body ?? {}) as {
      name?: unknown;
      email?: unknown;
      accountId?: unknown;
    };
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const accountId =
      typeof body.accountId === "string" && body.accountId.length > 0
        ? body.accountId
        : null;
    if (!name) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "name is required" });
    }
    if (email && !email.includes("@")) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "email must contain @" });
    }
    const tenantId = req.ctx.tenantId;
    const person = await withTenant(pool, tenantId, async (db) => {
      if (accountId) {
        const account = await getEntity(db, tenantId, accountId);
        if (!account || account.entityType !== "account") {
          throw Object.assign(new Error("linked account not found"), {
            statusCode: 400,
          });
        }
      }
      const entity = await createEntity(db, {
        tenantId,
        entityType: "person",
        name,
      });
      await setField(db, uiField(tenantId, entity.id, "name", name));
      if (email) {
        await setField(db, uiField(tenantId, entity.id, "email", email));
      }
      if (accountId) {
        await setField(db, uiField(tenantId, entity.id, "accountId", accountId));
      }
      return entity;
    });
    return reply.status(201).send({ person });
  });

  app.post("/api/v1/people/import", async (req, reply) => {
    const body = (req.body ?? {}) as { csv?: unknown; dryRun?: unknown };
    const csv = typeof body.csv === "string" ? body.csv : "";
    const dryRun = body.dryRun === true;
    if (!csv.trim()) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "csv is required" });
    }
    const rows = parseCsv(csv);
    const HEADER_KEYS = [
      "name",
      "full name",
      "contact",
      "email",
      "email address",
      "title",
      "role",
      "job title",
      "account",
      "account name",
      "company",
    ];
    let header: string[] | null = null;
    const first = (rows[0] ?? []).map((c) => c.trim().toLowerCase());
    if (first.some((c) => HEADER_KEYS.includes(c))) {
      header = first;
      rows.shift();
    }
    if (rows.length === 0) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "csv has no data rows" });
    }
    if (rows.length > 1000) {
      return reply.status(400).send({
        error: "bad_request",
        message: "csv is limited to 1000 data rows",
      });
    }
    const colIndex = (keys: string[]) => {
      if (!header) return -1;
      for (const k of keys) {
        const i = header.indexOf(k);
        if (i !== -1) return i;
      }
      return -1;
    };
    const nameIdx = header ? colIndex(["name", "full name", "contact"]) : 0;
    const emailIdx = header ? colIndex(["email", "email address"]) : 1;
    const titleIdx = header ? colIndex(["title", "role", "job title"]) : 2;
    const accountIdx = header ? colIndex(["account", "account name", "company"]) : 3;
    if (nameIdx === -1) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "csv needs a name column" });
    }
    const tenantId = req.ctx.tenantId;
    const result = await withTenant(pool, tenantId, async (db) => {
      const accounts = await listEntities(db, tenantId, "account");
      const accountByName = new Map(
        accounts.map((a) => [(a.name ?? "").trim().toLowerCase(), a.id]),
      );
      const created: string[] = [];
      let skipped = 0;
      const failed: { line: number; error: string }[] = [];
      const warnings: { line: number; warning: string }[] = [];
      for (let r = 0; r < rows.length; r++) {
        const row = rows[r] ?? [];
        const line = r + (header ? 2 : 1);
        const name = (row[nameIdx] ?? "").trim();
        const email =
          emailIdx === -1 ? "" : (row[emailIdx] ?? "").trim().toLowerCase();
        const title = titleIdx === -1 ? "" : (row[titleIdx] ?? "").trim();
        const accountText =
          accountIdx === -1 ? "" : (row[accountIdx] ?? "").trim();
        if (!name) {
          failed.push({ line, error: "name is required" });
          continue;
        }
        if (email && !email.includes("@")) {
          failed.push({ line, error: "email must contain @" });
          continue;
        }
        let accountId: string | null = null;
        if (accountText) {
          if (TenantId.safeParse(accountText).success) {
            accountId = accounts.some((a) => a.id === accountText)
              ? accountText
              : null;
          } else {
            accountId = accountByName.get(accountText.toLowerCase()) ?? null;
          }
          if (!accountId) {
            warnings.push({ line, warning: `account not found: ${accountText}` });
          }
        }
        if (email) {
          const existing = await findEntityIdByFieldValue(
            db,
            tenantId,
            "person",
            "email",
            email,
          );
          if (existing) {
            skipped += 1;
            continue;
          }
        }
        if (dryRun) {
          created.push(name);
          continue;
        }
        const entity = await createEntity(db, {
          tenantId,
          entityType: "person",
          name,
        });
        await setField(db, uiField(tenantId, entity.id, "name", name));
        if (email) {
          await setField(db, uiField(tenantId, entity.id, "email", email));
        }
        if (title) {
          await setField(db, uiField(tenantId, entity.id, "title", title));
        }
        if (accountId) {
          await setField(
            db,
            uiField(tenantId, entity.id, "accountId", accountId),
          );
        }
        created.push(name);
      }
      return { created: created.length, skipped, failed, warnings, dryRun };
    });
    return result;
  });

  app.post("/api/v1/deals", async (req, reply) => {
    const body = (req.body ?? {}) as {
      name?: unknown;
      accountId?: unknown;
      amountUsd?: unknown;
      stage?: unknown;
      contactEmail?: unknown;
    };
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const accountId =
      typeof body.accountId === "string" && body.accountId.length > 0
        ? body.accountId
        : null;
    const amountUsd =
      typeof body.amountUsd === "number" && body.amountUsd >= 0
        ? body.amountUsd
        : null;
    const stage =
      typeof body.stage === "string" && PIPELINE_STAGES.includes(body.stage)
        ? body.stage
        : "discovery";
    const contactEmail =
      typeof body.contactEmail === "string" && body.contactEmail.includes("@")
        ? body.contactEmail.trim().toLowerCase()
        : null;
    if (!name) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "name is required" });
    }
    const tenantId = req.ctx.tenantId;
    const deal = await withTenant(pool, tenantId, async (db) => {
      if (accountId) {
        const account = await getEntity(db, tenantId, accountId);
        if (!account || account.entityType !== "account") {
          throw Object.assign(new Error("linked account not found"), {
            statusCode: 400,
          });
        }
      }
      const entity = await createEntity(db, {
        tenantId,
        entityType: "deal",
        name,
      });
      await setField(db, uiField(tenantId, entity.id, "name", name));
      await setField(db, uiField(tenantId, entity.id, "stage", stage));
      if (amountUsd !== null) {
        await setField(db, uiField(tenantId, entity.id, "amountUsd", amountUsd));
      }
      if (accountId) {
        await setField(db, uiField(tenantId, entity.id, "accountId", accountId));
      }
      if (contactEmail) {
        await setField(db, uiField(tenantId, entity.id, "contactEmail", contactEmail));
      }
      return entity;
    });
    return reply.status(201).send({ deal });
  });

  app.get("/api/v1/notifications", async (req) => {
    const tenantId = req.ctx.tenantId;
    return withTenant(pool, tenantId, async (db) => {
      const out: { kind: string; text: string; link: string }[] = [];
      const proposedActions = await listActions(db, tenantId, {
        status: "proposed",
        limit: 8,
      });
      const proposedTotal = await countActions(db, tenantId, "proposed");
      for (const a of proposedActions) {
        out.push({
          kind: "approval",
          text: `${a.type} awaiting approval`,
          link: "#approvals",
        });
      }
      await ensureInboxFresh(db, tenantId);
      const deals = await listEntities(db, tenantId, "deal");
      const names = new Map(deals.map((d) => [d.id, d.name]));
      const suggestions = await listSuggestions(db, tenantId, {
        limit: 8,
        offset: 0,
      });
      for (const s of suggestions.items) {
        out.push({
          kind: "inbox",
          text: `${names.get(s.dealId) ?? s.dealId}: ${s.reason}`,
          link: `#inbox/${s.dealId}`,
        });
      }
      let digestCount = 0;
      const userId = req.ctx.userId;
      if (userId) {
        const dueRes = await db.query<{ id: string; frequency: string }>(
          `SELECT id, frequency FROM digest_schedules
           WHERE tenant_id = $1 AND user_id = $2
             AND (last_sent_at IS NULL OR last_sent_at < now() - CASE frequency
               WHEN 'daily' THEN interval '1 day' ELSE interval '7 days' END)`,
          [tenantId, userId],
        );
        const due = dueRes.rows[0];
        if (due) {
          const ov = await computeReportsOverview(db, tenantId, {
            period: "quarter",
          });
          out.push({
            kind: "digest",
            text:
              (due.frequency === "daily" ? "Daily" : "Weekly") +
              " digest: $" +
              Math.round(ov.kpis.wonValueUsd).toLocaleString("en-US") +
              " won · $" +
              Math.round(ov.kpis.openValueUsd).toLocaleString("en-US") +
              " open pipeline · " +
              ov.exec.awaitingDeals +
              " awaiting approval",
            link: "#reports",
          });
          digestCount = 1;
          await db.query(
            `UPDATE digest_schedules SET last_sent_at = now()
             WHERE id = $1 AND tenant_id = $2`,
            [due.id, tenantId],
          );
        }
      }
      if (!loginLockoutEnabled) {
        out.push({
          kind: "system",
          text: "Brute-force lockout is off — sign-in attempts are unlimited.",
          link: "#settings",
        });
      }
      return {
        items: out,
        count:
          proposedTotal +
          suggestions.total +
          digestCount +
          (loginLockoutEnabled ? 0 : 1),
      };
    });
  });

  app.get("/api/v1/reports", async (req) => {
    const tenantId = req.ctx.tenantId;
    return withTenant(pool, tenantId, async (db) => {
      const deals = await listEntities(db, tenantId, "deal");
      const byStage = new Map(
        PIPELINE_STAGES.map((s) => [s, { stage: s, deals: 0, valueUsd: 0 }]),
      );
      let openValue = 0;
      let wonValue = 0;
      const fieldsByDeal = await currentFieldsForType(db, tenantId, "deal");
      for (const deal of deals) {
        const fields = fieldsByDeal.get(deal.id) ?? new Map<string, unknown>();
        const stageValue = fields.get("stage");
        const stage = typeof stageValue === "string" ? stageValue : "discovery";
        const amtValue = fields.get("amountUsd");
        const amt = typeof amtValue === "number" ? amtValue : 0;
        const bucket = byStage.get(stage) ?? { stage, deals: 0, valueUsd: 0 };
        bucket.deals++;
        bucket.valueUsd += amt;
        byStage.set(stage, bucket);
        if (stage === "closed") wonValue += amt;
        else openValue += amt;
      }
      const statusRes = await db.query<{ status: string; n: string }>(
        "SELECT status, count(*)::text AS n FROM actions WHERE tenant_id = $1 GROUP BY status",
        [tenantId],
      );
      const byStatus: Record<string, number> = {};
      for (const r of statusRes.rows) byStatus[r.status] = Number(r.n);
      const usageRes = await db.query<{ calls: string; cost: string }>(
        `SELECT count(*)::text AS calls, COALESCE(sum(cost_usd), 0)::text AS cost
         FROM model_calls
         WHERE tenant_id = $1 AND created_at > now() - interval '7 days'`,
        [tenantId],
      );
      const row = usageRes.rows[0];
      const dailyRes = await db.query<{
        day: string;
        calls: number;
        cost: string;
      }>(
        `SELECT to_char(day, 'YYYY-MM-DD') AS day,
                count(mc.id)::int AS calls,
                COALESCE(sum(mc.cost_usd), 0)::text AS cost
         FROM generate_series(
                date_trunc('day', now()) - interval '6 days',
                date_trunc('day', now()),
                interval '1 day'
              ) AS day
         LEFT JOIN model_calls mc
           ON mc.tenant_id = $1
          AND mc.created_at >= day
          AND mc.created_at < day + interval '1 day'
         GROUP BY day
         ORDER BY day`,
        [tenantId],
      );
      const modelUsageDaily = dailyRes.rows.map((r) => ({
        day: r.day,
        calls: Number(r.calls),
        costUsd: Number(r.cost),
      }));
      return {
        pipelineByStage: [...byStage.values()],
        totals: {
          dealCount: deals.length,
          openValueUsd: openValue,
          wonValueUsd: wonValue,
        },
        actionsByStatus: byStatus,
        modelUsage7d: {
          calls: Number(row?.calls ?? 0),
          costUsd: Number(row?.cost ?? 0),
        },
        modelUsageDaily,
      };
    });
  });

  // ---- Reports overview (shared by the Reports page and digest delivery) ----
  async function computeReportsOverview(
    db: Queryable,
    tenantId: string,
    opts: { period: string; owner?: string },
  ) {
    const period = opts.period;
    const ownerFilter = opts.owner;
    const now = new Date();
    const quarterStartMonth = Math.floor(now.getUTCMonth() / 3) * 3;
    const quarterStart = new Date(
      Date.UTC(now.getUTCFullYear(), quarterStartMonth, 1),
    );
    const quarterEnd = new Date(
      Date.UTC(now.getUTCFullYear(), quarterStartMonth + 3, 1),
    );
    const periodStart =
      period === "ytd"
        ? new Date(Date.UTC(now.getUTCFullYear(), 0, 1))
        : period === "last_quarter"
          ? new Date(Date.UTC(now.getUTCFullYear(), quarterStartMonth - 3, 1))
          : quarterStart;
    const periodEnd = period === "last_quarter" ? quarterStart : null;
    const inPeriod = (iso: string) => {
      const t = new Date(iso).getTime();
      return (
        t >= periodStart.getTime() &&
        (periodEnd === null || t < periodEnd.getTime())
      );
    };
    const [deals, dealFields, accounts, accountFields, usersRes, actionRes] =
      await Promise.all([
        listEntities(db, tenantId, "deal"),
        currentFieldsForType(db, tenantId, "deal", ["stage", "amountUsd", "accountId", "daysSinceReply", "hasChampion", "competitorMentioned"]),
        listEntities(db, tenantId, "account"),
        currentFieldsForType(db, tenantId, "account", ["ownerId", "segment"]),
        db.query<{ id: string; email: string; quota_usd: string | null }>(
          `SELECT id, email, quota_usd FROM users WHERE tenant_id = $1`,
          [tenantId],
        ),
        db.query<{ target_entity_id: string }>(
          `SELECT DISTINCT target_entity_id FROM actions
           WHERE tenant_id = $1 AND status = 'proposed'
             AND target_entity_id IS NOT NULL`,
          [tenantId],
        ),
      ]);
    const userEmail = new Map(usersRes.rows.map((r) => [r.id, r.email]));
    const userQuota = new Map(
      usersRes.rows.map((r) => [
        r.id,
        r.quota_usd === null ? null : Number(r.quota_usd),
      ]),
    );
    const accountNames = new Map(accounts.map((a) => [a.id, a.name]));
    const awaitingIds = new Set(actionRes.rows.map((r) => r.target_entity_id));
    const stageRank: Record<string, number> = {
      discovery: 0,
      evaluation: 1,
      proposal: 2,
      negotiation: 3,
      closed: 4,
    };
    interface DealInfo {
      id: string;
      name: string | null;
      stage: string;
      amount: number;
      accountId: string | null;
      ownerKey: string;
      segment: string | null;
      daysSinceReply: number | null;
      updatedAt: string;
      createdAt: string;
      pendingApproval: boolean;
      monthKey: string;
      expectedValue: number;
      winProbability: number;
    }
    const dealInfos: DealInfo[] = [];
    const ownersFacet = new Map<string, number>();
    for (const deal of deals) {
      const f = dealFields.get(deal.id);
      if (!f) continue;
      const stage =
        typeof f.get("stage") === "string"
          ? (f.get("stage") as string)
          : "discovery";
      const amount = Number(f.get("amountUsd") ?? 0) || 0;
      const accountId =
        typeof f.get("accountId") === "string"
          ? (f.get("accountId") as string)
          : null;
      const ownerId = accountId
        ? accountFields.get(accountId)?.get("ownerId")
        : undefined;
      const ownerKey = typeof ownerId === "string" ? ownerId : "unassigned";
      ownersFacet.set(ownerKey, (ownersFacet.get(ownerKey) ?? 0) + 1);
      const segmentValue = accountId
        ? accountFields.get(accountId)?.get("segment")
        : undefined;
      const replyValue = f.get("daysSinceReply");
      const daysSinceReply =
        typeof replyValue === "number" ? replyValue : null;
      const winProbability = scoreDeal({
        stage,
        amountUsd: amount,
        daysSinceActivity: daysSinceReply ?? 0,
        activitiesLast14d: 2,
        hasChampion: f.get("hasChampion") === true,
        competitorMentioned: f.get("competitorMentioned") === true,
      }).winProbability;
      const closeDate = expectedCloseDate(deal, f, now);
      dealInfos.push({
        id: deal.id,
        name: deal.name,
        stage,
        amount,
        accountId,
        ownerKey,
        segment: typeof segmentValue === "string" ? segmentValue : null,
        daysSinceReply,
        updatedAt: deal.updatedAt,
        createdAt: deal.createdAt,
        pendingApproval:
          awaitingIds.has(deal.id) ||
          (accountId !== null && awaitingIds.has(accountId)),
        monthKey:
          stage === "closed"
            ? deal.updatedAt.slice(0, 7)
            : closeDate.toISOString().slice(0, 7),
        expectedValue: amount * winProbability,
        winProbability,
      });
    }
    const active = ownerFilter
      ? dealInfos.filter((d) => d.ownerKey === ownerFilter)
      : dealInfos;
    const stageTotals = new Map<string, { deals: number; valueUsd: number }>();
    for (const stage of PIPELINE_STAGES) {
      stageTotals.set(stage, { deals: 0, valueUsd: 0 });
    }
    let wonValueUsd = 0;
    let openValueUsd = 0;
    let openDeals = 0;
    let closedDeals = 0;
    let awaitingDeals = 0;
    let awaitingValueUsd = 0;
    let weightedValueUsd = 0;
    let stalled30Deals = 0;
    let stalled30ValueUsd = 0;
    const monthWon = new Map<string, number>();
    const monthExpected = new Map<string, number>();
    const segmentAgg = new Map<
      string,
      { wonUsd: number; openUsd: number; deals: number }
    >();
    const repAgg = new Map<
      string,
      {
        closedWonUsd: number;
        pipelineUsd: number;
        closed: number;
        total: number;
        cycleSum: number;
        cycleN: number;
        stalled: number;
        awaiting: number;
      }
    >();
    for (const d of active) {
      const rep = repAgg.get(d.ownerKey) ?? {
        closedWonUsd: 0,
        pipelineUsd: 0,
        closed: 0,
        total: 0,
        cycleSum: 0,
        cycleN: 0,
        stalled: 0,
        awaiting: 0,
      };
      rep.total += 1;
      const bucket = stageTotals.get(d.stage) ?? { deals: 0, valueUsd: 0 };
      bucket.deals += 1;
      bucket.valueUsd += d.amount;
      stageTotals.set(d.stage, bucket);
      const segKey = d.segment ?? "unassigned";
      const seg = segmentAgg.get(segKey) ?? { wonUsd: 0, openUsd: 0, deals: 0 };
      seg.deals += 1;
      if (d.stage === "closed") {
        rep.closed += 1;
        closedDeals += 1;
        const cycleDays = Math.max(
          0,
          Math.round(
            (new Date(d.updatedAt).getTime() -
              new Date(d.createdAt).getTime()) /
              86_400_000,
          ),
        );
        rep.cycleSum += cycleDays;
        rep.cycleN += 1;
        if (inPeriod(d.updatedAt)) {
          rep.closedWonUsd += d.amount;
          wonValueUsd += d.amount;
          seg.wonUsd += d.amount;
          monthWon.set(d.monthKey, (monthWon.get(d.monthKey) ?? 0) + d.amount);
        }
      } else {
        openDeals += 1;
        openValueUsd += d.amount;
        weightedValueUsd += d.amount * (STAGE_WEIGHTS[d.stage] ?? 0);
        rep.pipelineUsd += d.amount;
        seg.openUsd += d.amount;
        monthExpected.set(
          d.monthKey,
          (monthExpected.get(d.monthKey) ?? 0) + d.expectedValue,
        );
        if (d.pendingApproval) {
          rep.awaiting += 1;
          awaitingDeals += 1;
          awaitingValueUsd += d.amount;
        }
        if (d.daysSinceReply !== null && d.daysSinceReply >= 30) {
          rep.stalled += 1;
          stalled30Deals += 1;
          stalled30ValueUsd += d.amount;
        }
      }
      segmentAgg.set(segKey, seg);
      repAgg.set(d.ownerKey, rep);
    }
    const bookings = [];
    for (let i = 2; i >= 0; i--) {
      const d = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1),
      );
      const key = d.toISOString().slice(0, 7);
      bookings.push({
        month: key,
        wonValueUsd: monthWon.get(key) ?? 0,
        forecastValueUsd: Math.round(monthExpected.get(key) ?? 0),
      });
    }
    const funnel = PIPELINE_STAGES.map((stage) => {
      const rank = stageRank[stage] ?? 0;
      let reachedDeals = 0;
      let reachedValue = 0;
      for (const [s, bucket] of stageTotals) {
        if ((stageRank[s] ?? 0) >= rank) {
          reachedDeals += bucket.deals;
          reachedValue += bucket.valueUsd;
        }
      }
      return { stage, deals: reachedDeals, valueUsd: reachedValue };
    });
    const outcomeRes = await db.query<{ result: string; n: string }>(
      `SELECT result, count(*)::text AS n FROM outcomes
       WHERE tenant_id = $1 GROUP BY result`,
      [tenantId],
    );
    let wonOutcomes = 0;
    let lostOutcomes = 0;
    for (const r of outcomeRes.rows) {
      if (r.result === "won") wonOutcomes += Number(r.n);
      if (r.result === "no_reply") lostOutcomes += Number(r.n);
    }
    const winRate =
      wonOutcomes + lostOutcomes > 0
        ? wonOutcomes / (wonOutcomes + lostOutcomes)
        : null;
    const approvalRes = await db.query<{ avg_hours: string | null }>(
      `SELECT avg(extract(epoch FROM (executed_at - created_at)) / 3600)::text AS avg_hours
       FROM actions
       WHERE tenant_id = $1 AND executed_at IS NOT NULL
         AND executed_at >= created_at`,
      [tenantId],
    );
    const reps = [...repAgg.entries()]
      .map(([id, r]) => {
        const quotaUsd = id === "unassigned" ? null : (userQuota.get(id) ?? null);
        return {
          id: id === "unassigned" ? null : id,
          email: id === "unassigned" ? null : (userEmail.get(id) ?? null),
          closedWonUsd: r.closedWonUsd,
          pipelineUsd: r.pipelineUsd,
          deals: r.total,
          closeRate: r.total ? r.closed / r.total : null,
          avgCycleDays: r.cycleN ? Math.round(r.cycleSum / r.cycleN) : null,
          quotaUsd,
          attainment:
            quotaUsd && quotaUsd > 0 ? r.closedWonUsd / quotaUsd : null,
          stalled: r.stalled,
          awaiting: r.awaiting,
        };
      })
      .sort((a, b) => b.closedWonUsd - a.closedWonUsd)
      .slice(0, 12);
    const owners = [...ownersFacet.entries()]
      .map(([id, count]) => ({
        id,
        email: id === "unassigned" ? null : (userEmail.get(id) ?? null),
        count,
      }))
      .sort((a, b) => b.count - a.count);
    const watchlist = active
      .filter((d) => d.stage !== "closed")
      .sort((a, b) => b.expectedValue - a.expectedValue)
      .slice(0, 5)
      .map((d) => ({
        id: d.id,
        name: d.name,
        accountName: d.accountId
          ? (accountNames.get(d.accountId) ?? null)
          : null,
        ownerEmail:
          d.ownerKey === "unassigned"
            ? null
            : (userEmail.get(d.ownerKey) ?? null),
        amountUsd: d.amount,
        stage: d.stage,
        winProbability: d.winProbability,
        pendingApproval: d.pendingApproval,
      }));
    const bySegment = [...segmentAgg.entries()]
      .map(([segment, s]) => ({ segment, ...s }))
      .sort((a, b) => b.wonUsd + b.openUsd - (a.wonUsd + a.openUsd));
    const avgApprovalHours = approvalRes.rows[0]?.avg_hours;
    const daysLeftInQuarter = Math.max(
      0,
      Math.ceil((quarterEnd.getTime() - now.getTime()) / 86_400_000),
    );
    return {
      period,
      owner: ownerFilter ?? null,
      kpis: {
        wonValueUsd,
        winRate,
        avgApprovalHours:
          avgApprovalHours === null || avgApprovalHours === undefined
            ? null
            : Number(avgApprovalHours),
        openValueUsd,
        openDeals,
        closedDeals,
        weightedValueUsd: Math.round(weightedValueUsd),
      },
      funnel,
      bookings,
      reps,
      owners,
      exec: {
        daysLeftInQuarter,
        awaitingDeals,
        awaitingValueUsd,
        stalled30Deals,
        stalled30ValueUsd,
        bySegment,
        watchlist,
        watchlistTotalUsd: watchlist.reduce((s, d) => s + d.amountUsd, 0),
      },
    };
  }

  app.get("/api/v1/reports/deal-desk", async (req) => {
    const tenantId = req.ctx.tenantId;
    return withTenant(pool, tenantId, async (db) => {
      const [deals, dealFields, actionsRes] = await Promise.all([
        listEntities(db, tenantId, "deal"),
        currentFieldsForType(db, tenantId, "deal", ["stage", "amountUsd", "accountId", "daysSinceReply"]),
        db.query<{
          status: string;
          payload: unknown;
          created_at: string;
          executed_at: string | null;
          target_entity_id: string | null;
        }>(
          `SELECT status, payload, created_at, executed_at, target_entity_id
           FROM actions WHERE tenant_id = $1`,
          [tenantId],
        ),
      ]);
      const dealById = new Map(deals.map((d) => [d.id, d]));
      const now = Date.now();
      const stageAgg = new Map<
        string,
        { deals: number; valueUsd: number; ageSum: number; exceptionN: number }
      >();
      let stalledDeals = 0;
      let stalledValueUsd = 0;
      for (const deal of deals) {
        const f = dealFields.get(deal.id);
        if (!f) continue;
        const stage =
          typeof f.get("stage") === "string"
            ? (f.get("stage") as string)
            : "discovery";
        if (stage === "closed") continue;
        const amount = Number(f.get("amountUsd") ?? 0) || 0;
        const ageDays = Math.max(
          0,
          Math.round((now - new Date(deal.createdAt).getTime()) / 86_400_000),
        );
        const reply =
          typeof f.get("daysSinceReply") === "number"
            ? (f.get("daysSinceReply") as number)
            : null;
        const agg = stageAgg.get(stage) ?? {
          deals: 0,
          valueUsd: 0,
          ageSum: 0,
          exceptionN: 0,
        };
        agg.deals += 1;
        agg.valueUsd += amount;
        agg.ageSum += ageDays;
        if (reply !== null && reply >= 14) agg.exceptionN += 1;
        stageAgg.set(stage, agg);
        if (reply !== null && reply >= 30) {
          stalledDeals += 1;
          stalledValueUsd += amount;
        }
      }
      const stages = [...stageAgg.entries()]
        .map(([stage, a]) => ({
          stage,
          deals: a.deals,
          valueUsd: a.valueUsd,
          avgAgeDays: a.deals ? Math.round((a.ageSum / a.deals) * 10) / 10 : null,
          exceptionRate: a.deals ? a.exceptionN / a.deals : null,
        }))
        .sort((a, b) => (b.avgAgeDays ?? 0) - (a.avgAgeDays ?? 0));
      const discounts = [];
      for (const action of actionsRes.rows) {
        const p = (action.payload ?? {}) as { discountPct?: unknown };
        if (typeof p.discountPct === "number") discounts.push(p.discountPct);
      }
      const avgDiscount = discounts.length
        ? discounts.reduce((a, b) => a + b, 0) / discounts.length
        : null;
      const bandDefs = [
        { label: "0% – 5%", test: (v: number) => v <= 5 },
        { label: "6% – 10%", test: (v: number) => v > 5 && v <= 10 },
        { label: "11% – 15%", test: (v: number) => v > 10 && v <= 15 },
        { label: "> 15% exception", test: (v: number) => v > 15 },
      ];
      const bands = bandDefs.map((band) => {
        const dealIds = new Set<string>();
        for (const action of actionsRes.rows) {
          const p = (action.payload ?? {}) as { discountPct?: unknown };
          if (typeof p.discountPct === "number" && band.test(p.discountPct) && action.target_entity_id) {
            dealIds.add(action.target_entity_id);
          }
        }
        let closed = 0;
        let cycleSum = 0;
        let cycleN = 0;
        for (const dealId of dealIds) {
          const deal = dealById.get(dealId);
          if (!deal) continue;
          const f = dealFields.get(deal.id);
          if (f && f.get("stage") === "closed") {
            closed += 1;
            cycleSum += Math.max(
              0,
              (new Date(deal.updatedAt).getTime() -
                new Date(deal.createdAt).getTime()) /
                86_400_000,
            );
            cycleN += 1;
          }
        }
        return {
          label: band.label,
          deals: dealIds.size,
          winRate: dealIds.size ? closed / dealIds.size : null,
          avgCycleDays: cycleN ? Math.round(cycleSum / cycleN) : null,
        };
      });
      const executed = actionsRes.rows.filter(
        (a) =>
          a.executed_at !== null &&
          new Date(a.executed_at).getTime() >= new Date(a.created_at).getTime(),
      );
      const avgApprovalHours = executed.length
        ? executed.reduce(
            (s, a) =>
              s +
              (new Date(a.executed_at as string).getTime() -
                new Date(a.created_at).getTime()) /
                3_600_000,
            0,
          ) / executed.length
        : null;
      const proposedCount = actionsRes.rows.filter(
        (a) => a.status === "proposed",
      ).length;
      return {
        avgDiscount,
        discountCount: discounts.length,
        approvalAvgHours: avgApprovalHours,
        proposedCount,
        stalledDeals,
        stalledValueUsd,
        bands,
        stages,
      };
    });
  });

  app.get("/api/v1/reports/overview", async (req) => {
    const tenantId = req.ctx.tenantId;
    const q = req.query as { period?: string; owner?: string };
    const period =
      q.period === "last_quarter" || q.period === "ytd" ? q.period : "quarter";
    const owner =
      typeof q.owner === "string" && q.owner.trim()
        ? q.owner.trim()
        : undefined;
    return withTenant(pool, tenantId, (db) =>
      computeReportsOverview(db, tenantId, { period, owner }),
    );
  });

  // ---- Money: products, orders, invoices, payments -------------------------
  app.get("/api/v1/products", async (req) => {
    const products = await withTenant(pool, req.ctx.tenantId, (db) =>
      listProducts(db, req.ctx.tenantId),
    );
    return { products };
  });

  app.post("/api/v1/products", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as {
      sku?: unknown;
      name?: unknown;
      unitPriceUsd?: unknown;
    };
    const sku = typeof body.sku === "string" ? body.sku.trim() : "";
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const unitPriceUsd =
      typeof body.unitPriceUsd === "number" ? body.unitPriceUsd : NaN;
    if (!sku || !name || !Number.isFinite(unitPriceUsd) || unitPriceUsd < 0) {
      return reply.status(400).send({
        error: "bad_request",
        message: "sku, name, and unitPriceUsd (>= 0) are required",
      });
    }
    const tenantId = req.ctx.tenantId;
    try {
      const product = await withTenant(pool, tenantId, (db) =>
        createProduct(db, { tenantId, sku, name, unitPriceUsd }),
      );
      return reply.status(201).send({ product });
    } catch (err) {
      if ((err as { code?: string }).code === "23505") {
        return reply
          .status(409)
          .send({ error: "conflict", message: `sku already exists: ${sku}` });
      }
      throw err;
    }
  });

  app.post("/api/v1/orders", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as {
      accountId?: unknown;
      dealId?: unknown;
      lines?: unknown;
    };
    const accountId =
      typeof body.accountId === "string" ? body.accountId : "";
    const dealId =
      typeof body.dealId === "string" && body.dealId ? body.dealId : null;
    const rawLines = Array.isArray(body.lines) ? body.lines : [];
    const lines = rawLines.map((l) => {
      const e = l as { productId?: unknown; qty?: unknown };
      return {
        productId: typeof e.productId === "string" ? e.productId : "",
        qty: typeof e.qty === "number" ? e.qty : 0,
      };
    });
    if (!accountId || lines.length === 0) {
      return reply.status(400).send({
        error: "bad_request",
        message: "accountId and at least one line are required",
      });
    }
    if (lines.some((l) => !l.productId || !(l.qty > 0))) {
      return reply.status(400).send({
        error: "bad_request",
        message: "each line needs a productId and qty > 0",
      });
    }
    const tenantId = req.ctx.tenantId;
    try {
      const created = await withTenant(pool, tenantId, async (db) => {
        const account = await getEntity(db, tenantId, accountId);
        if (!account || account.entityType !== "account") {
          throw Object.assign(new Error("account not found"), {
            statusCode: 404,
          });
        }
        if (dealId) {
          const deal = await getEntity(db, tenantId, dealId);
          if (!deal || deal.entityType !== "deal") {
            throw Object.assign(new Error("deal not found"), {
              statusCode: 404,
            });
          }
        }
        return createOrder(db, { tenantId, accountId, dealId, lines });
      });
      return reply.status(201).send(created);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      if (message.startsWith("product not found")) {
        return reply.status(400).send({ error: "bad_request", message });
      }
      throw err;
    }
  });

  app.get("/api/v1/orders", async (req) => {
    const orders = await withTenant(pool, req.ctx.tenantId, (db) =>
      listOrders(db, req.ctx.tenantId),
    );
    return { orders };
  });

  app.get("/api/v1/orders/:id", async (req, reply) => {
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "invalid order id" });
    }
    const tenantId = req.ctx.tenantId;
    const found = await withTenant(pool, tenantId, (db) =>
      getOrder(db, tenantId, id),
    );
    if (!found) {
      return reply
        .status(404)
        .send({ error: "not_found", message: "order not found" });
    }
    return found;
  });

  app.get("/api/v1/orders/overview", async (req) => {
    const tenantId = req.ctx.tenantId;
    return withTenant(pool, tenantId, async (db) => {
      const [orderRes, invoiceRes, shipmentRes, accounts, accountFields, usersRes, deals] =
        await Promise.all([
          db.query<{
            id: string;
            seq: string;
            account_id: string;
            deal_id: string | null;
            status: string;
            total_usd: string;
            created_at: string;
            updated_at: string;
          }>(
            `SELECT id, seq::text, account_id, deal_id, status, total_usd::text,
                    created_at, updated_at
             FROM orders WHERE tenant_id = $1 ORDER BY created_at DESC`,
            [tenantId],
          ),
          db.query<{
            id: string;
            order_id: string;
            number: string;
            status: string;
            total_usd: string;
            due_date: string | null;
            created_at: string;
          }>(
            `SELECT id, order_id, number, status, total_usd::text,
                    due_date::text, created_at
             FROM invoices WHERE tenant_id = $1 ORDER BY created_at DESC`,
            [tenantId],
          ),
          db.query<{
            order_id: string;
            status: string;
            carrier: string | null;
            tracking_ref: string | null;
            shipped_at: string | null;
            delivered_at: string | null;
          }>(
            `SELECT DISTINCT ON (order_id) order_id, status, carrier, tracking_ref,
                    shipped_at, delivered_at
             FROM shipments WHERE tenant_id = $1
             ORDER BY order_id, created_at DESC`,
            [tenantId],
          ),
          listEntities(db, tenantId, "account"),
          currentFieldsForType(db, tenantId, "account"),
          db.query<{ id: string; email: string }>(
            `SELECT id, email FROM users WHERE tenant_id = $1`,
            [tenantId],
          ),
          listEntities(db, tenantId, "deal"),
        ]);
      const accountNames = new Map(accounts.map((a) => [a.id, a.name]));
      const dealNames = new Map(deals.map((d) => [d.id, d.name]));
      const userEmail = new Map(usersRes.rows.map((r) => [r.id, r.email]));
      const ownerOf = (accountId: string) => {
        const ownerId = accountFields.get(accountId)?.get("ownerId");
        return typeof ownerId === "string"
          ? (userEmail.get(ownerId) ?? null)
          : null;
      };
      const shipments = new Map(shipmentRes.rows.map((s) => [s.order_id, s]));
      const invoiceByOrder = new Map<string, (typeof invoiceRes.rows)[number]>();
      for (const inv of invoiceRes.rows) {
        if (!invoiceByOrder.has(inv.order_id)) invoiceByOrder.set(inv.order_id, inv);
      }
      const today = new Date().toISOString().slice(0, 10);
      const orders = orderRes.rows.map((o) => {
        const inv = invoiceByOrder.get(o.id) ?? null;
        const shipment = shipments.get(o.id) ?? null;
        const invoicePaid = inv?.status === "paid";
        const provisioning =
          o.status === "cancelled"
            ? "Cancelled"
            : o.status === "refunded"
              ? "Refunded"
              : o.status === "fulfilled"
                ? "Live"
                : shipment
                  ? "Shipping"
                  : invoicePaid || o.status === "paid"
                    ? "Provisioning"
                    : inv
                      ? "Awaiting payment"
                      : o.status === "draft"
                        ? "Draft"
                        : "Pending sign-off";
        const steps = [
          { key: "contract", label: "Contract confirmed", done: o.status !== "draft" && o.status !== "cancelled" },
          { key: "invoice", label: "Invoice issued", done: inv !== null },
          { key: "payment", label: "Payment settled", done: invoicePaid || o.status === "paid" || o.status === "fulfilled" },
          { key: "shipment", label: "Shipment dispatched", done: shipment !== null },
          { key: "live", label: "Customer live", done: o.status === "fulfilled" },
        ];
        return {
          id: o.id,
          number: "ORD-" + o.seq.padStart(4, "0"),
          accountId: o.account_id,
          accountName: accountNames.get(o.account_id) ?? null,
          dealId: o.deal_id,
          dealName: o.deal_id ? (dealNames.get(o.deal_id) ?? null) : null,
          ownerEmail: ownerOf(o.account_id),
          status: o.status,
          totalUsd: Number(o.total_usd),
          createdAt: o.created_at,
          updatedAt: o.updated_at,
          provisioning,
          billingStatus: inv
            ? inv.number + " · " + inv.status
            : "No invoice",
          invoice: inv
            ? {
                id: inv.id,
                number: inv.number,
                status: inv.status,
                totalUsd: Number(inv.total_usd),
                dueDate: inv.due_date,
              }
            : null,
          shipment: shipment
            ? {
                status: shipment.status,
                carrier: shipment.carrier,
                trackingRef: shipment.tracking_ref,
                shippedAt: shipment.shipped_at,
                deliveredAt: shipment.delivered_at,
              }
            : null,
          steps,
        };
      });
      const orderNumbers = new Map(orders.map((o) => [o.id, o.number]));
      const accountByOrder = new Map(orders.map((o) => [o.id, o.accountName]));
      const invoices = invoiceRes.rows.map((inv) => ({
        id: inv.id,
        number: inv.number,
        orderId: inv.order_id,
        orderNumber: orderNumbers.get(inv.order_id) ?? "–",
        accountName: accountByOrder.get(inv.order_id) ?? null,
        status: inv.status,
        totalUsd: Number(inv.total_usd),
        dueDate: inv.due_date,
        createdAt: inv.created_at,
        overdue:
          inv.status !== "paid" && inv.status !== "void" &&
          inv.due_date !== null && inv.due_date < today,
      }));
      let activeOrderValueUsd = 0;
      let pendingProvisioning = 0;
      let pendingProvisioningValueUsd = 0;
      let blockedOnCustomer = 0;
      let liveDaysSum = 0;
      let liveDaysN = 0;
      for (const o of orders) {
        if (o.status === "cancelled" || o.status === "refunded") continue;
        activeOrderValueUsd += o.totalUsd;
        if (o.status !== "fulfilled") {
          pendingProvisioning += 1;
          pendingProvisioningValueUsd += o.totalUsd;
          if (!o.invoice || (o.invoice.status !== "paid" && o.status !== "paid")) {
            blockedOnCustomer += 1;
          }
        } else {
          liveDaysN += 1;
          liveDaysSum += Math.max(
            0,
            (new Date(o.updatedAt).getTime() - new Date(o.createdAt).getTime()) /
              86_400_000,
          );
        }
      }
      const monthKey = new Date().toISOString().slice(0, 7);
      const invoicedThisMonthUsd = invoices
        .filter((inv) => new Date(inv.createdAt).toISOString().slice(0, 7) === monthKey)
        .reduce((s, inv) => s + inv.totalUsd, 0);
      const collectedUsd = invoices
        .filter((inv) => inv.status === "paid")
        .reduce((s, inv) => s + inv.totalUsd, 0);
      const openInvoices = invoices.filter(
        (inv) => inv.status !== "paid" && inv.status !== "void",
      );
      const outstandingUsd = openInvoices.reduce((s, inv) => s + inv.totalUsd, 0);
      const overdue = openInvoices.filter((inv) => inv.overdue);
      return {
        orders,
        invoices,
        kpis: {
          activeOrderValueUsd,
          pendingProvisioning,
          pendingProvisioningValueUsd,
          invoicedThisMonthUsd,
          avgOrderToLiveDays: liveDaysN
            ? Math.round((liveDaysSum / liveDaysN) * 10) / 10
            : null,
          blockedOnCustomer,
          collectedUsd,
          outstandingUsd,
          outstandingCount: openInvoices.length,
          overdueUsd: overdue.reduce((s, inv) => s + inv.totalUsd, 0),
          overdueCount: overdue.length,
        },
      };
    });
  });

  app.post("/api/v1/orders/:id/invoice", async (req, reply) => {
    requireWriter(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "invalid order id" });
    }
    const body = (req.body ?? {}) as { dueDate?: unknown };
    const tenantId = req.ctx.tenantId;
    try {
      const invoice = await withTenant(pool, tenantId, (db) =>
        createInvoice(db, {
          tenantId,
          orderId: id,
          dueDate: typeof body.dueDate === "string" ? body.dueDate : null,
        }),
      );
      if (invoice.dueDate && invoice.dueDate < isoDate(new Date())) {
        try {
          await emitIntegrationEvent(
            tenantId,
            "invoice.overdue",
            { invoiceId: invoice.id, orderId: id, dueDate: invoice.dueDate },
            `invoice.overdue:${invoice.id}`,
          );
        } catch (err) {
          req.log.error(err);
        }
      }
      return reply.status(201).send({ invoice });
    } catch (err) {
      if (err instanceof Error && err.message === "order not found") {
        return reply
          .status(404)
          .send({ error: "not_found", message: "order not found" });
      }
      throw err;
    }
  });

  app.post("/api/v1/orders/:id/fulfill", async (req, reply) => {
    requireWriter(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "invalid order id" });
    }
    const tenantId = req.ctx.tenantId;
    const order = await withTenant(pool, tenantId, async (db) => {
      const found = await getOrder(db, tenantId, id);
      if (!found) return null;
      if (found.order.status !== "paid") {
        throw Object.assign(
          new Error(`order must be paid before fulfillment (status: ${found.order.status})`),
          { statusCode: 409 },
        );
      }
      for (const line of found.lines) {
        if (!line.productId) continue;
        await recordStockMovement(db, {
          tenantId,
          productId: line.productId,
          delta: -line.qty,
          reason: "sale",
          referenceType: "order",
          referenceId: id,
          createdBy: req.ctx.userId,
          allowNegative: true,
        });
      }
      return setOrderStatus(db, tenantId, id, "fulfilled");
    });
    if (!order) {
      return reply
        .status(404)
        .send({ error: "not_found", message: "order not found" });
    }
    return { order };
  });

  app.get("/api/v1/invoices", async (req) => {
    const invoices = await withTenant(pool, req.ctx.tenantId, (db) =>
      listInvoices(db, req.ctx.tenantId),
    );
    return { invoices };
  });

  app.post("/api/v1/invoices/:id/payments", async (req, reply) => {
    requireWriter(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "invalid invoice id" });
    }
    const body = (req.body ?? {}) as { gateway?: unknown; method?: unknown };
    const gatewayName =
      typeof body.gateway === "string" && body.gateway ? body.gateway : "mock";
    const gateway = gateways[gatewayName];
    if (!gateway) {
      return reply.status(400).send({
        error: "bad_request",
        message: `unknown gateway: ${gatewayName}`,
      });
    }
    const method = typeof body.method === "string" ? body.method : "card";
    const tenantId = req.ctx.tenantId;
    const result = await withTenant(pool, tenantId, async (db) => {
      const invoice = await getInvoice(db, tenantId, id);
      if (!invoice) {
        throw Object.assign(new Error("invoice not found"), {
          statusCode: 404,
        });
      }
      if (invoice.status === "paid" || invoice.status === "void") {
        throw Object.assign(
          new Error(`invoice cannot be paid from status ${invoice.status}`),
          { statusCode: 409 },
        );
      }
      const intent = await gateway.createCheckoutIntent({
        amountUsd: invoice.totalUsd,
        idempotencyKey: `invoice:${invoice.id}`,
      });
      const payment = await createPayment(db, {
        tenantId,
        invoiceId: invoice.id,
        orderId: invoice.orderId,
        gateway: gatewayName,
        gatewayRef: intent.gatewayRef,
        amountUsd: invoice.totalUsd,
        method,
      });
      await setInvoiceStatus(db, tenantId, invoice.id, "sent");
      return { payment, clientSecret: intent.clientSecret };
    });
    return reply.status(201).send(result);
  });

  app.post("/api/v1/payments/:id/complete", async (req, reply) => {
    requireWriter(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "invalid payment id" });
    }
    const tenantId = req.ctx.tenantId;
    const updated = await withTenant(pool, tenantId, async (db) => {
      const payment = await getPayment(db, tenantId, id);
      if (!payment) return null;
      if (payment.gateway !== "mock") {
        throw Object.assign(new Error("complete real-gateway payments via webhook"), {
          statusCode: 400,
        });
      }
      return applyPaymentSucceeded(db, tenantId, payment);
    });
    if (!updated) {
      return reply
        .status(404)
        .send({ error: "not_found", message: "payment not found" });
    }
    return { payment: updated };
  });

  app.post("/api/v1/invoices/:id/refund", async (req, reply) => {
    requireApprover(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "invalid invoice id" });
    }
    const body = (req.body ?? {}) as { amountUsd?: unknown; reason?: unknown };
    const tenantId = req.ctx.tenantId;
    const result = await withTenant(pool, tenantId, async (db) => {
      const payment = await latestSucceededPaymentForInvoice(db, tenantId, id);
      if (!payment) {
        throw Object.assign(new Error("no succeeded payment for this invoice"), {
          statusCode: 404,
        });
      }
      const amountUsd =
        typeof body.amountUsd === "number" ? body.amountUsd : payment.amountUsd;
      if (!(amountUsd > 0) || amountUsd > payment.amountUsd) {
        throw Object.assign(
          new Error(`refund amount must be between 0 and ${payment.amountUsd}`),
          { statusCode: 400 },
        );
      }
      const gateway = gateways[payment.gateway];
      if (!gateway) throw new Error(`unknown gateway: ${payment.gateway}`);
      const refunded = await gateway.refund(payment.gatewayRef, amountUsd);
      const refund = await createRefund(db, {
        tenantId,
        paymentId: payment.id,
        gatewayRef: refunded.refundRef,
        amountUsd,
        reason: typeof body.reason === "string" ? body.reason : null,
      });
      const totalRefunded = await sumRefundsForPayment(db, tenantId, payment.id);
      let updatedPayment = payment;
      if (totalRefunded >= payment.amountUsd) {
        updatedPayment =
          (await setPaymentStatus(db, tenantId, payment.id, "refunded")) ??
          payment;
        if (payment.orderId) {
          await setOrderStatus(db, tenantId, payment.orderId, "refunded");
        }
      }
      return { refund, payment: updatedPayment };
    });
    return result;
  });

  app.post("/api/v1/webhooks/:gateway", async (req, reply) => {
    const { gateway: gatewayName } = req.params as { gateway: string };
    const gateway = gateways[gatewayName];
    if (!gateway) {
      return reply
        .status(404)
        .send({ error: "not_found", message: `unknown gateway: ${gatewayName}` });
    }
    const rawBody =
      (req as FastifyRequest & { rawBody?: string }).rawBody ??
      JSON.stringify(req.body ?? {});
    const signature = req.headers["stripe-signature"];
    let event;
    try {
      event = gateway.parseWebhook(
        rawBody,
        typeof signature === "string" ? signature : undefined,
      );
    } catch (err) {
      return reply.status(400).send({
        error: "bad_request",
        message: err instanceof Error ? err.message : "invalid webhook",
      });
    }
    const payment = await getPaymentByGatewayRef(
      adminPool,
      gatewayName,
      event.gatewayRef,
    );
    if (!payment) {
      return reply
        .status(404)
        .send({ error: "not_found", message: "payment not found" });
    }
    const tenantId = payment.tenantId;
    const updated = await withTenant(pool, tenantId, async (db) => {
      const current = await getPayment(db, tenantId, payment.id);
      if (!current) return null;
      if (event.type === "payment.succeeded") {
        return applyPaymentSucceeded(db, tenantId, current);
      }
      if (event.type === "payment.failed") {
        return setPaymentStatus(db, tenantId, current.id, "failed");
      }
      const refunded = await setPaymentStatus(db, tenantId, current.id, "refunded");
      if (current.orderId) {
        await setOrderStatus(db, tenantId, current.orderId, "refunded");
      }
      return refunded;
    });
    return {
      ok: true,
      paymentId: payment.id,
      status: updated?.status ?? payment.status,
    };
  });

  app.post("/api/v1/orders/:id/shipments", async (req, reply) => {
    requireWriter(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "invalid order id" });
    }
    const body = (req.body ?? {}) as {
      carrier?: unknown;
      trackingRef?: unknown;
      note?: unknown;
    };
    const strOrNull = (v: unknown): string | null =>
      typeof v === "string" && v.trim() ? v.trim() : null;
    const tenantId = req.ctx.tenantId;
    const shipment = await withTenant(pool, tenantId, async (db) => {
      const found = await getOrder(db, tenantId, id);
      if (!found) {
        throw Object.assign(new Error("order not found"), { statusCode: 404 });
      }
      if (found.order.status !== "paid" && found.order.status !== "fulfilled") {
        throw Object.assign(
          new Error(
            `order must be paid before shipment (status: ${found.order.status})`,
          ),
          { statusCode: 409 },
        );
      }
      const created = await createShipment(db, {
        tenantId,
        orderId: id,
        carrier: strOrNull(body.carrier),
        trackingRef: strOrNull(body.trackingRef),
        note: strOrNull(body.note),
      });
      if (found.order.status === "paid") {
        await setOrderStatus(db, tenantId, id, "fulfilled");
      }
      return created;
    });
    return reply.status(201).send({ shipment });
  });

  app.get("/api/v1/orders/:id/shipments", async (req, reply) => {
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "invalid order id" });
    }
    const tenantId = req.ctx.tenantId;
    const shipments = await withTenant(pool, tenantId, async (db) => {
      const found = await getOrder(db, tenantId, id);
      if (!found) return null;
      return listShipmentsForOrder(db, tenantId, id);
    });
    if (!shipments) {
      return reply
        .status(404)
        .send({ error: "not_found", message: "order not found" });
    }
    return { shipments };
  });

  app.post("/api/v1/shipments/:id/status", async (req, reply) => {
    requireWriter(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "invalid shipment id" });
    }
    const body = (req.body ?? {}) as { status?: unknown };
    const valid: ShipmentStatus[] = ["packed", "shipped", "delivered", "returned"];
    if (
      typeof body.status !== "string" ||
      !valid.includes(body.status as ShipmentStatus)
    ) {
      return reply.status(400).send({
        error: "bad_request",
        message: `status must be one of: ${valid.join(", ")}`,
      });
    }
    const next = body.status as ShipmentStatus;
    const tenantId = req.ctx.tenantId;
    const shipment = await withTenant(pool, tenantId, async (db) => {
      const current = await getShipment(db, tenantId, id);
      if (!current) {
        throw Object.assign(new Error("shipment not found"), {
          statusCode: 404,
        });
      }
      if (!canTransition(current.status, next)) {
        throw Object.assign(
          new Error(`cannot move shipment from ${current.status} to ${next}`),
          { statusCode: 409 },
        );
      }
      return setShipmentStatus(db, tenantId, id, next);
    });
    return { shipment };
  });

  app.get("/api/v1/audit", async (req) => {
    const tenantId = req.ctx.tenantId;
    const q = req.query as { limit?: string; offset?: string };
    const limit = Math.min(200, Math.max(1, Number(q.limit ?? 50) || 50));
    const offset = Math.max(0, Number(q.offset ?? 0) || 0);
    return withTenant(pool, tenantId, async (db) => {
      const { entries, total } = await listAudit(db, tenantId, {
        limit,
        offset,
      });
      const actorIds = [
        ...new Set(
          entries
            .map((e) => e.actorId)
            .filter((v): v is string => Boolean(v)),
        ),
      ];
      const emails = new Map<string, string>();
      if (actorIds.length) {
        const res = await db.query<{ id: string; email: string }>(
          "SELECT id, email FROM users WHERE tenant_id = $1 AND id = ANY($2::uuid[])",
          [tenantId, actorIds],
        );
        for (const r of res.rows) emails.set(r.id, r.email);
      }
      const actionIds = [
        ...new Set(
          entries
            .filter((e) => e.entityType === "action" && e.entityId)
            .map((e) => e.entityId as string),
        ),
      ];
      const dealNameByAction = new Map<string, string>();
      if (actionIds.length) {
        const acts = await db.query<{
          id: string;
          payload: unknown;
          target_entity_id: string | null;
        }>(
          "SELECT id, payload, target_entity_id FROM actions WHERE tenant_id = $1 AND id = ANY($2::uuid[])",
          [tenantId, actionIds],
        );
        const dealIds = new Set<string>();
        const dealByAction = new Map<string, string>();
        for (const a of acts.rows) {
          const p = (a.payload ?? {}) as { dealId?: string };
          const did = p.dealId ?? a.target_entity_id;
          if (did) {
            dealIds.add(did);
            dealByAction.set(a.id, did);
          }
        }
        if (dealIds.size) {
          const dealsRes = await db.query<{ id: string; name: string | null }>(
            "SELECT id, name FROM entities WHERE tenant_id = $1 AND id = ANY($2::uuid[])",
            [tenantId, [...dealIds]],
          );
          const names = new Map(
            dealsRes.rows.map((d) => [d.id, d.name ?? d.id]),
          );
          for (const [actionId, dealId] of dealByAction) {
            const n = names.get(dealId);
            if (n) dealNameByAction.set(actionId, n);
          }
        }
      }
      return {
        entries: entries.map((e) => ({
          ...e,
          category: auditCategory(e.action, e.entityType),
          severity: auditSeverity(e.action),
          actorEmail: e.actorId ? (emails.get(e.actorId) ?? null) : null,
          dealName:
            e.entityType === "action" && e.entityId
              ? (dealNameByAction.get(e.entityId) ?? null)
              : null,
        })),
        summary: await db
          .query<{ last30: string; pricing: string; security: string }>(
            `SELECT
               count(*) FILTER (WHERE created_at > now() - interval '30 days')::text AS last30,
               count(*) FILTER (WHERE action LIKE 'action.%' OR action LIKE 'approval.%')::text AS pricing,
               count(*) FILTER (WHERE action LIKE 'auth.%' OR action LIKE 'user.%' OR action LIKE 'admin.%')::text AS security
             FROM audit_log WHERE tenant_id = $1`,
            [tenantId],
          )
          .then((r) => ({
            last30: Number(r.rows[0]?.last30 ?? 0),
            pricing: Number(r.rows[0]?.pricing ?? 0),
            security: Number(r.rows[0]?.security ?? 0),
          })),
        total,
        limit,
        offset,
      };
    });
  });

  /**
   * Deliver due report digests by email. Due = never sent, or older than the
   * schedule interval (daily 1d / weekly 7d). Updates last_sent_at on success.
   * Optionally scoped to one tenant (manual admin trigger).
   */
  async function processDueDigests(onlyTenantId?: string): Promise<{ processed: number; sent: number; failed: number }> {
    const dueRes = onlyTenantId
      ? await adminPool.query<{ id: string; tenant_id: string; user_id: string; frequency: string }>(
          `SELECT id, tenant_id, user_id, frequency FROM digest_schedules
           WHERE tenant_id = $1
             AND (last_sent_at IS NULL OR last_sent_at < now() - CASE frequency
               WHEN 'daily' THEN interval '1 day' ELSE interval '7 days' END)`,
          [onlyTenantId],
        )
      : await adminPool.query<{ id: string; tenant_id: string; user_id: string; frequency: string }>(
          `SELECT id, tenant_id, user_id, frequency FROM digest_schedules
           WHERE last_sent_at IS NULL OR last_sent_at < now() - CASE frequency
             WHEN 'daily' THEN interval '1 day' ELSE interval '7 days' END`,
        );
    let sent = 0;
    let failed = 0;
    for (const row of dueRes.rows) {
      try {
        const userRes = await adminPool.query<{ email: string }>(
          "SELECT email FROM users WHERE id = $1 AND tenant_id = $2",
          [row.user_id, row.tenant_id],
        );
        const email = userRes.rows[0]?.email;
        if (!email) {
          failed += 1;
          continue;
        }
        const text = await withTenant(pool, row.tenant_id, async (db) => {
          const ov = await computeReportsOverview(db, row.tenant_id, { period: "quarter" });
          return (
            (row.frequency === "daily" ? "Daily" : "Weekly") +
            " digest: $" +
            Math.round(ov.kpis.wonValueUsd).toLocaleString("en-US") +
            " won · $" +
            Math.round(ov.kpis.openValueUsd).toLocaleString("en-US") +
            " open pipeline · " +
            ov.exec.awaitingDeals +
            " awaiting approval"
          );
        });
        await sendExternalEmail(email, `Your ${row.frequency} digest — Action CRM`, text);
        await adminPool.query(
          "UPDATE digest_schedules SET last_sent_at = now() WHERE id = $1",
          [row.id],
        );
        sent += 1;
      } catch (err) {
        failed += 1;
        console.error("digest delivery failed:", err);
      }
    }
    return { processed: dueRes.rows.length, sent, failed };
  }

  app.post("/api/v1/admin/digests/process", async (req) => {
    requireAdmin(req.ctx);
    return processDueDigests(req.ctx.tenantId);
  });

  /**
   * Workflow escalation chains: when a scheduled-rule action is still
   * proposed after the rule's escalation delay, create the escalation
   * action (once per source action, idempotent).
   */
  async function processWorkflowEscalations(onlyTenantId?: string): Promise<{ created: number; skipped: number }> {
    const rulesRes = onlyTenantId
      ? await adminPool.query<{
          id: string; tenant_id: string; escalation_delay_hours: number;
          escalation_action_type: string; escalation_user_id: string | null;
        }>(
          `SELECT id, tenant_id, escalation_delay_hours, escalation_action_type, escalation_user_id
           FROM workflow_rules
           WHERE tenant_id = $1 AND enabled = true AND escalation_delay_hours IS NOT NULL`,
          [onlyTenantId],
        )
      : await adminPool.query<{
          id: string; tenant_id: string; escalation_delay_hours: number;
          escalation_action_type: string; escalation_user_id: string | null;
        }>(
          `SELECT id, tenant_id, escalation_delay_hours, escalation_action_type, escalation_user_id
           FROM workflow_rules
           WHERE enabled = true AND escalation_delay_hours IS NOT NULL`,
        );
    let created = 0;
    let skipped = 0;
    for (const rule of rulesRes.rows) {
      const outcome = await withTenant(pool, rule.tenant_id, async (db) => {
        const staleRes = await db.query<{ id: string; target_entity_id: string | null }>(
          `SELECT id, target_entity_id FROM actions
           WHERE tenant_id = $1 AND status = 'proposed'
             AND payload->>'workflowRuleId' = $2
             AND created_at < now() - ($3::int * interval '1 hour')`,
          [rule.tenant_id, rule.id, rule.escalation_delay_hours],
        );
        let createdHere = 0;
        let skippedHere = 0;
        for (const source of staleRes.rows) {
          const key = `wf-escalate:${source.id}`;
          const existing = await getActionByIdempotencyKey(db, rule.tenant_id, key);
          if (existing) {
            skippedHere += 1;
            continue;
          }
          await createAction(db, {
            tenantId: rule.tenant_id,
            type: rule.escalation_action_type,
            targetEntityId: source.target_entity_id,
            payload: {
              sourceActionId: source.id,
              workflowRuleId: rule.id,
              escalateToUserId: rule.escalation_user_id,
              source: "workflow-escalation",
            },
            idempotencyKey: key,
            reversible: true,
          });
          createdHere += 1;
        }
        return { createdHere, skippedHere };
      });
      created += outcome.createdHere;
      skipped += outcome.skippedHere;
    }
    return { created, skipped };
  }

  app.post("/api/v1/workflows/process-escalations", async (req) => {
    requireAdmin(req.ctx);
    return processWorkflowEscalations(req.ctx.tenantId);
  });

  // Optional background worker (ENABLE_WORKER=true): refreshes the inbox for
  // every tenant off the request path through the pg-boss event bus.
  if (process.env.ENABLE_WORKER === "true") {
    const bus = new EventBus({});
    void bus
      .start()
      .then(async () => {
        await bus.subscribe(async (db, event) => {
          if (event.type === "inbox.refresh") {
            await ensureInboxFresh(db, event.tenantId);
          }
        });
        const publishRefresh = async () => {
          const tenants = await adminPool.query<{ id: string }>(
            "SELECT id FROM tenants",
          );
          for (const tenant of tenants.rows) {
            await bus.publish({
              tenantId: tenant.id,
              type: "inbox.refresh",
              payload: {},
              source: "worker",
            });
          }
          try {
            await processDueDigests();
          } catch (err) {
            console.error("digest processing failed:", err);
          }
          try {
            await processWorkflowEscalations();
          } catch (err) {
            console.error("workflow escalation processing failed:", err);
          }
          try {
            await processCadences();
          } catch (err) {
            console.error("cadence processing failed:", err);
          }
        };
        await publishRefresh();
        const workerTimer = setInterval(() => {
          void publishRefresh().catch((err) =>
            console.error("inbox refresh failed:", err),
          );
        }, 5 * 60_000);
        app.addHook("onClose", async () => clearInterval(workerTimer));
      })
      .catch((err) => console.error("background worker failed:", err));
  }
  app.get("/api/v1/audit/integrity", async (req) => {
    const tenantId = req.ctx.tenantId;
    return withTenant(pool, tenantId, async (db) => {
      const res = await db.query<{
        n: string;
        d: string;
        min: string | null;
        max: string | null;
      }>(
        `SELECT count(*)::text AS n, count(DISTINCT seq)::text AS d,
                min(seq)::text AS min, max(seq)::text AS max
         FROM audit_log WHERE tenant_id = $1`,
        [tenantId],
      );
      const row = res.rows[0];
      const entries = Number(row?.n ?? 0);
      const distinct = Number(row?.d ?? 0);
      return {
        ok: entries === distinct,
        entries,
        firstSeq: row?.min ?? null,
        lastSeq: row?.max ?? null,
        checkedAt: new Date().toISOString(),
      };
    });
  });

  // ---- Comms: calls + screen-pop -------------------------------------------
  app.post("/api/v1/calls", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as {
      entityId?: unknown;
      direction?: unknown;
      toNumber?: unknown;
      fromNumber?: unknown;
      gateway?: unknown;
    };
    const toNumber =
      typeof body.toNumber === "string" ? body.toNumber.trim() : "";
    if (!toNumber) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "toNumber is required" });
    }
    const providerName =
      typeof body.gateway === "string" && body.gateway
        ? body.gateway
        : "mock";
    const provider = telephonyProviders[providerName];
    if (!provider) {
      return reply.status(400).send({
        error: "bad_request",
        message: `unknown telephony provider: ${providerName}`,
      });
    }
    const entityId =
      typeof body.entityId === "string" && body.entityId
        ? body.entityId
        : null;
    const direction = body.direction === "inbound" ? "inbound" : "outbound";
    const fromNumber =
      typeof body.fromNumber === "string" && body.fromNumber.trim()
        ? body.fromNumber.trim()
        : null;
    const tenantId = req.ctx.tenantId;
    const placed = await provider.placeCall({
      toNumber,
      fromNumber: fromNumber ?? undefined,
      entityId: entityId ?? undefined,
    });
    const call = await withTenant(pool, tenantId, async (db) => {
      if (entityId) {
        const entity = await getEntity(db, tenantId, entityId);
        if (!entity) {
          throw Object.assign(new Error("linked entity not found"), {
            statusCode: 404,
          });
        }
      }
      return createCall(db, {
        tenantId,
        entityId,
        direction,
        provider: providerName,
        providerRef: placed.providerRef,
        fromNumber,
        toNumber,
      });
    });
    return reply.status(201).send({ call });
  });

  app.get("/api/v1/calls", async (req) => {
    const tenantId = req.ctx.tenantId;
    const q = req.query as {
      limit?: string;
      offset?: string;
      status?: string;
      entityId?: string;
    };
    const limit = Math.min(200, Math.max(1, Number(q.limit ?? 50) || 50));
    const offset = Math.max(0, Number(q.offset ?? 0) || 0);
    const validStatuses: CallStatus[] = [
      "ringing",
      "ongoing",
      "completed",
      "missed",
      "failed",
    ];
    const statuses = (q.status ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter((s): s is CallStatus =>
        validStatuses.includes(s as CallStatus),
      );
    return withTenant(pool, tenantId, async (db) => {
      const { calls, total } = await listCalls(db, tenantId, {
        limit,
        offset,
        statuses: statuses.length ? statuses : undefined,
        entityId: q.entityId || undefined,
      });
      const entityIds = [
        ...new Set(
          calls
            .map((c) => c.entityId)
            .filter((v): v is string => Boolean(v)),
        ),
      ];
      const names = new Map<string, string>();
      if (entityIds.length) {
        const res = await db.query<{ id: string; name: string | null }>(
          "SELECT id, name FROM entities WHERE tenant_id = $1 AND id = ANY($2::uuid[])",
          [tenantId, entityIds],
        );
        for (const r of res.rows) names.set(r.id, r.name ?? r.id);
      }
      const ownerEmailOf = new Map<string, string | null>();
      if (entityIds.length) {
        const accountFieldMap = await currentFieldsForType(db, tenantId, "account", ["ownerId"]);
        const usersRes = await db.query<{ id: string; email: string }>(
          `SELECT id, email FROM users WHERE tenant_id = $1`,
          [tenantId],
        );
        const userEmail = new Map(usersRes.rows.map((r) => [r.id, r.email]));
        for (const entityId of entityIds) {
          const ownerId = accountFieldMap.get(entityId)?.get("ownerId");
          ownerEmailOf.set(
            entityId,
            typeof ownerId === "string" ? (userEmail.get(ownerId) ?? null) : null,
          );
        }
      }
      return {
        calls: calls.map((c) => ({
          ...c,
          entityName: c.entityId ? (names.get(c.entityId) ?? null) : null,
          ownerEmail: c.entityId ? (ownerEmailOf.get(c.entityId) ?? null) : null,
        })),
        total,
        limit,
        offset,
      };
    });
  });

  app.get("/api/v1/calls/:id/context", async (req, reply) => {
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "invalid call id" });
    }
    const tenantId = req.ctx.tenantId;
    const context = await withTenant(pool, tenantId, async (db) => {
      const call = await getCall(db, tenantId, id);
      if (!call) return null;
      let entity: { id: string; type: string; name: string | null } | null =
        null;
      let fields: Record<string, unknown> = {};
      let accountId: string | null = null;
      if (call.entityId) {
        const found = await getEntity(db, tenantId, call.entityId);
        if (found) {
          entity = {
            id: found.id,
            type: found.entityType,
            name: found.name,
          };
          const current = await listCurrentFields(db, tenantId, found.id);
          for (const f of current) fields[f.field] = f.value;
          accountId =
            found.entityType === "account"
              ? found.id
              : typeof fields.accountId === "string"
                ? fields.accountId
                : null;
        }
      }
      let activities: { id: string; title: string; at: string }[] = [];
      if (accountId) {
        const all = await listEntities(db, tenantId, "activity");
        const byId = await currentFieldsForType(db, tenantId, "activity");
        const matched: { id: string; title: string; at: string; createdAt: string }[] = [];
        for (const a of all) {
          const fmap = byId.get(a.id);
          if (!fmap || fmap.get("accountId") !== accountId) continue;
          const subj = fmap.get("subject") ?? fmap.get("summary");
          const when = fmap.get("receivedAt") ?? fmap.get("startAt");
          matched.push({
            id: a.id,
            title: typeof subj === "string" ? subj : (a.name ?? "Activity"),
            at: typeof when === "string" ? when : a.createdAt,
            createdAt: a.createdAt,
          });
        }
        matched.sort((x, y) => y.createdAt.localeCompare(x.createdAt));
        activities = matched.slice(0, 5);
      }
      return { call, entity, fields, activities };
    });
    if (!context) {
      return reply
        .status(404)
        .send({ error: "not_found", message: "call not found" });
    }
    return context;
  });

  app.post("/api/v1/calls/:id/complete", async (req, reply) => {
    requireWriter(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "invalid call id" });
    }
    const body = (req.body ?? {}) as {
      durationSec?: unknown;
      recordingUrl?: unknown;
      transcript?: unknown;
    };
    const tenantId = req.ctx.tenantId;
    const updated = await withTenant(pool, tenantId, async (db) => {
      const call = await getCall(db, tenantId, id);
      if (!call) return null;
      if (
        call.status === "completed" ||
        call.status === "missed" ||
        call.status === "failed"
      ) {
        return call;
      }
      const durationSec =
        typeof body.durationSec === "number"
          ? body.durationSec
          : Math.max(
              0,
              Math.floor(
                (Date.now() - new Date(call.startedAt).getTime()) / 1000,
              ),
            );
      return updateCallProgress(db, tenantId, id, {
        status: "completed",
        durationSec,
        recordingUrl:
          typeof body.recordingUrl === "string" ? body.recordingUrl : null,
        transcript:
          typeof body.transcript === "string" ? body.transcript : null,
      });
    });
    if (!updated) {
      return reply
        .status(404)
        .send({ error: "not_found", message: "call not found" });
    }
    return { call: updated };
  });

  app.post("/api/v1/webhooks/telephony/:provider", async (req, reply) => {
    const { provider: providerName } = req.params as { provider: string };
    const provider = telephonyProviders[providerName];
    if (!provider) {
      return reply.status(404).send({
        error: "not_found",
        message: `unknown telephony provider: ${providerName}`,
      });
    }
    const rawBody =
      (req as FastifyRequest & { rawBody?: string }).rawBody ??
      JSON.stringify(req.body ?? {});
    const signature =
      providerName === "twilio"
        ? req.headers["x-twilio-signature"]
        : undefined;
    let event;
    try {
      event = provider.parseWebhook(
        rawBody,
        typeof signature === "string" ? signature : undefined,
      );
    } catch (err) {
      return reply.status(400).send({
        error: "bad_request",
        message: err instanceof Error ? err.message : "invalid webhook",
      });
    }
    const call = await getCallByProviderRef(
      adminPool,
      providerName,
      event.providerRef,
    );
    if (!call) {
      return reply
        .status(404)
        .send({ error: "not_found", message: "call not found" });
    }
    const statusMap: Record<string, CallStatus> = {
      "call.ringing": "ringing",
      "call.ongoing": "ongoing",
      "call.completed": "completed",
      "call.missed": "missed",
      "call.failed": "failed",
    };
    const tenantId = call.tenantId;
    const updated = await withTenant(pool, tenantId, async (db) => {
      const current = await getCall(db, tenantId, call.id);
      if (!current) return null;
      const terminal = ["completed", "missed", "failed"];
      if (terminal.includes(current.status)) return current;
      return updateCallProgress(db, tenantId, current.id, {
        status: statusMap[event.type] ?? "failed",
        durationSec: event.durationSec ?? null,
        recordingUrl: event.recordingUrl ?? null,
        transcript: event.transcript ?? null,
      });
    });
    return {
      ok: true,
      callId: call.id,
      status: updated?.status ?? call.status,
    };
  });

  // ---- Comms: campaigns -------------------------------------------------------
  app.post("/api/v1/campaigns", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as {
      name?: unknown;
      subject?: unknown;
      bodyText?: unknown;
      recipientEmails?: unknown;
      channel?: unknown;
      sendRatePerMinute?: unknown;
    };
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const subject =
      typeof body.subject === "string" ? body.subject.trim() : "";
    const bodyText =
      typeof body.bodyText === "string" ? body.bodyText : "";
    const channel =
      typeof body.channel === "string" && body.channel.trim()
        ? body.channel.trim()
        : null;
    const emails = Array.isArray(body.recipientEmails)
      ? [
          ...new Set(
            body.recipientEmails
              .filter(
                (e): e is string =>
                  typeof e === "string" && e.includes("@"),
              )
              .map((e) => e.trim().toLowerCase()),
          ),
        ]
      : [];
    if (!name || !subject || !bodyText || emails.length === 0) {
      return reply.status(400).send({
        error: "bad_request",
        message: "name, subject, bodyText, and at least one valid recipient email are required",
      });
    }
    const guarded = guardText(`${subject}\n${bodyText}`);
    if (!guarded.allowed) {
      const kinds = [...new Set(guarded.violations.map((v) => v.type))].join(", ");
      return reply.status(400).send({
        error: "bad_request",
        message: `guardrail blocked campaign content: ${kinds}`,
      });
    }
    const sendRatePerMinute =
      body.sendRatePerMinute === undefined || body.sendRatePerMinute === null
        ? null
        : typeof body.sendRatePerMinute === "number" && Number.isInteger(body.sendRatePerMinute) && body.sendRatePerMinute >= 1 && body.sendRatePerMinute <= 100000
          ? body.sendRatePerMinute
          : undefined;
    if (sendRatePerMinute === undefined) {
      return reply.status(400).send({
        error: "bad_request",
        message: "sendRatePerMinute must be a positive integer when provided",
      });
    }
    const tenantId = req.ctx.tenantId;
    const campaign = await withTenant(pool, tenantId, async (db) => {
      const created = await createCampaign(db, {
        tenantId,
        name,
        subject,
        bodyText,
        channel,
        createdBy: req.ctx.userId ?? null,
        sendRatePerMinute,
      });
      const optoutsRes = await db.query<{ email: string }>(
        `SELECT email FROM email_optouts WHERE tenant_id = $1`,
        [tenantId],
      );
      const optedOut = new Set(optoutsRes.rows.map((r) => r.email));
      for (const email of emails) {
        if (optedOut.has(email)) continue;
        const local = email.split("@")[0] ?? email;
        const personalized = bodyText
          .split("{{email}}")
          .join(email)
          .split("{{name}}")
          .join(local) +
          "\n\nUnsubscribe: " +
          (process.env.PUBLIC_BASE_URL ?? "http://localhost:" + (process.env.PORT ?? "3000")) +
          "/unsubscribe?p=" +
          encodeURIComponent(unsubPayload(tenantId, email));
        const action = await createAction(db, {
          tenantId,
          type: "send_email",
          payload: { to: email, subject, bodyText: personalized, campaignId: created.id },
        });
        await addCampaignRecipient(db, {
          tenantId,
          campaignId: created.id,
          actionId: action.id,
          contactEmail: email,
        });
      }
      return created;
    });
    return reply.status(201).send({ campaign });
  });

  app.get("/api/v1/campaigns", async (req) => {
    const campaigns = await withTenant(pool, req.ctx.tenantId, (db) =>
      listCampaigns(db, req.ctx.tenantId),
    );
    return { campaigns };
  });

  app.get("/api/v1/campaigns/overview", async (req) => {
    const tenantId = req.ctx.tenantId;
    return withTenant(pool, tenantId, async (db) => {
      const [campaigns, usersRes, personFields, deals, dealFields, recipientRes, outcomeRes, suggestionRes] =
        await Promise.all([
          listCampaigns(db, tenantId),
          db.query<{ id: string; email: string }>(
            `SELECT id, email FROM users WHERE tenant_id = $1`,
            [tenantId],
          ),
          currentFieldsForType(db, tenantId, "person", ["email", "accountId", "name", "title"]),
          listEntities(db, tenantId, "deal"),
          currentFieldsForType(db, tenantId, "deal"),
          db.query<{ campaign_id: string; contact_email: string }>(
            `SELECT campaign_id, contact_email FROM campaign_recipients WHERE tenant_id = $1`,
            [tenantId],
          ),
          db.query<{ campaign_id: string; replied: string; attributed: string }>(
            `SELECT cr.campaign_id,
                    count(*) FILTER (WHERE o.result = 'replied')::text AS replied,
                    count(*) FILTER (WHERE o.id IS NOT NULL)::text AS attributed
             FROM campaign_recipients cr
             LEFT JOIN outcomes o ON o.action_id = cr.action_id
             WHERE cr.tenant_id = $1
             GROUP BY 1`,
            [tenantId],
          ),
          db.query<{ deal_id: string; reason: string; action_type: string; computed_at: string }>(
            `SELECT DISTINCT ON (deal_id) deal_id, reason, action_type, computed_at::text
             FROM inbox_suggestions
             WHERE tenant_id = $1
             ORDER BY deal_id, score DESC`,
            [tenantId],
          ),
        ]);
      const userEmail = new Map(usersRes.rows.map((r) => [r.id, r.email]));
      const emailToAccount = new Map<string, string>();
      for (const [, f] of personFields) {
        const email = f.get("email");
        const accountId = f.get("accountId");
        if (typeof email === "string" && typeof accountId === "string") {
          emailToAccount.set(email.toLowerCase(), accountId);
        }
      }
      const openByAccount = new Map<string, number>();
      for (const deal of deals) {
        const f = dealFields.get(deal.id);
        if (!f) continue;
        if (f.get("stage") === "closed") continue;
        const accountId = f.get("accountId");
        if (typeof accountId !== "string") continue;
        openByAccount.set(
          accountId,
          (openByAccount.get(accountId) ?? 0) + (Number(f.get("amountUsd") ?? 0) || 0),
        );
      }
      const campaignAccounts = new Map<string, Set<string>>();
      for (const r of recipientRes.rows) {
        const accountId = emailToAccount.get(r.contact_email.toLowerCase());
        if (!accountId) continue;
        const set = campaignAccounts.get(r.campaign_id) ?? new Set<string>();
        set.add(accountId);
        campaignAccounts.set(r.campaign_id, set);
      }
      const outcomesByCampaign = new Map(
        outcomeRes.rows.map((r) => [
          r.campaign_id,
          { replied: Number(r.replied), attributed: Number(r.attributed) },
        ]),
      );
      const enriched = campaigns.map((c) => {
        const accountsTouched = campaignAccounts.get(c.id) ?? new Set<string>();
        let pipelineUsd = 0;
        for (const accountId of accountsTouched) {
          pipelineUsd += openByAccount.get(accountId) ?? 0;
        }
        const outcome = outcomesByCampaign.get(c.id) ?? { replied: 0, attributed: 0 };
        return {
          id: c.id,
          name: c.name,
          subject: c.subject,
          status: c.status,
          channel: c.channel,
          ownerEmail: c.createdBy ? (userEmail.get(c.createdBy) ?? null) : null,
          recipients: c.recipientCount,
          executed: c.executedCount,
          accountsTouched: accountsTouched.size,
          replyRate: outcome.attributed
            ? outcome.replied / outcome.attributed
            : null,
          pipelineUsd,
        };
      });
      const statusCounts: Record<string, number> = {
        proposed: 0,
        executed: 0,
        cancelled: 0,
      };
      for (const c of enriched) statusCounts[c.status] = (statusCounts[c.status] ?? 0) + 1;
      const attributionMap = new Map<string, { campaigns: number; pipelineUsd: number }>();
      for (const c of enriched) {
        const key = c.channel || "No channel";
        const agg = attributionMap.get(key) ?? { campaigns: 0, pipelineUsd: 0 };
        agg.campaigns += 1;
        agg.pipelineUsd += c.pipelineUsd;
        attributionMap.set(key, agg);
      }
      const totalReplied = [...outcomesByCampaign.values()].reduce((s, o) => s + o.replied, 0);
      const totalAttributed = [...outcomesByCampaign.values()].reduce((s, o) => s + o.attributed, 0);
      const dealNames = new Map(deals.map((d) => [d.id, d.name]));
      const signals = suggestionRes.rows
        .sort((a, b) => b.computed_at.localeCompare(a.computed_at))
        .slice(0, 3)
        .map((s) => ({
          dealId: s.deal_id,
          dealName: dealNames.get(s.deal_id) ?? s.deal_id,
          actionType: s.action_type,
          reason: s.reason,
          at: s.computed_at,
        }));
      return {
        campaigns: enriched,
        statusCounts,
        kpis: {
          totalCampaigns: enriched.length,
          pipelineInfluencedUsd: enriched.reduce((s, c) => s + c.pipelineUsd, 0),
          avgReplyRate: totalAttributed ? totalReplied / totalAttributed : null,
          recipientsReached: enriched.reduce((s, c) => s + c.recipients, 0),
        },
        attribution: [...attributionMap.entries()]
          .map(([channel, a]) => ({ channel, ...a }))
          .sort((a, b) => b.pipelineUsd - a.pipelineUsd),
        signals,
      };
    });
  });

  app.get("/api/v1/campaigns/:id/detail", async (req, reply) => {
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "invalid campaign id" });
    }
    const tenantId = req.ctx.tenantId;
    const detail = await withTenant(pool, tenantId, async (db) => {
      const campaign = await getCampaign(db, tenantId, id);
      if (!campaign) return null;
      const [recipientRes, personFields, accounts, deals, dealFields, usersRes, eventsRes, latestEventRes] =
        await Promise.all([
          db.query<{
            contact_email: string;
            action_status: string | null;
            executed_at: string | null;
            result: string | null;
          }>(
            `SELECT cr.contact_email, a.status AS action_status,
                    a.executed_at::text, o.result
             FROM campaign_recipients cr
             LEFT JOIN actions a ON a.id = cr.action_id
             LEFT JOIN outcomes o ON o.action_id = cr.action_id
             WHERE cr.tenant_id = $1 AND cr.campaign_id = $2
             ORDER BY cr.created_at`,
            [tenantId, id],
          ),
          currentFieldsForType(db, tenantId, "person", ["email", "accountId", "name", "title"]),
          listEntities(db, tenantId, "account"),
          listEntities(db, tenantId, "deal"),
          currentFieldsForType(db, tenantId, "deal"),
          db.query<{ id: string; email: string }>(
            `SELECT id, email FROM users WHERE tenant_id = $1`,
            [tenantId],
          ),
          db.query<{ event: string; n: string }>(
            `SELECT event, count(*)::text AS n FROM campaign_events
             WHERE tenant_id = $1 AND campaign_id = $2 GROUP BY event`,
            [tenantId, id],
          ),
          db.query<{ contact_email: string; event: string }>(
            `SELECT DISTINCT ON (contact_email) contact_email, event
             FROM campaign_events WHERE tenant_id = $1 AND campaign_id = $2
             ORDER BY contact_email, occurred_at DESC`,
            [tenantId, id],
          ),
        ]);
      const userEmail = new Map(usersRes.rows.map((r) => [r.id, r.email]));
      const engagement: Record<string, number> = {};
      for (const row of eventsRes.rows) engagement[row.event] = Number(row.n);
      const latestEventByEmail = new Map(
        latestEventRes.rows.map((r) => [r.contact_email.toLowerCase(), r.event]),
      );
      const accountNames = new Map(accounts.map((a) => [a.id, a.name]));
      const personByEmail = new Map<
        string,
        {
          id: string;
          name: string | null;
          title: string | null;
          accountId: string | null;
        }
      >();
      for (const [personId, f] of personFields) {
        const email = f.get("email");
        if (typeof email !== "string") continue;
        personByEmail.set(email.toLowerCase(), {
          id: personId,
          name: typeof f.get("name") === "string" ? (f.get("name") as string) : null,
          title: typeof f.get("title") === "string" ? (f.get("title") as string) : null,
          accountId:
            typeof f.get("accountId") === "string"
              ? (f.get("accountId") as string)
              : null,
        });
      }
      const touchedAccounts = new Set<string>();
      const recipients = recipientRes.rows.map((r) => {
        const person = personByEmail.get(r.contact_email.toLowerCase()) ?? null;
        if (person?.accountId) touchedAccounts.add(person.accountId);
        return {
          email: r.contact_email,
          person: person
            ? { id: person.id, name: person.name, title: person.title }
            : null,
          accountId: person?.accountId ?? null,
          accountName: person?.accountId
            ? (accountNames.get(person.accountId) ?? null)
            : null,
          actionStatus: r.action_status,
          outcome: r.result,
          executedAt: r.executed_at,
          engagement: latestEventByEmail.get(r.contact_email.toLowerCase()) ?? null,
        };
      });
      const opportunities = [];
      for (const deal of deals) {
        const f = dealFields.get(deal.id);
        if (!f) continue;
        const accountId = f.get("accountId");
        if (typeof accountId !== "string" || !touchedAccounts.has(accountId)) {
          continue;
        }
        if (f.get("stage") === "closed") continue;
        opportunities.push({
          id: deal.id,
          accountName: accountNames.get(accountId) ?? null,
          dealName: deal.name,
          amountUsd:
            typeof f.get("amountUsd") === "number"
              ? (f.get("amountUsd") as number)
              : null,
          stage:
            typeof f.get("stage") === "string"
              ? (f.get("stage") as string)
              : null,
        });
      }
      opportunities.sort((a, b) => (b.amountUsd ?? 0) - (a.amountUsd ?? 0));
      const sent = recipients.filter((r) => r.actionStatus === "executed").length;
      const replied = recipients.filter(
        (r) => r.outcome === "replied" || r.outcome === "won",
      ).length;
      const outcomeCounts: Record<string, number> = {};
      for (const r of recipients) {
        if (r.outcome) outcomeCounts[r.outcome] = (outcomeCounts[r.outcome] ?? 0) + 1;
      }
      return {
        campaign: {
          ...campaign,
          ownerEmail: campaign.createdBy
            ? (userEmail.get(campaign.createdBy) ?? null)
            : null,
        },
        recipients,
        opportunities: opportunities.slice(0, 8),
        kpis: {
          enrolled: recipients.length,
          sent,
          replied,
          pipelineUsd: opportunities.reduce((s, o) => s + (o.amountUsd ?? 0), 0),
          accountsTouched: touchedAccounts.size,
        },
        outcomeCounts,
        engagement,
        guardrails: {
          pending: recipients.filter((r) => r.actionStatus === "proposed").length,
          needsApproval: campaign.status === "proposed",
          attributionModel: "Account touch (email → person → account)",
        },
      };
    });
    if (!detail) {
      return reply
        .status(404)
        .send({ error: "not_found", message: "campaign not found" });
    }
    return detail;
  });

  app.post("/api/v1/campaigns/:id/approve", async (req, reply) => {
    requireApprover(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "invalid campaign id" });
    }
    const tenantId = req.ctx.tenantId;
    const result = await withTenant(pool, tenantId, async (db) => {
      const campaign = await getCampaign(db, tenantId, id);
      if (!campaign) {
        throw Object.assign(new Error("campaign not found"), {
          statusCode: 404,
        });
      }
      if (campaign.status !== "proposed") {
        throw Object.assign(
          new Error(`campaign cannot be approved from status ${campaign.status}`),
          { statusCode: 409 },
        );
      }
      const recipients = await listCampaignRecipients(db, tenantId, id);
      const rate = campaign.sendRatePerMinute;
      let sentInLastMinute = 0;
      if (rate !== null) {
        const countRes = await db.query<{ n: string }>(
          `SELECT count(*)::text AS n
           FROM campaign_recipients r
           JOIN actions a ON a.id = r.action_id
           WHERE r.tenant_id = $1 AND r.campaign_id = $2
             AND a.status = 'executed' AND a.executed_at > now() - interval '60 seconds'`,
          [tenantId, id],
        );
        sentInLastMinute = Number(countRes.rows[0]?.n ?? 0);
      }
      let sent = 0;
      let failed = 0;
      let throttled = false;
      let remaining = 0;
      for (const r of recipients) {
        if (!r.actionId) continue;
        const actionRow = await db.query<{ status: string }>(
          "SELECT status FROM actions WHERE tenant_id = $1 AND id = $2",
          [tenantId, r.actionId],
        );
        const actionStatus = actionRow.rows[0]?.status;
        if (actionStatus === "executed") continue;
        if (rate !== null && sentInLastMinute + sent >= rate) {
          throttled = true;
          remaining += 1;
          continue;
        }
        try {
          await executeAction(db, actorOf(req), tenantId, r.actionId, executorDeps);
          sent++;
        } catch {
          failed++;
        }
      }
      const campaignNow = throttled ? await getCampaign(db, tenantId, id) : await setCampaignStatus(db, tenantId, id, "executed");
      return { campaign: campaignNow, sent, failed, throttled, remaining };
    });
    return result;
  });

  app.post("/api/v1/campaigns/:id/cancel", async (req, reply) => {
    requireApprover(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply
        .status(400)
        .send({ error: "bad_request", message: "invalid campaign id" });
    }
    const tenantId = req.ctx.tenantId;
    const campaign = await withTenant(pool, tenantId, async (db) => {
      const existing = await getCampaign(db, tenantId, id);
      if (!existing) return null;
      const recipients = await listCampaignRecipients(db, tenantId, id);
      for (const r of recipients) {
        if (r.actionId) {
          await setActionStatus(db, tenantId, r.actionId, "rejected");
        }
      }
      return setCampaignStatus(db, tenantId, id, "cancelled");
    });
    if (!campaign) {
      return reply
        .status(404)
        .send({ error: "not_found", message: "campaign not found" });
    }
    return { campaign };
  });

  // ── Report builder + forecast ──────────────────────────────────────────────
  const REPORT_ENTITIES = ["deal", "account", "person", "activity"] as const;
  const REPORT_OPS = ["eq", "gte", "lte", "contains"] as const;

  function parseReportDefinition(raw: unknown): ReportDefinition | null {
    if (!raw || typeof raw !== "object") return null;
    const b = raw as Record<string, unknown>;
    const entity = typeof b.entity === "string" ? b.entity : "";
    const groupBy = typeof b.groupBy === "string" ? b.groupBy.trim() : "";
    if (!(REPORT_ENTITIES as readonly string[]).includes(entity) || !groupBy) return null;
    const def: ReportDefinition = { entity, groupBy };
    if (typeof b.groupBy2 === "string" && b.groupBy2.trim()) {
      def.groupBy2 = b.groupBy2.trim();
    }
    if (typeof b.filterField === "string" && b.filterField.trim()) {
      def.filterField = b.filterField.trim();
    }
    if (
      typeof b.filterOp === "string" &&
      (REPORT_OPS as readonly string[]).includes(b.filterOp)
    ) {
      def.filterOp = b.filterOp;
    }
    if (
      typeof b.filterValue === "string" ||
      typeof b.filterValue === "number" ||
      typeof b.filterValue === "boolean"
    ) {
      def.filterValue = b.filterValue;
    }
    return def;
  }

  function matchesReportFilter(
    value: unknown,
    op: string,
    filterValue: string | number | boolean,
  ): boolean {
    if (op === "contains") return String(value ?? "").includes(String(filterValue));
    if (op === "gte" || op === "lte") {
      const a = typeof value === "number" ? value : Number(value);
      const b = typeof filterValue === "number" ? filterValue : Number(filterValue);
      if (Number.isNaN(a) || Number.isNaN(b)) return false;
      return op === "gte" ? a >= b : a <= b;
    }
    return String(value ?? "").toLowerCase() === String(filterValue).toLowerCase();
  }

  async function loadFieldsByEntity(
    db: Queryable,
    tenantId: string,
    entityIds: string[],
  ): Promise<Map<string, Map<string, unknown>>> {
    const out = new Map<string, Map<string, unknown>>();
    for (const id of entityIds) out.set(id, new Map());
    if (entityIds.length === 0) return out;
    const res = await db.query<{ entity_id: string; field: string; value: unknown }>(
      `SELECT ef.entity_id, ef.field, ef.value
       FROM entity_fields ef
       WHERE ef.tenant_id = $1 AND ef.entity_id = ANY($2::uuid[])
         AND NOT EXISTS (
           SELECT 1 FROM entity_fields newer
           WHERE newer.tenant_id = ef.tenant_id
             AND newer.entity_id = ef.entity_id
             AND newer.field = ef.field
             AND newer.supersedes = ef.id
         )
       ORDER BY ef.entity_id, ef.field`,
      [tenantId, entityIds],
    );
    for (const row of res.rows) out.get(row.entity_id)?.set(row.field, row.value);
    return out;
  }

  app.post<{ Body: unknown }>("/api/v1/reports/build", async (req, reply) => {
    const def = parseReportDefinition(req.body);
    if (!def) {
      return reply.status(400).send({
        error: "bad_request",
        message:
          "entity must be deal|account|person|activity and groupBy is required",
      });
    }
    const tenantId = req.ctx.tenantId;
    const rows = await withTenant(pool, tenantId, async (db) => {
      const entities = await listEntities(
        db,
        tenantId,
        def.entity as "deal" | "account" | "person" | "activity",
      );
      const fieldsByEntity = await loadFieldsByEntity(
        db,
        tenantId,
        entities.map((e) => e.id),
      );
      const groups = new Map<
        string,
        { group: string; count: number; sumAmountUsd: number }
      >();
      for (const e of entities) {
        const fields = fieldsByEntity.get(e.id) ?? new Map();
        if (def.filterField) {
          const op = def.filterOp ?? "eq";
          if (!matchesReportFilter(fields.get(def.filterField), op, def.filterValue ?? "")) {
            continue;
          }
        }
        const key = String(fields.get(def.groupBy) ?? "(none)") +
          (def.groupBy2 ? " · " + String(fields.get(def.groupBy2) ?? "(none)") : "");
        const g = groups.get(key) ?? { group: key, count: 0, sumAmountUsd: 0 };
        g.count += 1;
        const amt = fields.get("amountUsd");
        if (typeof amt === "number") g.sumAmountUsd += amt;
        groups.set(key, g);
      }
      return [...groups.values()]
        .map((g) => ({
          group: g.group,
          count: g.count,
          sumAmountUsd: Math.round(g.sumAmountUsd * 100) / 100,
        }))
        .sort((a, b) => b.count - a.count);
    });
    return { entity: def.entity, groupBy: def.groupBy, rows };
  });

  app.get("/api/v1/forecast", async (req) => {
    const q = req.query as { horizonDays?: string };
    const horizonDays = Math.min(
      365,
      Math.max(30, Number(q.horizonDays ?? 90) || 90),
    );
    const tenantId = req.ctx.tenantId;
    const data = await withTenant(pool, tenantId, async (db) => {
      const deals = await listEntities(db, tenantId, "deal");
      const fieldsByEntity = await loadFieldsByEntity(
        db,
        tenantId,
        deals.map((d) => d.id),
      );
      const now = new Date();
      const horizonEnd = new Date(now.getTime() + horizonDays * 86400000);
      const buckets = new Map<
        string,
        {
          month: string;
          deals: number;
          expectedValueUsd: number;
          pipelineValueUsd: number;
        }
      >();
      let openDeals = 0;
      let totalExpected = 0;
      for (const d of deals) {
        const fields = fieldsByEntity.get(d.id) ?? new Map();
        const stage = String(fields.get("stage") ?? "");
        if (stage === "closed" || stage === "lost") continue;
        openDeals += 1;
        const amount =
          typeof fields.get("amountUsd") === "number"
            ? (fields.get("amountUsd") as number)
            : 0;
        const daysSinceReply =
          typeof fields.get("daysSinceReply") === "number"
            ? (fields.get("daysSinceReply") as number)
            : 0;
        const activitiesLast14d =
          typeof fields.get("activitiesLast14d") === "number"
            ? (fields.get("activitiesLast14d") as number)
            : 2;
        const ctx: Parameters<typeof scoreDeal>[0] = {
          stage,
          amountUsd: amount,
          daysSinceActivity: daysSinceReply,
          activitiesLast14d,
          hasChampion: fields.get("hasChampion") === true || fields.get("hasChampion") === "true",
          competitorMentioned:
            fields.get("competitorMentioned") === true ||
            fields.get("competitorMentioned") === "true",
          replies:
            typeof fields.get("replies") === "number"
              ? (fields.get("replies") as number)
              : 0,
        };
        const closeDate = expectedCloseDate(d, fields, now);
        if (closeDate > horizonEnd) continue;
        const month = `${closeDate.getFullYear()}-${String(closeDate.getMonth() + 1).padStart(2, "0")}`;
        const b = buckets.get(month) ?? {
          month,
          deals: 0,
          expectedValueUsd: 0,
          pipelineValueUsd: 0,
        };
        const expected = amount * scoreDeal(ctx).winProbability;
        b.deals += 1;
        b.expectedValueUsd += expected;
        b.pipelineValueUsd += amount;
        totalExpected += expected;
        buckets.set(month, b);
      }
      const sorted = [...buckets.values()]
        .sort((a, b) => a.month.localeCompare(b.month))
        .map((b) => ({
          ...b,
          expectedValueUsd: Math.round(b.expectedValueUsd),
          pipelineValueUsd: Math.round(b.pipelineValueUsd),
        }));
      return {
        buckets: sorted,
        totalExpectedUsd: Math.round(totalExpected),
        openDeals,
        horizonDays,
      };
    });
    return data;
  });

  app.post<{ Body: { name?: unknown; definition?: unknown } }>(
    "/api/v1/reports/saved",
    async (req, reply) => {
      const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
      const def = parseReportDefinition(req.body?.definition);
      if (!name || !def) {
        return reply.status(400).send({
          error: "bad_request",
          message:
            "name and a valid definition {entity, groupBy, filterField?, filterOp?, filterValue?} are required",
        });
      }
      const tenantId = req.ctx.tenantId;
      const userId = req.ctx.userId;
      if (!userId) {
        return reply
          .status(400)
          .send({ error: "bad_request", message: "user context required" });
      }
      const report = await withTenant(pool, tenantId, (db) =>
        createSavedReport(db, { tenantId, userId, name, definition: def }),
      );
      return reply.status(201).send({ report });
    },
  );

  app.get("/api/v1/reports/saved", async (req) => {
    const tenantId = req.ctx.tenantId;
    const reports = await withTenant(pool, tenantId, (db) =>
      listSavedReports(db, tenantId, req.ctx.userId ?? ""),
    );
    return { reports };
  });

  app.delete<{ Params: { id: string } }>(
    "/api/v1/reports/saved/:id",
    async (req, reply) => {
      const { id } = req.params;
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
        return reply.status(400).send({
          error: "bad_request",
          message: "invalid report id",
        });
      }
      const tenantId = req.ctx.tenantId;
      const deleted = await withTenant(pool, tenantId, (db) =>
        deleteSavedReport(db, tenantId, req.ctx.userId ?? "", id),
      );
      if (!deleted) {
        return reply
          .status(404)
          .send({ error: "not_found", message: "saved report not found" });
      }
      return { deleted: true };
    },
  );

  /* ================= V2: auto-capture ================= */

  app.post("/api/v1/capture/ingest", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as {
      sourceType?: unknown;
      sourceId?: unknown;
      text?: unknown;
      entityId?: unknown;
      subject?: unknown;
      occurredAt?: unknown;
    };
    const sourceType = body.sourceType;
    const sourceId = typeof body.sourceId === "string" ? body.sourceId.trim() : "";
    const text = typeof body.text === "string" ? body.text.trim() : "";
    const entityId = typeof body.entityId === "string" ? body.entityId : "";
    if (
      sourceType !== "email" &&
      sourceType !== "call" &&
      sourceType !== "meeting"
    ) {
      return reply.status(400).send({
        error: "bad_request",
        message: "sourceType must be email, call, or meeting",
      });
    }
    if (!sourceId || !text) {
      return reply.status(400).send({
        error: "bad_request",
        message: "sourceId and text are required",
      });
    }
    if (!TenantId.safeParse(entityId).success) {
      return reply.status(400).send({
        error: "bad_request",
        message: "entityId (uuid) is required",
      });
    }
    const occurredAt =
      typeof body.occurredAt === "string" && !Number.isNaN(new Date(body.occurredAt).getTime())
        ? new Date(body.occurredAt)
        : new Date();
    const tenantId = req.ctx.tenantId;
    const result = await withTenant(pool, tenantId, async (db) => {
      const entity = await getEntity(db, tenantId, entityId);
      if (!entity) {
        throw Object.assign(new Error("entity not found"), { statusCode: 400 });
      }
      const sourceKey = `${sourceType}:${sourceId}`;
      const existingActivityId = await findEntityIdByFieldValue(
        db,
        tenantId,
        "activity",
        "sourceId",
        sourceKey,
      );
      let activityId = existingActivityId;
      if (!activityId) {
        const activity = await createEntity(db, {
          tenantId,
          entityType: "activity",
          name: ((typeof body.subject === "string" && body.subject.trim()) || `${sourceType} capture`).slice(0, 120),
        });
        activityId = activity.id;
        const base = { tenantId, entityId: activity.id, sourceId: sourceKey, confidence: 1, model: "capture/ingest", promptVersion: "v2" };
        await setField(db, { ...base, field: "subject", value: activity.name });
        await setField(db, { ...base, field: "sourceId", value: sourceKey });
        await setField(db, { ...base, field: "sourceType", value: sourceType });
        await setField(db, { ...base, field: "receivedAt", value: occurredAt.toISOString() });
        if (entity.entityType === "deal") {
          await setField(db, { ...base, field: "dealId", value: entityId });
          const dealFields = await listCurrentFields(db, tenantId, entityId);
          const accountId = dealFields.find((f) => f.field === "accountId")?.value;
          if (typeof accountId === "string") {
            await setField(db, { ...base, field: "accountId", value: accountId });
          }
        } else if (entity.entityType === "account") {
          await setField(db, { ...base, field: "accountId", value: entityId });
        } else if (entity.entityType === "person") {
          await setField(db, { ...base, field: "contactId", value: entityId });
        }
        await appendEvent(db, {
          tenantId,
          type: `capture.${sourceType}`,
          payload: { sourceId, entityId, activityId },
          occurredAt,
          source: sourceType,
          idempotencyKey: `capture:event:${tenantId}:${sourceType}:${sourceId}`,
        });
      }

      const proposals = extractCaptureProposals(text, sourceType, occurredAt);
      const policyRes = await db.query<{
        capture_auto_apply_fields: string[] | null;
        capture_auto_apply_min_confidence: string | number | null;
      }>(
        "SELECT capture_auto_apply_fields, capture_auto_apply_min_confidence FROM tenants WHERE id = $1",
        [tenantId],
      );
      const autoApplyFields = new Set(policyRes.rows[0]?.capture_auto_apply_fields ?? []);
      const autoApplyMin =
        policyRes.rows[0]?.capture_auto_apply_min_confidence === null || policyRes.rows[0]?.capture_auto_apply_min_confidence === undefined
          ? 0.9
          : Number(policyRes.rows[0].capture_auto_apply_min_confidence);
      const createdSuggestions = [];
      let duplicates = 0;
      let skipped = 0;
      let autoApplied = 0;
      for (const proposal of proposals) {
        const guarded = guardText(`${proposal.field}: ${JSON.stringify(proposal.value)} ${proposal.evidence}`);
        if (!guarded.allowed) {
          skipped += 1;
          continue;
        }
        const { suggestion, created } = await createCaptureSuggestion(db, {
          tenantId,
          entityId,
          activityEntityId: activityId,
          sourceType: sourceType as CaptureSourceType,
          sourceId,
          field: proposal.field,
          proposedValue: proposal.value,
          confidence: proposal.confidence,
          evidence: proposal.evidence,
          model: "capture/heuristic",
          promptVersion: "v2",
          idempotencyKey: captureIdempotencyKey(tenantId, sourceType, sourceId, proposal.field),
        });
        if (created) {
          let finalSuggestion = suggestion;
          if (
            autoApplyFields.has(proposal.field) &&
            proposal.confidence >= autoApplyMin
          ) {
            const fieldRecord = await setField(db, {
              tenantId,
              entityId,
              field: proposal.field,
              value: proposal.value,
              sourceId: `capture:${sourceType}:${sourceId}`,
              confidence: proposal.confidence,
              model: "capture/heuristic",
              promptVersion: "v2",
            });
            await createCaptureApplication(db, {
              tenantId,
              suggestionId: suggestion.id,
              entityId,
              field: proposal.field,
              fieldRecordId: fieldRecord.id,
              appliedBy: `auto:${req.ctx.userId ?? "system"}`,
            });
            const decided = await decideCaptureSuggestion(db, tenantId, suggestion.id, {
              status: "applied",
              decidedBy: `auto:${req.ctx.userId ?? "system"}`,
              appliedFieldId: fieldRecord.id,
            });
            if (decided) finalSuggestion = decided;
            await recordAudit(db, {
              tenantId,
              actorId: req.ctx.userId,
              action: "capture.auto_applied",
              entityType: "capture_suggestion",
              entityId: suggestion.id,
              details: { field: proposal.field, entityId, confidence: proposal.confidence },
              ip: req.ip ?? null,
            });
            autoApplied += 1;
          }
          createdSuggestions.push(finalSuggestion);
        } else duplicates += 1;
      }
      return {
        activityId,
        dedupedActivity: existingActivityId !== null,
        suggestions: createdSuggestions,
        created: createdSuggestions.length,
        duplicates,
        skipped,
        autoApplied,
      };
    });
    return reply.status(201).send(result);
  });

  app.get("/api/v1/capture/suggestions", async (req, reply) => {
    const q = req.query as { status?: string; entityId?: string; limit?: string; offset?: string };
    const status = q.status ?? "pending";
    if (status !== "pending" && status !== "applied" && status !== "rejected" && status !== "all") {
      return reply.status(400).send({
        error: "bad_request",
        message: "status must be pending, applied, rejected, or all",
      });
    }
    if (q.entityId && !TenantId.safeParse(q.entityId).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid entityId" });
    }
    const limit = Math.min(200, Math.max(1, Number(q.limit ?? 50) || 50));
    const offset = Math.max(0, Number(q.offset ?? 0) || 0);
    const tenantId = req.ctx.tenantId;
    const suggestions = await withTenant(pool, tenantId, (db) =>
      listCaptureSuggestions(db, tenantId, {
        status: status === "all" ? undefined : (status as "pending"),
        entityId: q.entityId,
        limit,
        offset,
      }),
    );
    return { suggestions };
  });

  const decideCapture = async (
    req: FastifyRequest,
    reply: { status: (code: number) => { send: (body: unknown) => unknown } },
    decision: "applied" | "rejected",
  ) => {
    requireWriter(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid suggestion id" });
    }
    const tenantId = req.ctx.tenantId;
    const userId = req.ctx.userId;
    const result = await withTenant(pool, tenantId, async (db) => {
      const suggestion = await getCaptureSuggestion(db, tenantId, id);
      if (!suggestion) return { notFound: true as const };
      if (suggestion.status !== "pending") {
        return { conflict: suggestion.status };
      }
      let fieldRecordId: string | null = null;
      if (decision === "applied") {
        const fieldRecord = await setField(db, {
          tenantId,
          entityId: suggestion.entityId,
          field: suggestion.field,
          value: suggestion.proposedValue,
          sourceId: `capture:${suggestion.sourceType}:${suggestion.sourceId}`,
          confidence: suggestion.confidence ?? undefined,
          model: suggestion.model ?? "capture/heuristic",
          promptVersion: suggestion.promptVersion ?? "v2",
        });
        fieldRecordId = fieldRecord.id;
        await createCaptureApplication(db, {
          tenantId,
          suggestionId: suggestion.id,
          entityId: suggestion.entityId,
          field: suggestion.field,
          fieldRecordId,
          appliedBy: userId,
        });
      }
      const decided = await decideCaptureSuggestion(db, tenantId, id, {
        status: decision,
        decidedBy: userId,
        appliedFieldId: fieldRecordId,
      });
      await recordAudit(db, {
        tenantId,
        actorId: userId,
        action: decision === "applied" ? "capture.applied" : "capture.rejected",
        entityType: "capture_suggestion",
        entityId: id,
        details: {
          field: suggestion.field,
          entityId: suggestion.entityId,
          proposedValue: suggestion.proposedValue,
        },
        ip: req.ip ?? null,
      });
      return { suggestion: decided, appliedFieldId: fieldRecordId };
    });
    if ("notFound" in result && result.notFound) {
      return reply.status(404).send({ error: "not_found", message: "suggestion not found" });
    }
    if ("conflict" in result && result.conflict) {
      return reply
        .status(409)
        .send({ error: "conflict", message: `suggestion already ${result.conflict}` });
    }
    return { suggestion: result.suggestion, appliedFieldId: result.appliedFieldId };
  };

  app.post("/api/v1/capture/suggestions/:id/apply", async (req, reply) =>
    decideCapture(req, reply, "applied"),
  );
  app.post("/api/v1/capture/suggestions/:id/reject", async (req, reply) =>
    decideCapture(req, reply, "rejected"),
  );

  /* ================= V2: forecasting ================= */

  const forecastWindowFromQuery = (q: { period?: string; periodStart?: string }) => {
    const period = parsePeriod(q.period);
    const anchor =
      q.periodStart && /^\d{4}-\d{2}-\d{2}$/.test(q.periodStart)
        ? new Date(`${q.periodStart}T00:00:00Z`)
        : new Date();
    return periodWindow(period, anchor);
  };

  app.get("/api/v1/forecast/pipeline", async (req, reply) => {
    const q = req.query as { period?: string; periodStart?: string; ownerId?: string };
    if (q.periodStart && !/^\d{4}-\d{2}-\d{2}$/.test(q.periodStart)) {
      return reply.status(400).send({ error: "bad_request", message: "periodStart must be YYYY-MM-DD" });
    }
    const window = forecastWindowFromQuery(q);
    const tenantId = req.ctx.tenantId;
    const data = await withTenant(pool, tenantId, async (db) => {
      const { deals, userEmails } = await loadEnrichedDeals(db, tenantId);
      const filtered = q.ownerId ? deals.filter((d) => d.ownerId === q.ownerId) : deals;
      const summary = summarizePipeline(
        filtered.map((d) => ({
          stage: d.stage,
          amountUsd: d.amountUsd,
          ownerId: d.ownerId,
          closeDate: d.closeDate,
        })),
        window,
      );
      return {
        ...summary,
        byOwner: summary.byOwner.map((o) => ({
          ...o,
          email: o.ownerId ? (userEmails.get(o.ownerId) ?? null) : null,
        })),
      };
    });
    return {
      period: window.period,
      periodStart: window.periodStart,
      periodEnd: isoDate(window.endExclusive),
      label: window.label,
      probabilities: STAGE_PROBABILITIES,
      ...data,
    };
  });

  app.get("/api/v1/forecast/attainment", async (req, reply) => {
    const q = req.query as { period?: string; periodStart?: string };
    if (q.periodStart && !/^\d{4}-\d{2}-\d{2}$/.test(q.periodStart)) {
      return reply.status(400).send({ error: "bad_request", message: "periodStart must be YYYY-MM-DD" });
    }
    const window = forecastWindowFromQuery(q);
    const tenantId = req.ctx.tenantId;
    const data = await withTenant(pool, tenantId, async (db) => {
      const { deals, userEmails } = await loadEnrichedDeals(db, tenantId);
      const targets = await listQuotaTargets(db, tenantId, window.period, window.periodStart);
      const quotaByUser = new Map(targets.map((t) => [t.userId, t.quotaUsd]));
      const usersRes = await db.query<{ id: string; quota_usd: string | null }>(
        "SELECT id, quota_usd FROM users WHERE tenant_id = $1",
        [tenantId],
      );
      const fallbackQuota = new Map(
        usersRes.rows
          .filter((r) => r.quota_usd !== null)
          .map((r) => [r.id, Number(r.quota_usd)]),
      );
      const startMs = window.start.getTime();
      const endMs = window.endExclusive.getTime();
      const wonByOwner = new Map<string, { wonUsd: number; wonCount: number }>();
      for (const d of deals) {
        if (d.stage !== "closed") continue;
        const ms = d.closeDate.getTime();
        if (ms < startMs || ms >= endMs) continue;
        const key = d.ownerId ?? "";
        const agg = wonByOwner.get(key) ?? { wonUsd: 0, wonCount: 0 };
        agg.wonUsd += d.amountUsd;
        agg.wonCount += 1;
        wonByOwner.set(key, agg);
      }
      const ownerIds = new Set<string>([
        ...wonByOwner.keys(),
        ...quotaByUser.keys(),
      ]);
      const reps = [...ownerIds]
        .filter((id) => id !== "")
        .sort()
        .map((ownerId) => {
          const won = wonByOwner.get(ownerId) ?? { wonUsd: 0, wonCount: 0 };
          const quotaUsd = quotaByUser.get(ownerId) ?? fallbackQuota.get(ownerId) ?? null;
          return {
            ownerId,
            email: userEmails.get(ownerId) ?? null,
            wonUsd: Math.round(won.wonUsd * 100) / 100,
            wonCount: won.wonCount,
            quotaUsd,
            remainingUsd: quotaUsd !== null ? Math.round((quotaUsd - won.wonUsd) * 100) / 100 : null,
            attainmentPct:
              quotaUsd !== null && quotaUsd > 0
                ? Math.round((won.wonUsd / quotaUsd) * 10000) / 100
                : null,
          };
        });
      const teamWon = reps.reduce((s, r) => s + r.wonUsd, 0);
      const teamWonCount = reps.reduce((s, r) => s + r.wonCount, 0);
      const teamQuota = reps.reduce((s, r) => s + (r.quotaUsd ?? 0), 0);
      const anyQuota = reps.some((r) => r.quotaUsd !== null);
      return {
        reps,
        team: {
          wonUsd: Math.round(teamWon * 100) / 100,
          wonCount: teamWonCount,
          quotaUsd: anyQuota ? Math.round(teamQuota * 100) / 100 : null,
          remainingUsd: anyQuota ? Math.round((teamQuota - teamWon) * 100) / 100 : null,
          attainmentPct:
            anyQuota && teamQuota > 0 ? Math.round((teamWon / teamQuota) * 10000) / 100 : null,
        },
      };
    });
    return { period: window.period, periodStart: window.periodStart, label: window.label, ...data };
  });

  app.put("/api/v1/forecast/quotas", async (req, reply) => {
    requireAdmin(req.ctx);
    const body = (req.body ?? {}) as {
      userId?: unknown;
      period?: unknown;
      periodStart?: unknown;
      quotaUsd?: unknown;
    };
    if (typeof body.userId !== "string" || !TenantId.safeParse(body.userId).success) {
      return reply.status(400).send({ error: "bad_request", message: "valid userId is required" });
    }
    if (typeof body.quotaUsd !== "number" || !Number.isFinite(body.quotaUsd) || body.quotaUsd < 0) {
      return reply.status(400).send({
        error: "bad_request",
        message: "quotaUsd must be a non-negative number",
      });
    }
    if (body.periodStart !== undefined && (typeof body.periodStart !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(body.periodStart))) {
      return reply.status(400).send({ error: "bad_request", message: "periodStart must be YYYY-MM-DD" });
    }
    const period = parsePeriod(body.period) as ForecastPeriodType;
    const window = periodWindow(
      period,
      typeof body.periodStart === "string" ? new Date(`${body.periodStart}T00:00:00Z`) : new Date(),
    );
    const tenantId = req.ctx.tenantId;
    const quota = await withTenant(pool, tenantId, async (db) => {
      const user = await db.query<{ id: string }>(
        "SELECT id FROM users WHERE tenant_id = $1 AND id = $2",
        [tenantId, body.userId as string],
      );
      if (!user.rows[0]) return null;
      return upsertQuotaTarget(db, {
        tenantId,
        userId: body.userId as string,
        periodType: period,
        periodStart: window.periodStart,
        quotaUsd: body.quotaUsd as number,
      });
    });
    if (!quota) {
      return reply.status(404).send({ error: "not_found", message: "user not found in tenant" });
    }
    return { quota };
  });

  app.get("/api/v1/forecast/quotas", async (req, reply) => {
    const q = req.query as { period?: string; periodStart?: string };
    if (q.periodStart && !/^\d{4}-\d{2}-\d{2}$/.test(q.periodStart)) {
      return reply.status(400).send({ error: "bad_request", message: "periodStart must be YYYY-MM-DD" });
    }
    const window = forecastWindowFromQuery(q);
    const tenantId = req.ctx.tenantId;
    const quotas = await withTenant(pool, tenantId, (db) =>
      listQuotaTargets(db, tenantId, window.period, window.periodStart),
    );
    return { period: window.period, periodStart: window.periodStart, quotas };
  });

  app.post("/api/v1/forecast/snapshots", async (req, reply) => {
    requireAdmin(req.ctx);
    const body = (req.body ?? {}) as { period?: unknown; periodStart?: unknown };
    if (body.periodStart !== undefined && (typeof body.periodStart !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(body.periodStart))) {
      return reply.status(400).send({ error: "bad_request", message: "periodStart must be YYYY-MM-DD" });
    }
    const window = forecastWindowFromQuery({
      period: typeof body.period === "string" ? body.period : undefined,
      periodStart: typeof body.periodStart === "string" ? body.periodStart : undefined,
    });
    const tenantId = req.ctx.tenantId;
    const snapshot = await withTenant(pool, tenantId, async (db) => {
      const { deals } = await loadEnrichedDeals(db, tenantId);
      const summary = summarizePipeline(
        deals.map((d) => ({
          stage: d.stage,
          amountUsd: d.amountUsd,
          ownerId: d.ownerId,
          closeDate: d.closeDate,
        })),
        window,
      );
      return createForecastSnapshot(db, {
        tenantId,
        periodType: window.period,
        periodStart: window.periodStart,
        totalWeightedUsd: summary.weightedUsd,
        totalPipelineUsd: summary.pipelineUsd,
        breakdown: {
          dealCount: summary.dealCount,
          wonUsd: summary.wonUsd,
          wonCount: summary.wonCount,
          byStage: summary.byStage,
          byOwner: summary.byOwner,
        },
        createdBy: req.ctx.userId,
      });
    });
    return reply.status(201).send({ snapshot });
  });

  app.get("/api/v1/forecast/snapshots", async (req, reply) => {
    const q = req.query as { period?: string; periodStart?: string; limit?: string };
    if (q.periodStart && !/^\d{4}-\d{2}-\d{2}$/.test(q.periodStart)) {
      return reply.status(400).send({ error: "bad_request", message: "periodStart must be YYYY-MM-DD" });
    }
    const limit = Math.min(200, Math.max(1, Number(q.limit ?? 50) || 50));
    const tenantId = req.ctx.tenantId;
    const snapshots = await withTenant(pool, tenantId, (db) =>
      listForecastSnapshots(db, tenantId, {
        periodType: q.period === "month" || q.period === "quarter" ? q.period : undefined,
        periodStart: q.periodStart,
        limit,
      }),
    );
    return { snapshots };
  });

  /* ================= V2: revenue intelligence ================= */

  app.get("/api/v1/revenue/deal-health", async (req, reply) => {
    const q = req.query as { dealId?: string };
    if (!q.dealId || !TenantId.safeParse(q.dealId).success) {
      return reply.status(400).send({ error: "bad_request", message: "dealId (uuid) is required" });
    }
    const dealId = q.dealId;
    const tenantId = req.ctx.tenantId;
    const data = await withTenant(pool, tenantId, async (db) => {
      const rows = await buildDealHealthRows(db, tenantId);
      const row = rows.find((r) => r.deal.id === dealId);
      if (!row) {
        const entity = await getEntity(db, tenantId, dealId);
        return entity && entity.entityType === "deal" ? { closed: true as const } : null;
      }
      return {
        dealId: row.deal.id,
        name: row.deal.name,
        stage: row.stage,
        amountUsd: row.amountUsd,
        ownerId: row.ownerId,
        score: row.health.score,
        riskLevel: row.health.riskLevel,
        factors: row.health.factors,
        winProbability: row.health.winProbability,
      };
    });
    if (!data) {
      return reply.status(404).send({ error: "not_found", message: "deal not found" });
    }
    if ("closed" in data) {
      return reply.status(404).send({ error: "not_found", message: "deal is closed" });
    }
    return data;
  });

  app.get("/api/v1/revenue/at-risk", async (req) => {
    const q = req.query as { ownerId?: string; limit?: string };
    const limit = Math.min(200, Math.max(1, Number(q.limit ?? 20) || 20));
    const tenantId = req.ctx.tenantId;
    const rows = await withTenant(pool, tenantId, async (db) => {
      const all = await buildDealHealthRows(db, tenantId);
      return all
        .filter((r) => (r.health.riskLevel === "high" || r.health.riskLevel === "critical"))
        .filter((r) => !q.ownerId || r.ownerId === q.ownerId)
        .slice(0, limit)
        .map((r) => ({
          dealId: r.deal.id,
          name: r.deal.name,
          stage: r.stage,
          amountUsd: r.amountUsd,
          ownerId: r.ownerId,
          score: r.health.score,
          riskLevel: r.health.riskLevel,
          factors: r.health.factors,
          winProbability: r.health.winProbability,
        }));
    });
    return { deals: rows, limit };
  });

  app.post("/api/v1/revenue/actions/recommend", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as { dealIds?: unknown; ownerId?: unknown; limit?: unknown };
    const limit = Math.min(50, Math.max(1, Number(body.limit ?? 10) || 10));
    const tenantId = req.ctx.tenantId;
    const today = isoDate(new Date());
    const result = await withTenant(pool, tenantId, async (db) => {
      let candidates: DealHealthRow[];
      if (Array.isArray(body.dealIds) && body.dealIds.length > 0) {
        const wanted = new Set(body.dealIds.filter((v) => typeof v === "string"));
        const all = await buildDealHealthRows(db, tenantId);
        candidates = all.filter((r) => wanted.has(r.deal.id));
      } else {
        const all = await buildDealHealthRows(db, tenantId);
        candidates = all
          .filter((r) => r.health.riskLevel === "high" || r.health.riskLevel === "critical")
          .filter((r) => typeof body.ownerId !== "string" || r.ownerId === body.ownerId)
          .slice(0, limit);
      }
      const created: string[] = [];
      const skipped: string[] = [];
      for (const row of candidates) {
        await upsertDealHealthSnapshot(db, {
          tenantId,
          dealId: row.deal.id,
          day: today,
          score: row.health.score,
          riskLevel: row.health.riskLevel,
          factors: row.health.factors,
          winProbability: row.health.winProbability,
        });
        const idemKey = `revintel.followup:${row.deal.id}:${today}`;
        const existing = await getActionByIdempotencyKey(db, tenantId, idemKey);
        if (existing) {
          skipped.push(row.deal.id);
          continue;
        }
        const topFactors = row.health.factors
          .slice(0, 3)
          .map((f) => f.label)
          .join("; ");
        const action = await createAction(db, {
          tenantId,
          type: "follow_up",
          targetEntityId: row.deal.id,
          payload: {
            dealId: row.deal.id,
            source: "revenue_intelligence",
            healthScore: row.health.score,
            riskLevel: row.health.riskLevel,
            reason: `Deal health ${row.health.score} (${row.health.riskLevel})${topFactors ? `: ${topFactors}` : ""}`,
            factors: row.health.factors,
          },
          idempotencyKey: idemKey,
          reversible: true,
        });
        created.push(action.id);
      }
      await recordAudit(db, {
        tenantId,
        actorId: req.ctx.userId,
        action: "revenue.recommend",
        entityType: "deal",
        details: { created: created.length, skipped: skipped.length, day: today },
        ip: req.ip ?? null,
      });
      return { created, skipped, day: today, candidates: candidates.length };
    });
    return reply.status(201).send(result);
  });

  app.get("/api/v1/revenue/forecast-risk", async (req) => {
    const window = periodWindow("month", new Date());
    const tenantId = req.ctx.tenantId;
    const data = await withTenant(pool, tenantId, async (db) => {
      const { deals } = await loadEnrichedDeals(db, tenantId);
      const summary = summarizePipeline(
        deals.map((d) => ({
          stage: d.stage,
          amountUsd: d.amountUsd,
          ownerId: d.ownerId,
          closeDate: d.closeDate,
        })),
        window,
      );
      const healthRows = await buildDealHealthRows(db, tenantId);
      const startMs = window.start.getTime();
      const endMs = window.endExclusive.getTime();
      const atRisk = healthRows.filter(
        (r) =>
          (r.health.riskLevel === "high" || r.health.riskLevel === "critical") &&
          r.closeDate.getTime() >= startMs &&
          r.closeDate.getTime() < endMs,
      );
      const atRiskUsd = Math.round(atRisk.reduce((s, r) => s + r.amountUsd, 0) * 100) / 100;
      const targets = await listQuotaTargets(db, tenantId, "month", window.periodStart);
      const quotaUsd =
        targets.length > 0
          ? Math.round(targets.reduce((s, t) => s + t.quotaUsd, 0) * 100) / 100
          : null;
      return {
        atRiskUsd,
        atRiskDeals: atRisk.length,
        weightedPipelineUsd: summary.weightedUsd,
        wonUsd: summary.wonUsd,
        quotaUsd,
        forecastGapUsd:
          quotaUsd !== null
            ? Math.round((quotaUsd - (summary.wonUsd + summary.weightedUsd)) * 100) / 100
            : null,
      };
    });
    return { period: "month", periodStart: window.periodStart, label: window.label, ...data };
  });

  /* ================= V2: integration hub ================= */

  app.post("/api/v1/integrations/webhooks", async (req, reply) => {
    requireAdmin(req.ctx);
    const body = (req.body ?? {}) as {
      name?: unknown;
      url?: unknown;
      type?: unknown;
      events?: unknown;
      secret?: unknown;
    };
    const url = typeof body.url === "string" ? body.url.trim() : "";
    let parsedUrl: URL | null = null;
    try {
      parsedUrl = new URL(url);
    } catch {
      parsedUrl = null;
    }
    if (!parsedUrl || (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:")) {
      return reply.status(400).send({
        error: "bad_request",
        message: "url must be a valid http(s) URL",
      });
    }
    const type =
      body.type === "slack_webhook" ? "slack_webhook" : body.type === undefined || body.type === "webhook" ? "webhook" : null;
    if (!type) {
      return reply.status(400).send({
        error: "bad_request",
        message: "type must be webhook or slack_webhook",
      });
    }
    let events: string[] = [];
    if (body.events !== undefined) {
      if (!Array.isArray(body.events) || body.events.some((e) => typeof e !== "string")) {
        return reply.status(400).send({
          error: "bad_request",
          message: "events must be an array of strings (empty = all events)",
        });
      }
      events = body.events.map((e) => (e as string).trim()).filter(Boolean);
    }
    const secret =
      typeof body.secret === "string" && body.secret.length >= 8
        ? body.secret
        : randomBytes(24).toString("hex");
    const tenantId = req.ctx.tenantId;
    const subscription = await withTenant(pool, tenantId, async (db) => {
      const { plan } = await tenantPlanRow(tenantId);
      const limit = planLimitsFor(plan).maxActiveWebhooks;
      if (limit !== null) {
        const existing = await listWebhookSubscriptions(db, tenantId);
        const activeCount = existing.filter((s) => s.active).length;
        if (activeCount >= limit) {
          throw Object.assign(
            new Error(`plan ${plan} allows up to ${limit} active webhook subscription(s)`),
            { statusCode: 403 },
          );
        }
      }
      return createWebhookSubscription(db, {
        tenantId,
        name: typeof body.name === "string" && body.name.trim() ? body.name.trim() : null,
        url,
        type,
        events,
        secret,
      });
    });
    // The secret is returned exactly once, on creation.
    return reply.status(201).send({ subscription: { ...subscription, secret } });
  });

  app.get("/api/v1/integrations/webhooks", async (req) => {
    const tenantId = req.ctx.tenantId;
    const subscriptions = await withTenant(pool, tenantId, (db) =>
      listWebhookSubscriptions(db, tenantId),
    );
    return { subscriptions };
  });

  app.delete("/api/v1/integrations/webhooks/:id", async (req, reply) => {
    requireAdmin(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid subscription id" });
    }
    const tenantId = req.ctx.tenantId;
    const deactivated = await withTenant(pool, tenantId, async (db) => {
      const existing = await getWebhookSubscriptionInternal(db, tenantId, id);
      if (!existing) return false;
      await deactivateWebhookSubscription(db, tenantId, id);
      return true;
    });
    if (!deactivated) {
      return reply.status(404).send({ error: "not_found", message: "subscription not found" });
    }
    return { id, active: false };
  });

  app.get("/api/v1/integrations/deliveries", async (req, reply) => {
    const q = req.query as { status?: string; limit?: string; offset?: string };
    const valid: Record<string, boolean> = {
      pending: true,
      delivered: true,
      failed: true,
      dead_letter: true,
    };
    if (q.status !== undefined && !valid[q.status]) {
      return reply.status(400).send({
        error: "bad_request",
        message: "status must be pending, delivered, failed, or dead_letter",
      });
    }
    const limit = Math.min(200, Math.max(1, Number(q.limit ?? 50) || 50));
    const offset = Math.max(0, Number(q.offset ?? 0) || 0);
    const tenantId = req.ctx.tenantId;
    const deliveries = await withTenant(pool, tenantId, (db) =>
      listOutboundDeliveries(db, tenantId, {
        status: q.status as "pending" | "delivered" | "failed" | "dead_letter" | undefined,
        limit,
        offset,
      }),
    );
    return { deliveries };
  });

  app.post("/api/v1/integrations/deliveries/retry", async (req) => {
    requireAdmin(req.ctx);
    const tenantId = req.ctx.tenantId;
    const result = await withTenant(pool, tenantId, async (db) => {
      const retryable = await listRetryableDeliveries(db, tenantId, 50);
      let delivered = 0;
      let deadLetter = 0;
      let failed = 0;
      for (const delivery of retryable) {
        const sub = await getWebhookSubscriptionInternal(db, tenantId, delivery.subscriptionId);
        if (!sub || !sub.active) {
          await updateOutboundDeliveryAttempt(db, tenantId, delivery.id, {
            status: "dead_letter",
            attempts: delivery.maxAttempts,
            lastError: "subscription inactive or missing",
          });
          deadLetter += 1;
          continue;
        }
        const status = await attemptDelivery(db, tenantId, delivery, sub);
        if (status === "delivered") delivered += 1;
        else if (status === "dead_letter") deadLetter += 1;
        else failed += 1;
      }
      return { processed: retryable.length, delivered, failed, deadLetter };
    });
    return result;
  });

  /* ================= V2: conversational actions (Slack) ================= */

  app.post("/api/v1/integrations/identities", async (req, reply) => {
    requireAdmin(req.ctx);
    const body = (req.body ?? {}) as {
      provider?: unknown;
      externalUserId?: unknown;
      externalEmail?: unknown;
      teamId?: unknown;
      userId?: unknown;
    };
    const externalUserId = typeof body.externalUserId === "string" ? body.externalUserId.trim() : "";
    if (!externalUserId) {
      return reply.status(400).send({ error: "bad_request", message: "externalUserId is required" });
    }
    if (typeof body.userId !== "string" || !TenantId.safeParse(body.userId).success) {
      return reply.status(400).send({ error: "bad_request", message: "valid userId is required" });
    }
    const tenantId = req.ctx.tenantId;
    const identity = await withTenant(pool, tenantId, async (db) => {
      const user = await db.query<{ id: string }>(
        "SELECT id FROM users WHERE tenant_id = $1 AND id = $2",
        [tenantId, body.userId as string],
      );
      if (!user.rows[0]) return null;
      return linkIdentity(db, {
        tenantId,
        provider: typeof body.provider === "string" && body.provider.trim() ? body.provider.trim() : "slack",
        externalUserId,
        externalEmail: typeof body.externalEmail === "string" ? body.externalEmail.trim().toLowerCase() : null,
        teamId: typeof body.teamId === "string" && body.teamId.trim() ? body.teamId.trim() : null,
        userId: body.userId as string,
      });
    });
    if (!identity) {
      return reply.status(404).send({ error: "not_found", message: "user not found in tenant" });
    }
    return reply.status(201).send({ identity });
  });

  app.get("/api/v1/integrations/identities", async (req) => {
    const tenantId = req.ctx.tenantId;
    const identities = await withTenant(pool, tenantId, (db) =>
      listLinkedIdentities(db, tenantId),
    );
    return { identities };
  });

  app.delete<{ Params: { id: string } }>("/api/v1/integrations/identities/:id", async (req, reply) => {
    requireAdmin(req.ctx);
    const { id } = req.params;
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid identity id" });
    }
    const tenantId = req.ctx.tenantId;
    const deleted = await withTenant(pool, tenantId, (db) =>
      deleteLinkedIdentity(db, tenantId, id),
    );
    if (!deleted) {
      return reply.status(404).send({ error: "not_found", message: "identity not found" });
    }
    return { deleted: true };
  });

  app.post("/api/v1/integrations/slack/commands", async (req, reply) => {
    const body = (req.body ?? {}) as {
      text?: unknown;
      user_id?: unknown;
      team_id?: unknown;
      trigger_id?: unknown;
      command?: unknown;
    };
    const rawBody =
      (req as FastifyRequest & { rawBody?: string }).rawBody ??
      JSON.stringify(body);
    const secret = process.env.SLACK_SIGNING_SECRET ?? "";
    if (secret) {
      const timestamp = String(req.headers["x-slack-request-timestamp"] ?? "");
      const signature = String(req.headers["x-slack-signature"] ?? "");
      if (!timestamp || !verifySlackSignature({ secret, timestamp, rawBody, signature })) {
        return reply.status(401).send({
          error: "unauthorized",
          text: "Invalid Slack signature.",
        });
      }
    } else if (process.env.NODE_ENV === "production") {
      return reply.status(401).send({
        error: "unauthorized",
        text: "Slack signing secret is not configured.",
      });
    }

    const externalUserId =
      typeof body.user_id === "string" && body.user_id.trim() ? body.user_id.trim() : null;
    const teamId = typeof body.team_id === "string" && body.team_id.trim() ? body.team_id.trim() : null;
    const text =
      typeof body.text === "string"
        ? body.text
        : typeof body.command === "string"
          ? `${body.command} `
          : "";
    if (!externalUserId) {
      return reply.status(401).send({ error: "unauthorized", text: "Missing Slack user id." });
    }
    const identity = await findIdentityByExternal(adminPool, "slack", externalUserId, teamId);
    if (!identity) {
      return reply.status(401).send({
        error: "unauthorized",
        text: "This Slack user is not linked to Action CRM. Ask an admin to link your identity.",
      });
    }
    const userRes = await adminPool.query<{ id: string; email: string; roles: string[]; tenant_id: string }>(
      "SELECT id, email, roles, tenant_id FROM users WHERE id = $1",
      [identity.userId],
    );
    const mappedUser = userRes.rows[0];
    if (!mappedUser || mappedUser.tenant_id !== identity.tenantId) {
      return reply.status(401).send({ error: "unauthorized", text: "Linked CRM user no longer exists." });
    }
    const tenantId = identity.tenantId;
    const actor: Actor = { userId: mappedUser.id, roles: mappedUser.roles, ip: req.ip };
    const command = parseSlackCommand(text);
    const today = isoDate(new Date());

    const outcome = await withTenant(pool, tenantId, async (db) => {
      let statusCode = 200;
      let resultText = "";
      try {
        switch (command.command) {
          case "help": {
            resultText = SLACK_HELP_TEXT;
            break;
          }
          case "unknown": {
            resultText = `Unknown command.\n${SLACK_HELP_TEXT}`;
            break;
          }
          case "summary": {
            const deal = await resolveDealByRef(db, tenantId, command.dealRef);
            if (!deal) {
              resultText = `Deal "${command.dealRef}" not found.`;
              break;
            }
            const fields = new Map(
              (await listCurrentFields(db, tenantId, deal.id)).map((f) => [f.field, f.value]),
            );
            const stage = String(fields.get("stage") ?? "discovery");
            const amount = fields.get("amountUsd");
            const accountId = fields.get("accountId");
            const account = typeof accountId === "string" ? await getEntity(db, tenantId, accountId) : null;
            const daysSinceReply = fields.get("daysSinceReply");
            const score = scoreDeal({
              stage,
              amountUsd: typeof amount === "number" ? amount : null,
              daysSinceActivity: typeof daysSinceReply === "number" ? daysSinceReply : 0,
              activitiesLast14d: typeof fields.get("activitiesLast14d") === "number" ? (fields.get("activitiesLast14d") as number) : 2,
              hasChampion: fields.get("hasChampion") === true,
              competitorMentioned: fields.get("competitorMentioned") === true,
            });
            const closeRaw = fields.get("expectedCloseDate");
            resultText = [
              `*${deal.name ?? deal.id}*`,
              `Stage: ${stage} · Amount: ${typeof amount === "number" ? "$" + amount.toLocaleString("en-US") : "—"}`,
              `Account: ${account?.name ?? "—"}`,
              `Expected close: ${typeof closeRaw === "string" ? closeRaw : "—"} · Days since reply: ${typeof daysSinceReply === "number" ? daysSinceReply : "—"}`,
              `Win probability: ${Math.round(score.winProbability * 100)}% (risk ${Math.round(score.risk * 100)}%)`,
            ].join("\n");
            break;
          }
          case "followup": {
            const deal = await resolveDealByRef(db, tenantId, command.dealRef);
            if (!deal) {
              resultText = `Deal "${command.dealRef}" not found.`;
              break;
            }
            const when = normalizeWhen(command.when);
            if (!when) {
              resultText = `Could not understand when "${command.when}". Try tomorrow, next week, or YYYY-MM-DD.`;
              break;
            }
            const idemKey = `slack.followup:${deal.id}:${when.dateISO}:${today}`;
            const existing = await getActionByIdempotencyKey(db, tenantId, idemKey);
            if (existing) {
              resultText = `Follow-up already proposed for ${deal.name ?? deal.id} on ${when.label} (${when.dateISO}). Action ${existing.id}.`;
              break;
            }
            const action = await createAction(db, {
              tenantId,
              type: "follow_up",
              targetEntityId: deal.id,
              payload: {
                dealId: deal.id,
                dueDate: when.dateISO,
                source: "slack",
                requestedBy: mappedUser.id,
                reason: `Follow-up requested via Slack for ${when.label}`,
              },
              idempotencyKey: idemKey,
              reversible: true,
            });
            resultText = `Follow-up proposed for ${deal.name ?? deal.id} (${when.label}, ${when.dateISO}). Action ${action.id} is ${action.status}.`;
            break;
          }
          case "log": {
            const deal = await resolveDealByRef(db, tenantId, command.dealRef);
            if (!deal) {
              resultText = `Deal "${command.dealRef}" not found.`;
              break;
            }
            if (!command.note.trim()) {
              resultText = "log needs a note: log <deal> <note>.";
              break;
            }
            const triggerId = typeof body.trigger_id === "string" ? body.trigger_id : "";
            const sourceKey = triggerId
              ? `slack:${triggerId}`
              : `slack:log:${mappedUser.id}:${deal.id}:${new Date().toISOString().slice(0, 16)}`;
            const existingActivityId = await findEntityIdByFieldValue(
              db,
              tenantId,
              "activity",
              "sourceId",
              sourceKey,
            );
            if (existingActivityId) {
              resultText = `Note already logged on ${deal.name ?? deal.id}.`;
              break;
            }
            const activity = await createEntity(db, {
              tenantId,
              entityType: "activity",
              name: command.note.slice(0, 80),
            });
            const base = { tenantId, entityId: activity.id, sourceId: sourceKey, confidence: 1, model: "slack/command", promptVersion: "v2" };
            await setField(db, { ...base, field: "subject", value: command.note });
            await setField(db, { ...base, field: "sourceId", value: sourceKey });
            await setField(db, { ...base, field: "receivedAt", value: new Date().toISOString() });
            await setField(db, { ...base, field: "dealId", value: deal.id });
            const dealFields = await listCurrentFields(db, tenantId, deal.id);
            const accountId = dealFields.find((f) => f.field === "accountId")?.value;
            if (typeof accountId === "string") {
              await setField(db, { ...base, field: "accountId", value: accountId });
            }
            resultText = `Logged note on ${deal.name ?? deal.id}.`;
            break;
          }
          case "approve":
          case "reject": {
            if (!TenantId.safeParse(command.id).success) {
              resultText = `${command.command} needs a valid action id.`;
              break;
            }
            const decided = await decideApproval(
              db,
              actor,
              tenantId,
              command.id,
              command.command === "approve" ? "approved" : "rejected",
            );
            resultText = `Action ${decided.id} (${decided.type}) ${decided.status}.`;
            break;
          }
        }
      } catch (err) {
        if (err instanceof PolicyError) {
          statusCode = 403;
          resultText = err.message;
        } else if (err instanceof ApprovalError) {
          statusCode = 409;
          resultText = err.message;
        } else {
          throw err;
        }
      }
      await recordCommandAudit(db, {
        tenantId,
        provider: "slack",
        externalUserId,
        userId: mappedUser.id,
        command: command.command,
        rawText: text.slice(0, 500),
        result: resultText.slice(0, 500),
      });
      return { statusCode, text: resultText };
    });
    return reply.status(outcome.statusCode).send({
      response_type: "ephemeral",
      text: outcome.text,
    });
  });

  /* ================= Gamification ================= */

  app.get("/api/v1/gamification/settings", async (req, reply) => {
    const tenantId = req.ctx.tenantId;
    const settings = await withTenant(pool, tenantId, (db) =>
      getGamificationSettings(db, tenantId),
    );
    if (!settings.enabled && !req.ctx.roles.includes("admin")) {
      return reply.status(403).send({
        error: "forbidden",
        message: "gamification is disabled for this tenant",
      });
    }
    return { settings };
  });

  app.put("/api/v1/gamification/settings", async (req, reply) => {
    requireAdmin(req.ctx);
    const body = (req.body ?? {}) as { enabled?: unknown; leaderboardReset?: unknown; dealClosePoints?: unknown };
    const patch: { enabled?: boolean; leaderboardReset?: "monthly" | "lifetime"; dealClosePoints?: number } = {};
    if (body.enabled !== undefined) {
      if (typeof body.enabled !== "boolean") {
        return reply.status(400).send({ error: "bad_request", message: "enabled must be a boolean" });
      }
      patch.enabled = body.enabled;
    }
    if (body.leaderboardReset !== undefined) {
      if (body.leaderboardReset !== "monthly" && body.leaderboardReset !== "lifetime") {
        return reply.status(400).send({ error: "bad_request", message: "leaderboardReset must be monthly or lifetime" });
      }
      patch.leaderboardReset = body.leaderboardReset;
    }
    if (body.dealClosePoints !== undefined) {
      if (
        typeof body.dealClosePoints !== "number" ||
        !Number.isInteger(body.dealClosePoints) ||
        body.dealClosePoints < 0 ||
        body.dealClosePoints > 100000
      ) {
        return reply.status(400).send({ error: "bad_request", message: "dealClosePoints must be an integer 0..100000" });
      }
      patch.dealClosePoints = body.dealClosePoints;
    }
    const tenantId = req.ctx.tenantId;
    const settings = await withTenant(pool, tenantId, (db) =>
      updateGamificationSettings(db, tenantId, patch),
    );
    return { settings };
  });

  app.post("/api/v1/gamification/points", async (req, reply) => {
    requireAdmin(req.ctx);
    const body = (req.body ?? {}) as { userId?: unknown; points?: unknown; reason?: unknown; idempotencyKey?: unknown };
    if (typeof body.userId !== "string" || !TenantId.safeParse(body.userId).success) {
      return reply.status(400).send({ error: "bad_request", message: "valid userId is required" });
    }
    if (typeof body.points !== "number" || !Number.isInteger(body.points) || body.points <= 0 || body.points > 100000) {
      return reply.status(400).send({ error: "bad_request", message: "points must be an integer 1..100000" });
    }
    const reason = typeof body.reason === "string" ? body.reason.trim() : "";
    if (!reason) {
      return reply.status(400).send({ error: "bad_request", message: "reason is required" });
    }
    const tenantId = req.ctx.tenantId;
    const result = await withTenant(pool, tenantId, async (db) => {
      await requireGamification(db, tenantId);
      const user = await db.query<{ id: string }>(
        "SELECT id FROM users WHERE tenant_id = $1 AND id = $2",
        [tenantId, body.userId as string],
      );
      if (!user.rows[0]) return null;
      const { award, created } = await awardPoints(db, {
        tenantId,
        userId: body.userId as string,
        points: body.points as number,
        reason,
        sourceType: "manual",
        idempotencyKey: typeof body.idempotencyKey === "string" && body.idempotencyKey ? body.idempotencyKey : null,
        awardedBy: req.ctx.userId,
      });
      const totalPoints = await sumUserPoints(db, tenantId, body.userId as string);
      return { award, created, totalPoints };
    });
    if (!result) {
      return reply.status(404).send({ error: "not_found", message: "user not found in tenant" });
    }
    return reply.status(result.created ? 201 : 200).send(result);
  });

  const questsWithProgress = async (db: Queryable, tenantId: string, userId: string) => {
    const quests = await listQuests(db, tenantId, true);
    const out = [];
    for (const quest of quests) {
      const { progress } = userId
        ? await questProgressFor(db, tenantId, userId, quest)
        : { progress: 0 };
      const claim = userId ? await getQuestClaim(db, tenantId, quest.id, userId) : null;
      out.push({
        quest,
        progress,
        target: quest.target,
        claimable: progress >= quest.target && !claim,
        claimed: Boolean(claim),
        claim: claim ?? null,
      });
    }
    return out;
  };

  app.get("/api/v1/gamification/me", async (req, reply) => {
    const tenantId = req.ctx.tenantId;
    const userId = req.ctx.userId;
    if (!userId) {
      return reply.status(400).send({ error: "bad_request", message: "user context required" });
    }
    const data = await withTenant(pool, tenantId, async (db) => {
      const settings = await requireGamification(db, tenantId);
      const now = new Date();
      const since =
        settings.leaderboardReset === "monthly"
          ? new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))
          : null;
      const points = await sumUserPoints(db, tenantId, userId, { since });
      const lifetimePoints = await sumUserPoints(db, tenantId, userId);
      const recentAwards = await listUserAwards(db, tenantId, userId, 10);
      const badges = await listUserBadges(db, tenantId, userId);
      const quests = await questsWithProgress(db, tenantId, userId);
      return { points, lifetimePoints, recentAwards, badges, quests, leaderboardReset: settings.leaderboardReset };
    });
    return data;
  });

  app.get("/api/v1/gamification/leaderboard", async (req, reply) => {
    const q = req.query as { period?: string; territory?: string };
    if (q.period !== undefined && q.period !== "monthly" && q.period !== "lifetime") {
      return reply.status(400).send({ error: "bad_request", message: "period must be monthly or lifetime" });
    }
    const tenantId = req.ctx.tenantId;
    const data = await withTenant(pool, tenantId, async (db) => {
      const settings = await requireGamification(db, tenantId);
      const period = q.period ?? settings.leaderboardReset;
      const now = new Date();
      const since =
        period === "monthly" ? new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)) : new Date(0);
      const until = new Date(now.getTime() + 86_400_000);
      const awards = await listLeaderboardAwards(db, tenantId, period === "monthly" ? since : null);

      let regionByDeal = new Map<string, string>();
      if (q.territory) {
        const { deals } = await loadEnrichedDeals(db, tenantId);
        const accountFields = await currentFieldsForType(db, tenantId, "account", ["region"]);
        for (const d of deals) {
          if (!d.accountId) continue;
          const region = accountFields.get(d.accountId)?.get("region");
          if (typeof region === "string") regionByDeal.set(d.deal.id, region);
        }
      }
      const wantedTerritory = q.territory?.trim().toLowerCase();
      const byUser = new Map<string, { userId: string; email: string; points: number }>();
      for (const a of awards) {
        if (wantedTerritory) {
          if (a.sourceType !== "deal_closed" || !a.sourceEntityId) continue;
          const region = regionByDeal.get(a.sourceEntityId);
          if (!region || region.trim().toLowerCase() !== wantedTerritory) continue;
        }
        const row = byUser.get(a.userId) ?? { userId: a.userId, email: a.email, points: 0 };
        row.points += a.points;
        byUser.set(a.userId, row);
      }

      const closedIds = await closedDealIdsInWindow(db, tenantId, since, until);
      const { deals, userEmails } = await loadEnrichedDeals(db, tenantId);
      const ownerByDeal = new Map(deals.map((d) => [d.deal.id, d.ownerId]));
      const dealsByUser = new Map<string, number>();
      for (const dealId of closedIds) {
        const owner = ownerByDeal.get(dealId);
        if (owner) dealsByUser.set(owner, (dealsByUser.get(owner) ?? 0) + 1);
      }
      const activities = await activitiesByUserInWindow(db, tenantId, since, until);

      const userIds = new Set<string>([...byUser.keys(), ...dealsByUser.keys(), ...activities.keys()]);
      const rows = [...userIds].map((userId) => ({
        userId,
        email: userEmails.get(userId) ?? byUser.get(userId)?.email ?? userId,
        points: byUser.get(userId)?.points ?? 0,
        dealsClosed: dealsByUser.get(userId) ?? 0,
        activitiesLogged: activities.get(userId) ?? 0,
      }));
      return { period, rows: rankLeaderboard(rows).slice(0, 50) };
    });
    return data;
  });

  app.post("/api/v1/gamification/quests", async (req, reply) => {
    requireAdmin(req.ctx);
    const body = (req.body ?? {}) as {
      name?: unknown; description?: unknown; metric?: unknown; target?: unknown;
      rewardPoints?: unknown; badgeName?: unknown; periodType?: unknown;
    };
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const metric = body.metric;
    if (!name || (metric !== "deals_closed" && metric !== "activities_logged" && metric !== "points_earned")) {
      return reply.status(400).send({ error: "bad_request", message: "name and a valid metric (deals_closed|activities_logged|points_earned) are required" });
    }
    if (typeof body.target !== "number" || !Number.isInteger(body.target) || body.target <= 0) {
      return reply.status(400).send({ error: "bad_request", message: "target must be a positive integer" });
    }
    const rewardPoints =
      body.rewardPoints === undefined ? 0 : typeof body.rewardPoints === "number" && Number.isInteger(body.rewardPoints) && body.rewardPoints >= 0 ? body.rewardPoints : null;
    if (rewardPoints === null || rewardPoints > 100000) {
      return reply.status(400).send({ error: "bad_request", message: "rewardPoints must be an integer 0..100000" });
    }
    const periodType =
      body.periodType === undefined ? "week" : body.periodType === "week" || body.periodType === "month" || body.periodType === "all_time" ? body.periodType : null;
    if (!periodType) {
      return reply.status(400).send({ error: "bad_request", message: "periodType must be week, month, or all_time" });
    }
    const tenantId = req.ctx.tenantId;
    const quest = await withTenant(pool, tenantId, async (db) => {
      await requireGamification(db, tenantId);
      return createQuest(db, {
        tenantId,
        name,
        description: typeof body.description === "string" && body.description.trim() ? body.description.trim() : null,
        metric: metric as QuestMetric,
        target: body.target as number,
        rewardPoints,
        badgeName: typeof body.badgeName === "string" && body.badgeName.trim() ? body.badgeName.trim() : null,
        periodType: periodType as QuestPeriod,
        createdBy: req.ctx.userId,
      });
    });
    return reply.status(201).send({ quest });
  });

  app.get("/api/v1/gamification/quests", async (req) => {
    const tenantId = req.ctx.tenantId;
    const quests = await withTenant(pool, tenantId, async (db) => {
      await requireGamification(db, tenantId);
      return questsWithProgress(db, tenantId, req.ctx.userId ?? "");
    });
    return { quests };
  });

  app.post("/api/v1/gamification/quests/:id/claim", async (req, reply) => {
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid quest id" });
    }
    requireWriter(req.ctx);
    const tenantId = req.ctx.tenantId;
    const userId = req.ctx.userId;
    if (!userId) {
      return reply.status(400).send({ error: "bad_request", message: "user context required" });
    }
    const outcome = await withTenant(pool, tenantId, async (db) => {
      await requireGamification(db, tenantId);
      const quest = await getQuest(db, tenantId, id);
      if (!quest) return { notFound: true as const };
      if (!quest.active) return { inactive: true as const };
      const existing = await getQuestClaim(db, tenantId, id, userId);
      if (existing) return { conflict: existing };
      const { progress } = await questProgressFor(db, tenantId, userId, quest);
      if (progress < quest.target) {
        return { progress, target: quest.target };
      }
      const claim = await createQuestClaim(db, { tenantId, questId: id, userId, progress });
      if (!claim) {
        const raced = await getQuestClaim(db, tenantId, id, userId);
        return { conflict: raced };
      }
      let pointsAwarded = 0;
      if (quest.rewardPoints > 0) {
        const { created } = await awardPoints(db, {
          tenantId,
          userId,
          points: quest.rewardPoints,
          reason: `Completed quest: ${quest.name}`,
          sourceType: "quest_completed",
          sourceEntityId: id,
          idempotencyKey: `quest-reward:${id}:${userId}`,
        });
        pointsAwarded = created ? quest.rewardPoints : 0;
      }
      let badge = null;
      if (quest.badgeName) {
        const awarded = await awardBadge(db, {
          tenantId,
          userId,
          badgeKey: slugBadgeKey(quest.badgeName),
          badgeName: quest.badgeName,
          source: `quest:${id}`,
        });
        badge = awarded.badge;
      }
      await recordAudit(db, {
        tenantId,
        actorId: userId,
        action: "gamification.quest_claimed",
        entityType: "quest",
        entityId: id,
        details: { questName: quest.name, progress, pointsAwarded },
        ip: req.ip ?? null,
      });
      return { claim, pointsAwarded, badge };
    });
    if ("notFound" in outcome && outcome.notFound) {
      return reply.status(404).send({ error: "not_found", message: "quest not found" });
    }
    if ("inactive" in outcome && outcome.inactive) {
      return reply.status(409).send({ error: "conflict", message: "quest is not active" });
    }
    if ("conflict" in outcome) {
      return reply.status(409).send({ error: "conflict", message: "quest already claimed", claim: outcome.conflict });
    }
    if ("progress" in outcome && "target" in outcome) {
      return reply.status(400).send({
        error: "bad_request",
        message: `quest progress ${outcome.progress}/${outcome.target} — not yet completable`,
        progress: outcome.progress,
        target: outcome.target,
      });
    }
    return reply.status(201).send(outcome);
  });

  app.post("/api/v1/gamification/badges", async (req, reply) => {
    requireAdmin(req.ctx);
    const body = (req.body ?? {}) as { userId?: unknown; badgeName?: unknown };
    if (typeof body.userId !== "string" || !TenantId.safeParse(body.userId).success) {
      return reply.status(400).send({ error: "bad_request", message: "valid userId is required" });
    }
    const badgeName = typeof body.badgeName === "string" ? body.badgeName.trim() : "";
    if (!badgeName) {
      return reply.status(400).send({ error: "bad_request", message: "badgeName is required" });
    }
    const tenantId = req.ctx.tenantId;
    const result = await withTenant(pool, tenantId, async (db) => {
      await requireGamification(db, tenantId);
      const user = await db.query<{ id: string }>(
        "SELECT id FROM users WHERE tenant_id = $1 AND id = $2",
        [tenantId, body.userId as string],
      );
      if (!user.rows[0]) return null;
      return awardBadge(db, {
        tenantId,
        userId: body.userId as string,
        badgeKey: slugBadgeKey(badgeName),
        badgeName,
        source: "manual",
      });
    });
    if (!result) {
      return reply.status(404).send({ error: "not_found", message: "user not found in tenant" });
    }
    return reply.status(result.created ? 201 : 200).send({ badge: result.badge, duplicate: !result.created });
  });

  app.get("/api/v1/gamification/badges", async (req, reply) => {
    const q = req.query as { userId?: string };
    const userId = q.userId ?? req.ctx.userId ?? "";
    if (!userId || !TenantId.safeParse(userId).success) {
      return reply.status(400).send({ error: "bad_request", message: "userId (uuid) is required" });
    }
    const tenantId = req.ctx.tenantId;
    const badges = await withTenant(pool, tenantId, async (db) => {
      await requireGamification(db, tenantId);
      return listUserBadges(db, tenantId, userId);
    });
    return { badges };
  });

  app.post("/api/v1/gamification/contests", async (req, reply) => {
    requireAdmin(req.ctx);
    const body = (req.body ?? {}) as {
      name?: unknown; territory?: unknown; prize?: unknown; pointsPerDeal?: unknown; startsAt?: unknown; endsAt?: unknown;
    };
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const territory = typeof body.territory === "string" ? body.territory.trim() : "";
    const startsAt = typeof body.startsAt === "string" ? body.startsAt : "";
    const endsAt = typeof body.endsAt === "string" ? body.endsAt : "";
    const dateRe = /^\d{4}-\d{2}-\d{2}$/;
    if (!name || !territory || !dateRe.test(startsAt) || !dateRe.test(endsAt) || endsAt < startsAt) {
      return reply.status(400).send({ error: "bad_request", message: "name, territory, startsAt and endsAt (YYYY-MM-DD, endsAt >= startsAt) are required" });
    }
    const pointsPerDeal =
      body.pointsPerDeal === undefined ? 10 : typeof body.pointsPerDeal === "number" && Number.isInteger(body.pointsPerDeal) && body.pointsPerDeal >= 0 ? body.pointsPerDeal : null;
    if (pointsPerDeal === null) {
      return reply.status(400).send({ error: "bad_request", message: "pointsPerDeal must be a non-negative integer" });
    }
    const tenantId = req.ctx.tenantId;
    const contest = await withTenant(pool, tenantId, async (db) => {
      await requireGamification(db, tenantId);
      return createContest(db, {
        tenantId,
        name,
        territory,
        prize: typeof body.prize === "string" && body.prize.trim() ? body.prize.trim() : null,
        pointsPerDeal,
        startsAt,
        endsAt,
        createdBy: req.ctx.userId,
      });
    });
    return reply.status(201).send({ contest });
  });

  app.get("/api/v1/gamification/contests", async (req) => {
    const tenantId = req.ctx.tenantId;
    const contests = await withTenant(pool, tenantId, async (db) => {
      await requireGamification(db, tenantId);
      const all = await listContests(db, tenantId);
      const out = [];
      for (const contest of all) {
        const { standings, winner, leaders } = await contestStandingsFor(db, tenantId, contest);
        out.push({ contest, standings, winner, leaders });
      }
      return out;
    });
    return { contests };
  });

  app.get("/api/v1/gamification/contests/:id", async (req, reply) => {
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid contest id" });
    }
    const tenantId = req.ctx.tenantId;
    const data = await withTenant(pool, tenantId, async (db) => {
      await requireGamification(db, tenantId);
      const contest = await getContest(db, tenantId, id);
      if (!contest) return null;
      const { standings, winner, leaders } = await contestStandingsFor(db, tenantId, contest);
      return { contest, standings, winner, leaders };
    });
    if (!data) {
      return reply.status(404).send({ error: "not_found", message: "contest not found" });
    }
    return data;
  });

  /* ================= Subscriptions (customer recurring revenue) ================= */

  const SUB_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

  app.post("/api/v1/subscriptions", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as {
      accountId?: unknown; contractId?: unknown; planName?: unknown; mrrUsd?: unknown;
      billingCycle?: unknown; status?: unknown; startDate?: unknown; endDate?: unknown; renewalDate?: unknown;
    };
    if (typeof body.accountId !== "string" || !TenantId.safeParse(body.accountId).success) {
      return reply.status(400).send({ error: "bad_request", message: "valid accountId is required" });
    }
    const planName = typeof body.planName === "string" ? body.planName.trim() : "";
    if (!planName) {
      return reply.status(400).send({ error: "bad_request", message: "planName is required" });
    }
    if (typeof body.mrrUsd !== "number" || !Number.isFinite(body.mrrUsd) || body.mrrUsd < 0) {
      return reply.status(400).send({ error: "bad_request", message: "mrrUsd must be a non-negative number" });
    }
    const billingCycle =
      body.billingCycle === undefined ? "monthly" : body.billingCycle === "monthly" || body.billingCycle === "annual" ? body.billingCycle : null;
    if (!billingCycle) {
      return reply.status(400).send({ error: "bad_request", message: "billingCycle must be monthly or annual" });
    }
    const status = body.status === undefined ? "trialing" : isSubscriptionStatus(body.status) ? body.status : null;
    if (!status) {
      return reply.status(400).send({ error: "bad_request", message: "status must be trialing, active, cancelled, or past_due" });
    }
    const optDate = (v: unknown): string | null | undefined =>
      v === undefined || v === null ? null : typeof v === "string" && SUB_DATE_RE.test(v) ? v : undefined;
    const startDate = optDate(body.startDate);
    const endDate = optDate(body.endDate);
    const renewalDate = optDate(body.renewalDate);
    if (startDate === undefined || endDate === undefined || renewalDate === undefined) {
      return reply.status(400).send({ error: "bad_request", message: "dates must be YYYY-MM-DD" });
    }
    if (
      body.contractId !== undefined &&
      body.contractId !== null &&
      (typeof body.contractId !== "string" || !TenantId.safeParse(body.contractId).success)
    ) {
      return reply.status(400).send({ error: "bad_request", message: "valid contractId is required when provided" });
    }
    const tenantId = req.ctx.tenantId;
    const subscription = await withTenant(pool, tenantId, async (db) => {
      const account = await getEntity(db, tenantId, body.accountId as string);
      if (!account || account.entityType !== "account") {
        throw Object.assign(new Error("account not found"), { statusCode: 400 });
      }
      if (typeof body.contractId === "string" && body.contractId) {
        const contract = await getEntity(db, tenantId, body.contractId);
        if (!contract || contract.entityType !== "contract") {
          throw Object.assign(new Error("contract not found"), { statusCode: 400 });
        }
      }
      return createSubscription(db, {
        tenantId,
        accountId: body.accountId as string,
        contractId: typeof body.contractId === "string" && body.contractId ? body.contractId : null,
        planName,
        status: status as SubscriptionStatusValue,
        mrrUsd: body.mrrUsd as number,
        billingCycle: billingCycle as "monthly" | "annual",
        startDate,
        endDate,
        renewalDate,
      });
    });
    return reply.status(201).send({ subscription });
  });

  app.get("/api/v1/subscriptions/mrr", async (req) => {
    const tenantId = req.ctx.tenantId;
    const summary = await withTenant(pool, tenantId, (db) => summarizeSubscriptions(db, tenantId));
    return summary;
  });

  app.get("/api/v1/subscriptions/renewals", async (req, reply) => {
    const q = req.query as { withinDays?: string };
    const withinDays = q.withinDays === undefined ? 30 : Number(q.withinDays);
    if (!Number.isInteger(withinDays) || withinDays < 0 || withinDays > 3650) {
      return reply.status(400).send({ error: "bad_request", message: "withinDays must be an integer 0..3650" });
    }
    const tenantId = req.ctx.tenantId;
    const renewals = await withTenant(pool, tenantId, (db) =>
      listUpcomingRenewals(db, tenantId, withinDays, isoDate(new Date())),
    );
    return {
      withinDays,
      renewals: renewals.map((s) => ({ ...s, renewingSoon: true })),
    };
  });

  app.get("/api/v1/subscriptions", async (req, reply) => {
    const q = req.query as { status?: string; accountId?: string; withinDays?: string; limit?: string };
    if (q.status !== undefined && !isSubscriptionStatus(q.status)) {
      return reply.status(400).send({ error: "bad_request", message: "status must be trialing, active, cancelled, or past_due" });
    }
    if (q.accountId && !TenantId.safeParse(q.accountId).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid accountId" });
    }
    const withinDays = q.withinDays === undefined ? 30 : Number(q.withinDays);
    if (!Number.isInteger(withinDays) || withinDays < 0 || withinDays > 3650) {
      return reply.status(400).send({ error: "bad_request", message: "withinDays must be an integer 0..3650" });
    }
    const limit = Math.min(500, Math.max(1, Number(q.limit ?? 200) || 200));
    const tenantId = req.ctx.tenantId;
    const subscriptions = await withTenant(pool, tenantId, (db) =>
      listSubscriptions(db, tenantId, {
        status: q.status as SubscriptionStatusValue | undefined,
        accountId: q.accountId,
        limit,
      }),
    );
    return {
      subscriptions: subscriptions.map((s) => ({
        ...s,
        renewingSoon: isRenewingSoon(s, withinDays),
      })),
    };
  });

  app.get("/api/v1/subscriptions/:id", async (req, reply) => {
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid subscription id" });
    }
    const tenantId = req.ctx.tenantId;
    const subscription = await withTenant(pool, tenantId, (db) => getSubscription(db, tenantId, id));
    if (!subscription) {
      return reply.status(404).send({ error: "not_found", message: "subscription not found" });
    }
    return { subscription: { ...subscription, renewingSoon: isRenewingSoon(subscription, 30) } };
  });

  app.patch("/api/v1/subscriptions/:id/status", async (req, reply) => {
    requireWriter(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid subscription id" });
    }
    const body = (req.body ?? {}) as { status?: unknown };
    if (!isSubscriptionStatus(body.status)) {
      return reply.status(400).send({ error: "bad_request", message: "status must be trialing, active, cancelled, or past_due" });
    }
    const tenantId = req.ctx.tenantId;
    const isAdmin = req.ctx.roles.includes("admin");
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const existing = await getSubscription(db, tenantId, id);
      if (!existing) return { notFound: true as const };
      if (!canTransitionSubscription(existing.status, body.status as SubscriptionStatusValue, isAdmin)) {
        return {
          invalid: {
            from: existing.status,
            to: body.status as SubscriptionStatusValue,
            allowed: allowedSubscriptionTransitions(existing.status, isAdmin),
          },
        };
      }
      const updated = await setSubscriptionStatus(db, tenantId, id, body.status as SubscriptionStatus);
      await recordAudit(db, {
        tenantId,
        actorId: req.ctx.userId,
        action: "subscription.status_changed",
        entityType: "subscription",
        entityId: id,
        details: { from: existing.status, to: body.status, planName: existing.planName },
        ip: req.ip ?? null,
      });
      return { subscription: updated };
    });
    if ("notFound" in outcome && outcome.notFound) {
      return reply.status(404).send({ error: "not_found", message: "subscription not found" });
    }
    if ("invalid" in outcome && outcome.invalid) {
      return reply.status(409).send({
        error: "conflict",
        message: `cannot move subscription from ${outcome.invalid.from} to ${outcome.invalid.to}`,
        allowed: outcome.invalid.allowed,
      });
    }
    return { subscription: "subscription" in outcome ? outcome.subscription : null };
  });

  /* ================= Plan enforcement + user provisioning ================= */

  app.get("/api/v1/admin/plan", async (req) => {
    const tenantId = req.ctx.tenantId;
    const { plan } = await tenantPlanRow(tenantId);
    const limits = planLimitsFor(plan);
    const usersRes = await adminPool.query<{ n: string }>(
      "SELECT count(*)::text AS n FROM users WHERE tenant_id = $1",
      [tenantId],
    );
    const subs = await withTenant(pool, tenantId, (db) => listWebhookSubscriptions(db, tenantId));
    return {
      plan,
      limits,
      usage: {
        users: Number(usersRes.rows[0]?.n ?? 0),
        activeWebhooks: subs.filter((s) => s.active).length,
      },
    };
  });

  app.put("/api/v1/admin/plan", async (req, reply) => {
    requireAdmin(req.ctx);
    const body = (req.body ?? {}) as { plan?: unknown };
    if (typeof body.plan !== "string" || !PLAN_NAMES.includes(body.plan)) {
      return reply.status(400).send({ error: "bad_request", message: `plan must be one of: ${PLAN_NAMES.join(", ")}` });
    }
    const tenantId = req.ctx.tenantId;
    await adminPool.query("UPDATE tenants SET plan = $1 WHERE id = $2", [body.plan, tenantId]);
    return { plan: body.plan, limits: planLimitsFor(body.plan) };
  });

  app.post("/api/v1/users", async (req, reply) => {
    requireAdmin(req.ctx);
    const body = (req.body ?? {}) as { email?: unknown; password?: unknown; roles?: unknown };
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const validRoles = ["admin", "approver", "seller", "viewer"];
    const roles = Array.isArray(body.roles) ? body.roles.filter((r) => typeof r === "string" && validRoles.includes(r)) : [];
    if (!email.includes("@") || password.length < 8 || roles.length === 0) {
      return reply.status(400).send({
        error: "bad_request",
        message: "a valid email, a password of at least 8 characters, and at least one role (admin|approver|seller|viewer) are required",
      });
    }
    const existingGlobal = await adminPool.query(
      "SELECT 1 FROM users WHERE lower(email) = $1 LIMIT 1",
      [email],
    );
    if (existingGlobal.rows.length) {
      return reply.status(409).send({ error: "conflict", message: "an account with this email already exists" });
    }
    const tenantId = req.ctx.tenantId;
    const { plan } = await tenantPlanRow(tenantId);
    const limit = planLimitsFor(plan).maxUsers;
    if (limit !== null) {
      const countRes = await adminPool.query<{ n: string }>(
        "SELECT count(*)::text AS n FROM users WHERE tenant_id = $1",
        [tenantId],
      );
      if (Number(countRes.rows[0]?.n ?? 0) >= limit) {
        return reply.status(403).send({
          error: "forbidden",
          message: `plan ${plan} allows up to ${limit} users — upgrade the workspace plan to add more`,
        });
      }
    }
    const user = await createUser(adminPool, {
      tenantId,
      email,
      passwordHash: await hashPassword(password),
      roles: roles as string[],
    });
    return reply.status(201).send({
      user: { id: user.id, tenantId: user.tenantId, email: user.email, roles: user.roles },
    });
  });

  /* ================= Knowledge base ================= */

  const KB_TRANSITIONS: Record<KnowledgeStatus, KnowledgeStatus[]> = {
    draft: ["pending_review", "published", "archived"],
    pending_review: ["published", "archived"],
    published: ["archived"],
    archived: [],
  };

  app.post("/api/v1/knowledge/articles", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as { title?: unknown; content?: unknown; category?: unknown; tags?: unknown };
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const content = typeof body.content === "string" ? body.content.trim() : "";
    if (!title || !content) {
      return reply.status(400).send({ error: "bad_request", message: "title and content are required" });
    }
    const tags = Array.isArray(body.tags) ? body.tags.filter((t) => typeof t === "string").map((t) => (t as string).trim()).filter(Boolean) : [];
    const tenantId = req.ctx.tenantId;
    const article = await withTenant(pool, tenantId, (db) =>
      createArticle(db, {
        tenantId,
        title,
        content,
        category: typeof body.category === "string" && body.category.trim() ? body.category.trim() : null,
        tags,
        attachments: Array.isArray((body as { attachments?: unknown }).attachments)
          ? ((body as { attachments: unknown[] }).attachments.filter((a) => typeof a === "string") as string[])
          : [],
        authorId: req.ctx.userId,
      }),
    );
    return reply.status(201).send({ article });
  });

  app.get("/api/v1/knowledge/articles", async (req, reply) => {
    const q = req.query as { status?: string; q?: string; category?: string; limit?: string };
    if (q.status !== undefined && q.status !== "draft" && q.status !== "published" && q.status !== "archived") {
      return reply.status(400).send({ error: "bad_request", message: "status must be draft, published, or archived" });
    }
    const limit = Math.min(200, Math.max(1, Number(q.limit ?? 100) || 100));
    const tenantId = req.ctx.tenantId;
    const articles = await withTenant(pool, tenantId, (db) =>
      listArticles(db, tenantId, {
        status: q.status as KnowledgeStatus | undefined,
        q: q.q?.trim() || undefined,
        category: q.category?.trim() || undefined,
        limit,
      }),
    );
    return { articles };
  });

  app.get("/api/v1/knowledge/articles/:id", async (req, reply) => {
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid article id" });
    }
    const tenantId = req.ctx.tenantId;
    const article = await withTenant(pool, tenantId, (db) => getArticle(db, tenantId, id));
    if (!article) {
      return reply.status(404).send({ error: "not_found", message: "article not found" });
    }
    return { article };
  });

  app.patch("/api/v1/knowledge/articles/:id", async (req, reply) => {
    requireWriter(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid article id" });
    }
    const body = (req.body ?? {}) as { title?: unknown; content?: unknown; category?: unknown; tags?: unknown };
    const tenantId = req.ctx.tenantId;
    const article = await withTenant(pool, tenantId, async (db) => {
      const existing = await getArticle(db, tenantId, id);
      if (!existing) return null;
      await snapshotArticleVersion(db, tenantId, existing, req.ctx.userId);
      return updateArticle(db, tenantId, id, {
        title: typeof body.title === "string" && body.title.trim() ? body.title.trim() : undefined,
        content: typeof body.content === "string" && body.content.trim() ? body.content.trim() : undefined,
        category: typeof body.category === "string" ? body.category.trim() || null : undefined,
        tags: Array.isArray(body.tags) ? body.tags.filter((t) => typeof t === "string").map((t) => (t as string).trim()).filter(Boolean) : undefined,
        attachments: Array.isArray((body as { attachments?: unknown }).attachments)
          ? (((body as { attachments: unknown[] }).attachments.filter((a) => typeof a === "string")) as string[])
          : undefined,
      });
    });
    if (!article) {
      return reply.status(404).send({ error: "not_found", message: "article not found" });
    }
    return { article };
  });

  const transitionArticle = async (req: FastifyRequest, reply: { status: (code: number) => { send: (body: unknown) => unknown } }, to: KnowledgeStatus) => {
    requireWriter(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid article id" });
    }
    const tenantId = req.ctx.tenantId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const existing = await getArticle(db, tenantId, id);
      if (!existing) return { notFound: true as const };
      if (!KB_TRANSITIONS[existing.status].includes(to)) {
        return { invalid: { from: existing.status, to, allowed: KB_TRANSITIONS[existing.status] } };
      }
      const article = await setArticleStatus(db, tenantId, id, to);
      return { article };
    });
    if ("notFound" in outcome && outcome.notFound) {
      return reply.status(404).send({ error: "not_found", message: "article not found" });
    }
    if ("invalid" in outcome && outcome.invalid) {
      return reply.status(409).send({
        error: "conflict",
        message: `cannot move article from ${outcome.invalid.from} to ${outcome.invalid.to}`,
        allowed: outcome.invalid.allowed,
      });
    }
    return { article: "article" in outcome ? outcome.article : null };
  };

  app.post("/api/v1/knowledge/articles/:id/submit-review", async (req, reply) =>
    transitionArticle(req, reply, "pending_review"),
  );

  app.post("/api/v1/knowledge/articles/:id/publish", async (req, reply) => {
    requireWriter(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid article id" });
    }
    const tenantId = req.ctx.tenantId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const existing = await getArticle(db, tenantId, id);
      if (!existing) return { notFound: true as const };
      if (existing.status === "pending_review") {
        if (!req.ctx.roles.some((r) => r === "approver" || r === "admin")) {
          return { needsApprover: true as const };
        }
      } else if (!KB_TRANSITIONS[existing.status].includes("published")) {
        return { invalid: { from: existing.status, allowed: KB_TRANSITIONS[existing.status] } };
      }
      return { article: await setArticleStatus(db, tenantId, id, "published") };
    });
    if ("notFound" in outcome && outcome.notFound) {
      return reply.status(404).send({ error: "not_found", message: "article not found" });
    }
    if ("needsApprover" in outcome && outcome.needsApprover) {
      return reply.status(403).send({ error: "forbidden", message: "only approvers or admins can publish articles in review" });
    }
    if ("invalid" in outcome && outcome.invalid) {
      return reply.status(409).send({
        error: "conflict",
        message: `cannot publish article from ${outcome.invalid.from}`,
        allowed: outcome.invalid.allowed,
      });
    }
    return { article: "article" in outcome ? outcome.article : null };
  });
  app.post("/api/v1/knowledge/articles/:id/archive", async (req, reply) => transitionArticle(req, reply, "archived"));

  /* ================= Chatter ================= */

  app.post("/api/v1/chatter/posts", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as { recordType?: unknown; recordId?: unknown; content?: unknown; attachments?: unknown };
    const recordType = typeof body.recordType === "string" ? body.recordType.trim() : "";
    const recordId = typeof body.recordId === "string" ? body.recordId : "";
    const content = typeof body.content === "string" ? body.content.trim() : "";
    if (!recordType || !TenantId.safeParse(recordId).success || !content) {
      return reply.status(400).send({ error: "bad_request", message: "recordType, recordId (uuid), and content are required" });
    }
    const attachments = Array.isArray(body.attachments)
      ? body.attachments.filter((a): a is string => typeof a === "string" && a.length <= 2048).slice(0, 5)
      : [];
    const tenantId = req.ctx.tenantId;
    const authorId = req.ctx.userId;
    if (!authorId || !TenantId.safeParse(authorId).success) {
      return reply.status(400).send({ error: "bad_request", message: "user context required" });
    }
    const post = await withTenant(pool, tenantId, async (db) => {
      if (recordType === "group") {
        const group = await getChatterGroup(db, tenantId, recordId);
        if (!group) {
          throw Object.assign(new Error("group not found"), { statusCode: 400 });
        }
        if (!(await isChatterGroupMember(db, tenantId, recordId, authorId))) {
          throw Object.assign(new Error("you are not a member of this group"), { statusCode: 403 });
        }
      } else {
        const entity = await getEntity(db, tenantId, recordId);
        if (!entity || entity.entityType !== recordType) {
          throw Object.assign(new Error("record not found"), { statusCode: 400 });
        }
      }
      const mentionUserIds = await resolveMentionsInText(db, tenantId, content, authorId);
      const created = await createChatterPost(db, {
        tenantId,
        authorId,
        recordType,
        recordId,
        content,
        attachments,
        tags: parseHashtags(content),
        mentionUserIds,
      });
      await followRecord(db, { tenantId, userId: authorId, recordType, recordId });
      return created;
    });
    if (post.mentionUserIds.length > 0) {
      try {
        const mentioned = await withTenant(pool, tenantId, (db) =>
          db.query<{ email: string }>(
            "SELECT email FROM users WHERE tenant_id = $1 AND id = ANY($2::uuid[])",
            [tenantId, post.mentionUserIds],
          ),
        );
        for (const row of mentioned.rows) {
          await sendExternalEmail(
            row.email,
            "You were mentioned in Action CRM chatter",
            `You were mentioned in a ${recordType} post:\n\n${content}`,
          );
        }
      } catch (err) {
        req.log.error(err);
      }
    }
    return reply.status(201).send({ post });
  });

  app.get("/api/v1/chatter/posts", async (req, reply) => {
    const q = req.query as { recordType?: string; recordId?: string; limit?: string };
    if (!q.recordType || !q.recordId || !TenantId.safeParse(q.recordId).success) {
      return reply.status(400).send({ error: "bad_request", message: "recordType and recordId (uuid) query params are required" });
    }
    const limit = Math.min(100, Math.max(1, Number(q.limit ?? 50) || 50));
    const tenantId = req.ctx.tenantId;
    const recordType = q.recordType;
    const recordId = q.recordId;
    const posts = await withTenant(pool, tenantId, (db) => listRecordPosts(db, tenantId, recordType, recordId, limit));
    return { posts };
  });

  app.post("/api/v1/chatter/posts/:id/comments", async (req, reply) => {
    requireWriter(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid post id" });
    }
    const body = (req.body ?? {}) as { content?: unknown };
    const content = typeof body.content === "string" ? body.content.trim() : "";
    if (!content) {
      return reply.status(400).send({ error: "bad_request", message: "content is required" });
    }
    const tenantId = req.ctx.tenantId;
    const authorId = req.ctx.userId;
    if (!authorId || !TenantId.safeParse(authorId).success) {
      return reply.status(400).send({ error: "bad_request", message: "user context required" });
    }
    const comment = await withTenant(pool, tenantId, async (db) => {
      const post = await getChatterPost(db, tenantId, id);
      if (!post) return null;
      return createChatterComment(db, { tenantId, postId: id, authorId, content });
    });
    if (!comment) {
      return reply.status(404).send({ error: "not_found", message: "post not found" });
    }
    return reply.status(201).send({ comment });
  });

  app.post("/api/v1/chatter/follow", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as { recordType?: unknown; recordId?: unknown };
    const recordType = typeof body.recordType === "string" ? body.recordType.trim() : "";
    const recordId = typeof body.recordId === "string" ? body.recordId : "";
    if (!recordType || !TenantId.safeParse(recordId).success) {
      return reply.status(400).send({ error: "bad_request", message: "recordType and recordId (uuid) are required" });
    }
    const tenantId = req.ctx.tenantId;
    const userId = req.ctx.userId;
    if (!userId || !TenantId.safeParse(userId).success) {
      return reply.status(400).send({ error: "bad_request", message: "user context required" });
    }
    await withTenant(pool, tenantId, async (db) => {
      const entity = await getEntity(db, tenantId, recordId);
      if (!entity || entity.entityType !== recordType) {
        throw Object.assign(new Error("record not found"), { statusCode: 400 });
      }
      await followRecord(db, { tenantId, userId, recordType, recordId });
    });
    return { following: true };
  });

  app.post("/api/v1/chatter/unfollow", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as { recordType?: unknown; recordId?: unknown };
    const recordType = typeof body.recordType === "string" ? body.recordType.trim() : "";
    const recordId = typeof body.recordId === "string" ? body.recordId : "";
    if (!recordType || !TenantId.safeParse(recordId).success) {
      return reply.status(400).send({ error: "bad_request", message: "recordType and recordId (uuid) are required" });
    }
    const tenantId = req.ctx.tenantId;
    const userId = req.ctx.userId;
    if (!userId || !TenantId.safeParse(userId).success) {
      return reply.status(400).send({ error: "bad_request", message: "user context required" });
    }
    const removed = await withTenant(pool, tenantId, (db) =>
      unfollowRecord(db, { tenantId, userId, recordType, recordId }),
    );
    return { following: false, removed };
  });

  app.get("/api/v1/chatter/feed", async (req, reply) => {
    const tenantId = req.ctx.tenantId;
    const userId = req.ctx.userId;
    if (!userId || !TenantId.safeParse(userId).success) {
      return reply.status(400).send({ error: "bad_request", message: "user context required" });
    }
    const q = req.query as { limit?: string };
    const limit = Math.min(100, Math.max(1, Number(q.limit ?? 50) || 50));
    const posts = await withTenant(pool, tenantId, async (db) => {
      const followed = await listFeedPosts(db, tenantId, userId, limit);
      const groups = await listChatterGroupsForUser(db, tenantId, userId);
      const groupPosts = [];
      for (const g of groups) {
        groupPosts.push(...(await listRecordPosts(db, tenantId, "group", g.id, 20)));
      }
      return [...followed, ...groupPosts]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, limit);
    });
    return { posts };
  });

  app.get("/api/v1/chatter/mentions", async (req, reply) => {
    const tenantId = req.ctx.tenantId;
    const userId = req.ctx.userId;
    if (!userId || !TenantId.safeParse(userId).success) {
      return reply.status(400).send({ error: "bad_request", message: "user context required" });
    }
    const posts = await withTenant(pool, tenantId, (db) => listMentionsForUser(db, tenantId, userId, 20));
    return { posts };
  });

  /* ================= Territory management ================= */

  app.post("/api/v1/territories", async (req, reply) => {
    requireAdmin(req.ctx);
    const body = (req.body ?? {}) as { name?: unknown; type?: unknown; criteria?: unknown; ownerId?: unknown; parentId?: unknown };
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const criteria = parseTerritoryCriteria(body.criteria);
    if (!name || !criteria) {
      return reply.status(400).send({
        error: "bad_request",
        message: "name and criteria [{field, op: equals|contains|gte|lte, value}] are required",
      });
    }
    const type =
      body.type === undefined ? "region" : body.type === "region" || body.type === "industry" || body.type === "size" || body.type === "custom" ? body.type : null;
    if (!type) {
      return reply.status(400).send({ error: "bad_request", message: "type must be region, industry, size, or custom" });
    }
    const tenantId = req.ctx.tenantId;
    const territory = await withTenant(pool, tenantId, async (db) => {
      let ownerId: string | null = null;
      if (typeof body.ownerId === "string" && body.ownerId) {
        if (!TenantId.safeParse(body.ownerId).success) {
          throw Object.assign(new Error("valid ownerId is required when provided"), { statusCode: 400 });
        }
        const user = await db.query<{ id: string }>(
          "SELECT id FROM users WHERE tenant_id = $1 AND id = $2",
          [tenantId, body.ownerId],
        );
        if (!user.rows[0]) throw Object.assign(new Error("owner not found in tenant"), { statusCode: 400 });
        ownerId = body.ownerId;
      }
      let parentId: string | null = null;
      if (typeof body.parentId === "string" && body.parentId) {
        if (!TenantId.safeParse(body.parentId).success) {
          throw Object.assign(new Error("valid parentId is required when provided"), { statusCode: 400 });
        }
        const parent = await getTerritory(db, tenantId, body.parentId);
        if (!parent) throw Object.assign(new Error("parent territory not found"), { statusCode: 400 });
        parentId = body.parentId;
      }
      return createTerritory(db, { tenantId, name, type, criteria, ownerId, parentId });
    });
    return reply.status(201).send({ territory, reps: [] });
  });

  app.get("/api/v1/territories", async (req) => {
    const tenantId = req.ctx.tenantId;
    const territories = await withTenant(pool, tenantId, async (db) => {
      const all = await listTerritories(db, tenantId);
      const out = [];
      for (const t of all) {
        out.push({ ...t, reps: await listTerritoryRepIds(db, tenantId, t.id) });
      }
      return out;
    });
    return { territories };
  });

  app.post("/api/v1/territories/:id/reps", async (req, reply) => {
    requireAdmin(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid territory id" });
    }
    const body = (req.body ?? {}) as { userId?: unknown };
    if (typeof body.userId !== "string" || !TenantId.safeParse(body.userId).success) {
      return reply.status(400).send({ error: "bad_request", message: "valid userId is required" });
    }
    const tenantId = req.ctx.tenantId;
    const userId = body.userId;
    const added = await withTenant(pool, tenantId, async (db) => {
      const territory = await getTerritory(db, tenantId, id);
      if (!territory) return false;
      const user = await db.query<{ id: string }>(
        "SELECT id FROM users WHERE tenant_id = $1 AND id = $2",
        [tenantId, userId],
      );
      if (!user.rows[0]) throw Object.assign(new Error("user not found in tenant"), { statusCode: 400 });
      await addTerritoryRep(db, { tenantId, territoryId: id, userId });
      return true;
    });
    if (!added) {
      return reply.status(404).send({ error: "not_found", message: "territory not found" });
    }
    return { added: true };
  });

  app.delete("/api/v1/territories/:id/reps/:userId", async (req, reply) => {
    requireAdmin(req.ctx);
    const { id, userId } = req.params as { id: string; userId: string };
    if (!TenantId.safeParse(id).success || !TenantId.safeParse(userId).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid territory or user id" });
    }
    const tenantId = req.ctx.tenantId;
    const removed = await withTenant(pool, tenantId, (db) =>
      removeTerritoryRep(db, { tenantId, territoryId: id, userId }),
    );
    return { removed };
  });

  app.delete("/api/v1/territories/:id", async (req, reply) => {
    requireAdmin(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid territory id" });
    }
    const tenantId = req.ctx.tenantId;
    const deleted = await withTenant(pool, tenantId, (db) => deleteTerritory(db, tenantId, id));
    if (!deleted) {
      return reply.status(404).send({ error: "not_found", message: "territory not found" });
    }
    return { deleted: true };
  });

  app.post("/api/v1/territories/:id/assign-account", async (req, reply) => {
    requireWriter(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid territory id" });
    }
    const body = (req.body ?? {}) as { accountId?: unknown };
    if (typeof body.accountId !== "string" || !TenantId.safeParse(body.accountId).success) {
      return reply.status(400).send({ error: "bad_request", message: "valid accountId is required" });
    }
    const tenantId = req.ctx.tenantId;
    const accountId = body.accountId;
    const result = await withTenant(pool, tenantId, async (db) => {
      const territory = await getTerritory(db, tenantId, id);
      if (!territory) return { notFound: true as const };
      const account = await getEntity(db, tenantId, accountId);
      if (!account || account.entityType !== "account") {
        throw Object.assign(new Error("account not found"), { statusCode: 400 });
      }
      const fields = new Map(
        (await listCurrentFields(db, tenantId, accountId)).map((f) => [f.field, f.value]),
      );
      const criteria = (Array.isArray(territory.criteria) ? territory.criteria : []) as TerritoryCriterion[];
      if (!matchesCriteria(fields, criteria)) return { assigned: false as const };
      let owner = territory.ownerId;
      if (!owner) {
        const repIds = await listTerritoryRepIds(db, tenantId, territory.id);
        owner = repIds[0] ?? null;
      }
      const base = { tenantId, entityId: accountId, sourceId: "territory:manual-assign", confidence: 1, model: "territory/manual", promptVersion: "v1" };
      await setField(db, { ...base, field: "territoryId", value: territory.id });
      if (owner) await setField(db, { ...base, field: "ownerId", value: owner });
      return { assigned: true as const, ownerId: owner, territoryId: territory.id };
    });
    if ("notFound" in result && result.notFound) {
      return reply.status(404).send({ error: "not_found", message: "territory not found" });
    }
    return result;
  });

  app.get("/api/v1/territories/mine/accounts", async (req, reply) => {
    const tenantId = req.ctx.tenantId;
    const userId = req.ctx.userId;
    if (!userId || !TenantId.safeParse(userId).success) {
      return reply.status(400).send({ error: "bad_request", message: "user context required" });
    }
    const accounts = await withTenant(pool, tenantId, async (db) => {
      const mine = await listTerritories(db, tenantId);
      const repTerritoryIds = new Set(await listTerritoryIdsForUser(db, tenantId, userId));
      const directMine = mine.filter((t) => t.ownerId === userId || repTerritoryIds.has(t.id));
      if (directMine.length === 0) return [];
      const expandedIds = new Set<string>();
      for (const t of directMine) {
        for (const id of await territorySubtreeIds(db, tenantId, t.id)) expandedIds.add(id);
      }
      const myTerritories = mine.filter((t) => expandedIds.has(t.id));
      const myIds = expandedIds;
      const allAccounts = await listEntities(db, tenantId, "account");
      const fieldsByAccount = await currentFieldsForType(db, tenantId, "account", ["region", "industry", "segment", "ownerId", "territoryId", "headcount", "annualRevenueUsd"]);
      const out = [];
      for (const account of allAccounts) {
        const fields = fieldsByAccount.get(account.id) ?? new Map<string, unknown>();
        const stamped = fields.get("territoryId");
        const byStamp = typeof stamped === "string" && myIds.has(stamped);
        const byCriteria = !byStamp && myTerritories.some((t) => {
          const criteria = (Array.isArray(t.criteria) ? t.criteria : []) as TerritoryCriterion[];
          return criteria.length > 0 && matchesCriteria(fields, criteria);
        });
        if (byStamp || byCriteria) {
          out.push({
            id: account.id,
            name: account.name,
            territoryId: typeof stamped === "string" ? stamped : null,
            ownerId: typeof fields.get("ownerId") === "string" ? (fields.get("ownerId") as string) : null,
          });
        }
      }
      return out;
    });
    return { accounts };
  });

  /* ================= Omnichannel routing + SLA ================= */

  app.post("/api/v1/omnichannel/queues", async (req, reply) => {
    requireAdmin(req.ctx);
    const body = (req.body ?? {}) as { name?: unknown; type?: unknown; isDefault?: unknown; firstResponseHours?: unknown; resolutionHours?: unknown };
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name) {
      return reply.status(400).send({ error: "bad_request", message: "name is required" });
    }
    const type = body.type === undefined ? "support" : body.type === "support" || body.type === "sales" || body.type === "billing" ? body.type : null;
    if (!type) {
      return reply.status(400).send({ error: "bad_request", message: "type must be support, sales, or billing" });
    }
    const hours = (v: unknown, fallback: number): number | null =>
      v === undefined ? fallback : typeof v === "number" && Number.isInteger(v) && v > 0 && v <= 8760 ? v : null;
    const firstResponseHours = hours(body.firstResponseHours, 4);
    const resolutionHours = hours(body.resolutionHours, 24);
    if (firstResponseHours === null || resolutionHours === null) {
      return reply.status(400).send({ error: "bad_request", message: "firstResponseHours/resolutionHours must be positive integers" });
    }
    const tenantId = req.ctx.tenantId;
    const queue = await withTenant(pool, tenantId, (db) =>
      createCaseQueue(db, {
        tenantId,
        name,
        type,
        isDefault: body.isDefault === true,
        firstResponseHours,
        resolutionHours,
      }),
    );
    return reply.status(201).send({ queue });
  });

  app.get("/api/v1/omnichannel/queues", async (req) => {
    const tenantId = req.ctx.tenantId;
    const queues = await withTenant(pool, tenantId, (db) => listCaseQueues(db, tenantId));
    return { queues };
  });

  app.post("/api/v1/omnichannel/rules", async (req, reply) => {
    requireAdmin(req.ctx);
    const body = (req.body ?? {}) as {
      queueId?: unknown; name?: unknown; conditionField?: unknown; conditionOp?: unknown; conditionValue?: unknown;
      assigneeType?: unknown; assigneeUserId?: unknown; roundRobinUserIds?: unknown; priority?: unknown;
    };
    if (typeof body.queueId !== "string" || !TenantId.safeParse(body.queueId).success) {
      return reply.status(400).send({ error: "bad_request", message: "valid queueId is required" });
    }
    const conditionField = typeof body.conditionField === "string" ? body.conditionField.trim() : "";
    const conditionValue = typeof body.conditionValue === "string" ? body.conditionValue : "";
    const conditionOp = body.conditionOp;
    if (!conditionField || (conditionOp !== "equals" && conditionOp !== "contains" && conditionOp !== "gte" && conditionOp !== "lte")) {
      return reply.status(400).send({ error: "bad_request", message: "conditionField, conditionOp (equals|contains|gte|lte), and conditionValue are required" });
    }
    const assigneeType = body.assigneeType;
    if (assigneeType !== "user" && assigneeType !== "queue" && assigneeType !== "round_robin" && assigneeType !== "least_busy" && assigneeType !== "skill") {
      return reply.status(400).send({ error: "bad_request", message: "assigneeType must be user, queue, round_robin, least_busy, or skill" });
    }
    const roundRobinUserIds = Array.isArray(body.roundRobinUserIds)
      ? body.roundRobinUserIds.filter((v) => typeof v === "string" && TenantId.safeParse(v).success)
      : [];
    if (assigneeType === "user" && (typeof body.assigneeUserId !== "string" || !TenantId.safeParse(body.assigneeUserId).success)) {
      return reply.status(400).send({ error: "bad_request", message: "valid assigneeUserId is required for user assignment" });
    }
    if ((assigneeType === "round_robin" || assigneeType === "least_busy") && roundRobinUserIds.length === 0) {
      return reply.status(400).send({ error: "bad_request", message: "roundRobinUserIds must contain at least one candidate user id" });
    }
    const priority =
      body.priority === undefined ? 100 : typeof body.priority === "number" && Number.isInteger(body.priority) ? body.priority : null;
    if (priority === null) {
      return reply.status(400).send({ error: "bad_request", message: "priority must be an integer" });
    }
    const tenantId = req.ctx.tenantId;
    const rule = await withTenant(pool, tenantId, async (db) => {
      const queue = await getCaseQueue(db, tenantId, body.queueId as string);
      if (!queue) throw Object.assign(new Error("queue not found"), { statusCode: 400 });
      const validUser = async (userId: string) => {
        const r = await db.query<{ id: string }>(
          "SELECT id FROM users WHERE tenant_id = $1 AND id = $2",
          [tenantId, userId],
        );
        return Boolean(r.rows[0]);
      };
      if (assigneeType === "user" && !(await validUser(body.assigneeUserId as string))) {
        throw Object.assign(new Error("assignee user not found in tenant"), { statusCode: 400 });
      }
      for (const uid of roundRobinUserIds) {
        if (!(await validUser(uid))) throw Object.assign(new Error("round-robin user not found in tenant"), { statusCode: 400 });
      }
      return createAssignmentRule(db, {
        tenantId,
        queueId: body.queueId as string,
        name: typeof body.name === "string" && body.name.trim() ? body.name.trim() : null,
        conditionField,
        conditionOp,
        conditionValue,
        assigneeType,
        assigneeUserId: assigneeType === "user" ? (body.assigneeUserId as string) : null,
        roundRobinUserIds,
        priority,
      });
    });
    return reply.status(201).send({ rule });
  });

  app.get("/api/v1/omnichannel/rules", async (req) => {
    const tenantId = req.ctx.tenantId;
    const rules = await withTenant(pool, tenantId, (db) => listAssignmentRules(db, tenantId));
    return { rules };
  });

  app.get("/api/v1/omnichannel/sla", async (req) => {
    const tenantId = req.ctx.tenantId;
    const q = req.query as { limit?: string; breachedOnly?: string };
    const limit = Math.min(200, Math.max(1, Number(q.limit ?? 100) || 100));
    const records = await withTenant(pool, tenantId, async (db) => {
      const all = await listSlaRecords(db, tenantId, limit);
      const caseFields = await currentFieldsForType(db, tenantId, "case", ["subject", "status"]);
      const now = new Date();
      return all.map((s) => {
        const breach = slaBreach(s, now);
        return {
          ...s,
          ...breach,
          caseSubject: String(caseFields.get(s.caseId)?.get("subject") ?? "Case"),
          caseStatus: String(caseFields.get(s.caseId)?.get("status") ?? "new"),
        };
      });
    });
    const filtered = q.breachedOnly === "true" ? records.filter((r) => r.breached) : records;
    return { sla: filtered };
  });

  app.post("/api/v1/omnichannel/cases/:id/assign", async (req, reply) => {
    requireWriter(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid case id" });
    }
    const body = (req.body ?? {}) as { userId?: unknown; queueId?: unknown };
    const hasUser = typeof body.userId === "string" && body.userId.length > 0;
    const hasQueue = typeof body.queueId === "string" && body.queueId.length > 0;
    if (!hasUser && !hasQueue) {
      return reply.status(400).send({ error: "bad_request", message: "userId and/or queueId is required" });
    }
    if (hasUser && !TenantId.safeParse(body.userId as string).success) {
      return reply.status(400).send({ error: "bad_request", message: "valid userId is required" });
    }
    if (hasQueue && !TenantId.safeParse(body.queueId as string).success) {
      return reply.status(400).send({ error: "bad_request", message: "valid queueId is required" });
    }
    const tenantId = req.ctx.tenantId;
    const result = await withTenant(pool, tenantId, async (db) => {
      const entity = await getEntity(db, tenantId, id);
      if (!entity || entity.entityType !== "case") return null;
      const base = { tenantId, entityId: id, sourceId: "omnichannel:manual-assign", confidence: 1, model: "omnichannel/manual", promptVersion: "v1" };
      if (hasUser) {
        const user = await db.query<{ id: string }>(
          "SELECT id FROM users WHERE tenant_id = $1 AND id = $2",
          [tenantId, body.userId as string],
        );
        if (!user.rows[0]) return { badUser: true as const };
        await setField(db, { ...base, field: "ownerId", value: body.userId as string });
      }
      if (hasQueue) {
        const queue = await getCaseQueue(db, tenantId, body.queueId as string);
        if (!queue) return { badQueue: true as const };
        await setField(db, { ...base, field: "queueId", value: queue.id });
        const existing = await getSlaRecord(db, tenantId, id);
        if (!existing) {
          const created = new Date(entity.createdAt);
          const { firstResponseDue, resolutionDue } = slaDueTimes(created, queue.firstResponseHours, queue.resolutionHours);
          await createSlaRecord(db, { tenantId, caseId: id, queueId: queue.id, firstResponseDue, resolutionDue });
        }
      }
      await recordAudit(db, {
        tenantId,
        actorId: req.ctx.userId,
        action: "omnichannel.case_assigned",
        entityType: "case",
        entityId: id,
        details: { userId: hasUser ? (body.userId as string) : null, queueId: hasQueue ? (body.queueId as string) : null },
        ip: req.ip ?? null,
      });
      return { assigned: true as const };
    });
    if (!result) {
      return reply.status(404).send({ error: "not_found", message: "case not found" });
    }
    if ("badUser" in result && result.badUser) {
      return reply.status(400).send({ error: "bad_request", message: "user not found in tenant" });
    }
    if ("badQueue" in result && result.badQueue) {
      return reply.status(400).send({ error: "bad_request", message: "queue not found" });
    }
    return { assigned: true };
  });

  /* ================= Customer portal: profile, quotes, documents, knowledge ================= */

  const portalEmail = (raw: unknown): string =>
    typeof raw === "string" ? raw.trim().toLowerCase() : "";

  app.get("/api/v1/portal/profile", async (req, reply) => {
    const identity = await resolvePortalIdentity(req);
    const tenantId = identity?.tenantId ?? (await resolvePortalTenant(req));
    if (!tenantId) {
      return reply.status(404).send({ error: "not_found", message: "unknown workspace" });
    }
    const email = identity?.email ?? portalEmail((req.query as { email?: unknown }).email);
    if (!email.includes("@")) {
      return reply.status(400).send({ error: "bad_request", message: "email query param is required" });
    }
    const profile = await withTenant(pool, tenantId, async (db) => {
      const found = await portalPersonByEmail(db, tenantId, email);
      if (!found) return null;
      const fields: Record<string, unknown> = {};
      for (const [k, v] of found.fields) fields[k] = v;
      return { person: { id: found.entity.id, name: found.entity.name, email, fields } };
    });
    if (!profile) {
      return reply.status(404).send({ error: "not_found", message: "no contact found for this email" });
    }
    return profile;
  });

  const PORTAL_PROFILE_FIELDS = ["phone", "title", "company", "address"];

  app.put("/api/v1/portal/profile", async (req, reply) => {
    const identity = await resolvePortalIdentity(req);
    const tenantId = identity?.tenantId ?? (await resolvePortalTenant(req));
    if (!tenantId) {
      return reply.status(404).send({ error: "not_found", message: "unknown workspace" });
    }
    const body = (req.body ?? {}) as { email?: unknown; field?: unknown; value?: unknown };
    const email = identity?.email ?? portalEmail(body.email);
    const field = typeof body.field === "string" ? body.field.trim() : "";
    const value = typeof body.value === "string" ? body.value.trim() : "";
    if (!email.includes("@") || !value) {
      return reply.status(400).send({ error: "bad_request", message: "email and value are required" });
    }
    if (!PORTAL_PROFILE_FIELDS.includes(field)) {
      return reply.status(400).send({
        error: "bad_request",
        message: `field must be one of: ${PORTAL_PROFILE_FIELDS.join(", ")} (email changes need verification)`,
      });
    }
    const change = await withTenant(pool, tenantId, async (db) => {
      const found = await portalPersonByEmail(db, tenantId, email);
      if (!found) return null;
      const current = found.fields.get(field);
      return createProfileChange(db, {
        tenantId,
        personId: found.entity.id,
        requesterEmail: email,
        field,
        currentValue: typeof current === "string" || typeof current === "number" ? String(current) : null,
        requestedValue: value,
      });
    });
    if (!change) {
      return reply.status(404).send({ error: "not_found", message: "no contact found for this email" });
    }
    return reply.status(201).send({ change });
  });

  app.get("/api/v1/admin/portal-profile-changes", async (req, reply) => {
    requireAdmin(req.ctx);
    const q = req.query as { status?: string };
    const status =
      q.status === "pending" || q.status === "applied" || q.status === "rejected" ? q.status : undefined;
    if (q.status !== undefined && !status) {
      return reply.status(400).send({ error: "bad_request", message: "status must be pending, applied, or rejected" });
    }
    const tenantId = req.ctx.tenantId;
    const changes = await withTenant(pool, tenantId, (db) =>
      listProfileChanges(db, tenantId, status as "pending" | undefined, 100),
    );
    return { changes };
  });

  const decidePortalProfileChange = async (
    req: FastifyRequest,
    reply: { status: (code: number) => { send: (body: unknown) => unknown } },
    decision: "applied" | "rejected",
  ) => {
    requireAdmin(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid change id" });
    }
    const tenantId = req.ctx.tenantId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const existing = await getProfileChange(db, tenantId, id);
      if (!existing) return { notFound: true as const };
      if (existing.status !== "pending") return { conflict: existing.status };
      if (decision === "applied") {
        await setField(db, {
          tenantId,
          entityId: existing.personId,
          field: existing.field,
          value: existing.requestedValue,
          sourceId: `portal-profile:${id}`,
          confidence: 1,
          model: "portal/profile-approved",
          promptVersion: "v1",
        });
      }
      const decided = await decideProfileChange(db, tenantId, id, {
        status: decision,
        decidedBy: req.ctx.userId,
      });
      await recordAudit(db, {
        tenantId,
        actorId: req.ctx.userId,
        action: decision === "applied" ? "portal_profile.applied" : "portal_profile.rejected",
        entityType: "person",
        entityId: existing.personId,
        details: { changeId: id, field: existing.field, requestedValue: existing.requestedValue },
        ip: req.ip ?? null,
      });
      return { change: decided };
    });
    if ("notFound" in outcome && outcome.notFound) {
      return reply.status(404).send({ error: "not_found", message: "change not found" });
    }
    if ("conflict" in outcome && outcome.conflict) {
      return reply.status(409).send({ error: "conflict", message: `change already ${outcome.conflict}` });
    }
    return { change: "change" in outcome ? outcome.change : null };
  };

  app.post("/api/v1/admin/portal-profile-changes/:id/approve", async (req, reply) =>
    decidePortalProfileChange(req, reply, "applied"),
  );
  app.post("/api/v1/admin/portal-profile-changes/:id/reject", async (req, reply) =>
    decidePortalProfileChange(req, reply, "rejected"),
  );

  const portalQuoteExpired = (fields: Map<string, unknown>): boolean => {
    const status = String(fields.get("status") ?? "");
    if (status === "expired") return true;
    const validUntil = fields.get("validUntil");
    if (typeof validUntil === "string") {
      const at = new Date(validUntil).getTime();
      if (!Number.isNaN(at) && at < Date.now()) return true;
    }
    return false;
  };

  app.get("/api/v1/portal/quotes", async (req, reply) => {
    const identity = await resolvePortalIdentity(req);
    const tenantId = identity?.tenantId ?? (await resolvePortalTenant(req));
    if (!tenantId) {
      return reply.status(404).send({ error: "not_found", message: "unknown workspace" });
    }
    const email = identity?.email ?? portalEmail((req.query as { email?: unknown }).email);
    if (!email.includes("@")) {
      return reply.status(400).send({ error: "bad_request", message: "email query param is required" });
    }
    const quotes = await withTenant(pool, tenantId, async (db) => {
      const all = await listEntities(db, tenantId, "quote", { order: "desc" });
      const fieldsByQuote = await currentFieldsForType(db, tenantId, "quote", ["status", "totalUsd", "validUntil", "accountId", "dealId", "contactEmail"]);
      const out = [];
      for (const quote of all) {
        const f = fieldsByQuote.get(quote.id) ?? new Map<string, unknown>();
        if (!(await portalQuoteVisibleTo(db, tenantId, f, email))) continue;
        out.push({
          id: quote.id,
          name: quote.name,
          status: String(f.get("status") ?? "draft"),
          totalUsd: typeof f.get("totalUsd") === "number" ? (f.get("totalUsd") as number) : null,
          validUntil: typeof f.get("validUntil") === "string" ? (f.get("validUntil") as string) : null,
          expired: portalQuoteExpired(f),
          createdAt: quote.createdAt,
        });
      }
      return out;
    });
    return { quotes };
  });

  app.get("/api/v1/portal/quotes/:id", async (req, reply) => {
    const identity = await resolvePortalIdentity(req);
    const tenantId = identity?.tenantId ?? (await resolvePortalTenant(req));
    if (!tenantId) {
      return reply.status(404).send({ error: "not_found", message: "unknown workspace" });
    }
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid quote id" });
    }
    const email = identity?.email ?? portalEmail((req.query as { email?: unknown }).email);
    if (!email.includes("@")) {
      return reply.status(400).send({ error: "bad_request", message: "email query param is required" });
    }
    const detail = await withTenant(pool, tenantId, async (db) => {
      const entity = await getEntity(db, tenantId, id);
      if (!entity || entity.entityType !== "quote") return null;
      const fields = new Map(
        (await listCurrentFields(db, tenantId, id)).map((f) => [f.field, f.value]),
      );
      if (!(await portalQuoteVisibleTo(db, tenantId, fields, email))) return null;
      return {
        id: entity.id,
        name: entity.name,
        status: String(fields.get("status") ?? "draft"),
        totalUsd: typeof fields.get("totalUsd") === "number" ? (fields.get("totalUsd") as number) : null,
        subtotalUsd: typeof fields.get("subtotalUsd") === "number" ? (fields.get("subtotalUsd") as number) : null,
        discountPct: typeof fields.get("discountPct") === "number" ? (fields.get("discountPct") as number) : null,
        validUntil: typeof fields.get("validUntil") === "string" ? (fields.get("validUntil") as string) : null,
        expired: portalQuoteExpired(fields),
        lines: Array.isArray(fields.get("lines")) ? fields.get("lines") : [],
      };
    });
    if (!detail) {
      return reply.status(404).send({ error: "not_found", message: "quote not found" });
    }
    return { quote: detail };
  });

  app.post("/api/v1/portal/quotes/:id/respond", async (req, reply) => {
    const identity = await resolvePortalIdentity(req);
    const tenantId = identity?.tenantId ?? (await resolvePortalTenant(req));
    if (!tenantId) {
      return reply.status(404).send({ error: "not_found", message: "unknown workspace" });
    }
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid quote id" });
    }
    const body = (req.body ?? {}) as { email?: unknown; action?: unknown };
    const email = identity?.email ?? portalEmail(body.email);
    const action = body.action;
    if (!email.includes("@") || (action !== "accept" && action !== "decline")) {
      return reply.status(400).send({ error: "bad_request", message: "email and action (accept|decline) are required" });
    }
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const entity = await getEntity(db, tenantId, id);
      if (!entity || entity.entityType !== "quote") return { notFound: true as const };
      const fields = new Map(
        (await listCurrentFields(db, tenantId, id)).map((f) => [f.field, f.value]),
      );
      if (!(await portalQuoteVisibleTo(db, tenantId, fields, email))) return { notFound: true as const };
      const status = String(fields.get("status") ?? "draft");
      if (portalQuoteExpired(fields)) return { expired: true as const };
      if (status !== "sent") {
        return { conflict: status };
      }
      const nextStatus = action === "accept" ? "accepted" : "rejected";
      await setField(db, {
        tenantId,
        entityId: id,
        field: "status",
        value: nextStatus,
        sourceId: `portal:${email}`,
        confidence: 1,
        model: "portal/respond",
        promptVersion: "v1",
      });
      await recordAudit(db, {
        tenantId,
        actorId: null,
        action: action === "accept" ? "quote.accepted" : "quote.declined",
        entityType: "quote",
        entityId: id,
        details: { via: "portal", email },
      });
      return { quoteId: id, status: nextStatus };
    });
    if ("notFound" in outcome && outcome.notFound) {
      return reply.status(404).send({ error: "not_found", message: "quote not found" });
    }
    if ("expired" in outcome && outcome.expired) {
      return reply.status(409).send({ error: "conflict", message: "quote has expired and can no longer be accepted or declined" });
    }
    if ("conflict" in outcome && outcome.conflict) {
      return reply.status(409).send({ error: "conflict", message: `quote is ${outcome.conflict} and cannot be responded to` });
    }
    if ("status" in outcome && outcome.status === "accepted") {
      try {
        await emitIntegrationEvent(tenantId, "quote.accepted", { quoteId: id }, `quote.accepted:${id}`);
      } catch (err) {
        req.log.error(err);
      }
    }
    return reply.status(200).send({ quote: outcome });
  });

  app.get("/api/v1/portal/documents", async (req, reply) => {
    const identity = await resolvePortalIdentity(req);
    const tenantId = identity?.tenantId ?? (await resolvePortalTenant(req));
    if (!tenantId) {
      return reply.status(404).send({ error: "not_found", message: "unknown workspace" });
    }
    const q = req.query as { email?: unknown; kind?: string };
    const email = identity?.email ?? portalEmail(q.email);
    if (!email.includes("@")) {
      return reply.status(400).send({ error: "bad_request", message: "email query param is required" });
    }
    const documents = await withTenant(pool, tenantId, async (db) => {
      const all = await listEntities(db, tenantId, "document", { order: "desc" });
      const fieldsByDoc = await currentFieldsForType(db, tenantId, "document", ["title", "kind", "status", "url", "accountId", "dealId", "contactEmail", "expiresAt"]);
      const out = [];
      const todayIso = isoDate(new Date());
      for (const doc of all) {
        const f = fieldsByDoc.get(doc.id) ?? new Map<string, unknown>();
        const kind = String(f.get("kind") ?? "other");
        if (q.kind && kind !== q.kind) continue;
        const expiresAt = typeof f.get("expiresAt") === "string" ? (f.get("expiresAt") as string) : null;
        if (expiresAt && expiresAt < todayIso) continue;
        if (!(await portalDocumentVisibleTo(db, tenantId, f, email))) continue;
        out.push({
          id: doc.id,
          title: String(f.get("title") ?? doc.name ?? "Document"),
          kind,
          status: String(f.get("status") ?? "draft"),
          url: typeof f.get("url") === "string" ? (f.get("url") as string) : null,
          expiresAt,
          createdAt: doc.createdAt,
        });
      }
      return out;
    });
    return { documents };
  });

  app.get("/api/v1/portal/knowledge", async (req, reply) => {
    const tenantId = await resolvePortalTenant(req);
    if (!tenantId) {
      return reply.status(404).send({ error: "not_found", message: "unknown workspace" });
    }
    const q = req.query as { q?: string; category?: string };
    const articles = await withTenant(pool, tenantId, (db) =>
      listArticles(db, tenantId, {
        status: "published",
        q: q.q?.trim() || undefined,
        category: q.category?.trim() || undefined,
        limit: 100,
      }),
    );
    return { articles };
  });

  app.get("/api/v1/portal/knowledge/:id", async (req, reply) => {
    const tenantId = await resolvePortalTenant(req);
    if (!tenantId) {
      return reply.status(404).send({ error: "not_found", message: "unknown workspace" });
    }
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid article id" });
    }
    const article = await withTenant(pool, tenantId, async (db) => {
      const found = await getArticle(db, tenantId, id);
      if (!found || found.status !== "published") return null;
      await incrementArticleView(db, tenantId, id);
      const summary = await articleRatingSummary(db, tenantId, id);
      return { article: { ...found, viewCount: found.viewCount + 1 }, rating: summary ?? { helpful: 0, notHelpful: 0 } };
    });
    if (!article) {
      return reply.status(404).send({ error: "not_found", message: "article not found" });
    }
    return article;
  });

  /* ================= Vertical pack selection ================= */

  app.get("/api/v1/meta/packs", async () => {
    return {
      packs: listPacks().map((p) => ({
        id: p.id,
        name: p.name,
        terminology: p.terminology ?? {},
        stagePipeline: p.stagePipeline,
      })),
    };
  });

  app.put("/api/v1/admin/pack", async (req, reply) => {
    requireAdmin(req.ctx);
    const body = (req.body ?? {}) as { packId?: unknown };
    const packId = typeof body.packId === "string" ? body.packId : "";
    let pack;
    try {
      pack = getPack(packId);
    } catch {
      return reply.status(400).send({ error: "bad_request", message: `unknown pack: ${packId}` });
    }
    const tenantId = req.ctx.tenantId;
    await adminPool.query("UPDATE tenants SET pack_id = $1 WHERE id = $2", [packId, tenantId]);
    const seeded = await withTenant(pool, tenantId, (db) => seedPackFields(db, tenantId, pack));
    return { pack: { id: pack.id, name: pack.name }, seededFields: seeded };
  });

  /* ================= Vendor portal ================= */

  app.post("/api/v1/vendor/auth/register", async (req, reply) => {
    const tenantId = await resolvePortalTenant(req);
    if (!tenantId) {
      return reply.status(400).send({ error: "bad_request", message: "x-portal-tenant header or ?tenant= query parameter is required" });
    }
    const body = (req.body ?? {}) as { email?: unknown; password?: unknown; companyName?: unknown; contactName?: unknown };
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const companyName = typeof body.companyName === "string" ? body.companyName.trim() : "";
    if (!email.includes("@") || password.length < 8 || !companyName) {
      return reply.status(400).send({ error: "bad_request", message: "a valid email, password of at least 8 characters, and companyName are required" });
    }
    const vendorPasswordHash = await hashPassword(password);
    const verifyToken = randomBytes(32).toString("hex");
    const vendor = await withTenant(pool, tenantId, (db) =>
      createVendorUser(db, {
        tenantId,
        email,
        passwordHash: vendorPasswordHash,
        companyName,
        contactName: typeof body.contactName === "string" && body.contactName.trim() ? body.contactName.trim() : null,
        verificationTokenHash: hashPortalToken(verifyToken),
      }),
    );
    if (!vendor) {
      return reply.status(409).send({ error: "conflict", message: "a vendor account with this email already exists" });
    }
    await sendPortalSecurityEmail(
      "vendor",
      email,
      "Verify your vendor portal email",
      `${publicBaseUrl()}/vendor-portal#verify=${verifyToken}`,
    );
    return reply.status(201).send({ vendor });
  });

  app.post("/api/v1/vendor/auth/login", async (req, reply) => {
    const tenantId = await resolvePortalTenant(req);
    if (!tenantId) {
      return reply.status(400).send({ error: "bad_request", message: "x-portal-tenant header or ?tenant= query parameter is required" });
    }
    const body = (req.body ?? {}) as { email?: unknown; password?: unknown };
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const result = await withTenant(pool, tenantId, async (db) => {
      const vendor = await findVendorSecurityByEmail(db, tenantId, email);
      if (!vendor || !(await verifyPassword(password, vendor.passwordHash))) return null;
      if (vendor.status !== "active") return { suspended: true as const };
      if (!vendor.emailVerified && process.env.PORTAL_REQUIRE_EMAIL_VERIFICATION === "true") {
        return { unverified: true as const };
      }
      const { passwordHash: _omit, totpSecret: _secret, totpLastStep: _step, resetExpiresAt: _resetExp, ...safe } = vendor;
      if (vendor.totpEnabled) {
        return { mfaRequired: true as const, challengeToken: signPortalMfaToken({ sub: vendor.id, tenantId, kind: "vendor" }), vendor: safe };
      }
      const token = await issuePortalSession(db, tenantId, "vendor", vendor.id);
      return { token, vendor: safe };
    });
    if (!result) {
      return reply.status(401).send({ error: "unauthorized", message: "invalid vendor credentials" });
    }
    if ("suspended" in result && result.suspended) {
      return reply.status(403).send({ error: "forbidden", message: "vendor account is not active" });
    }
    if ("unverified" in result && result.unverified) {
      return reply.status(403).send({ error: "forbidden", message: "email not verified — check your inbox for the verification link" });
    }
    return result;
  });

  app.post("/api/v1/vendor/auth/logout", async (req) => {
    const auth = await getVendorAuth(req);
    await withTenant(pool, auth.tenantId, (db) =>
      deleteVendorSession(db, auth.tenantId, hashPortalToken(auth.token)),
    );
    return { loggedOut: true };
  });

  app.get("/api/v1/vendor/auth/me", async (req) => {
    const auth = await getVendorAuth(req);
    return { vendor: auth.vendor };
  });

  app.post("/api/v1/admin/vendor/catalog", async (req, reply) => {
    requireAdmin(req.ctx);
    const body = (req.body ?? {}) as {
      vendorUserId?: unknown; sku?: unknown; name?: unknown; description?: unknown;
      priceUsd?: unknown; costUsd?: unknown; currency?: unknown; inventoryCount?: unknown;
    };
    if (typeof body.vendorUserId !== "string" || !TenantId.safeParse(body.vendorUserId).success) {
      return reply.status(400).send({ error: "bad_request", message: "valid vendorUserId is required" });
    }
    const sku = typeof body.sku === "string" ? body.sku.trim() : "";
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!sku || !name || typeof body.priceUsd !== "number" || !Number.isFinite(body.priceUsd) || body.priceUsd < 0) {
      return reply.status(400).send({ error: "bad_request", message: "sku, name, and priceUsd (>= 0) are required" });
    }
    const tenantId = req.ctx.tenantId;
    const product = await withTenant(pool, tenantId, async (db) => {
      const vendor = await getVendorUser(db, tenantId, body.vendorUserId as string);
      if (!vendor) throw Object.assign(new Error("vendor not found in tenant"), { statusCode: 400 });
      return createVendorCatalogProduct(db, {
        tenantId,
        vendorUserId: body.vendorUserId as string,
        sku,
        name,
        description: typeof body.description === "string" ? body.description.trim() || null : null,
        priceUsd: body.priceUsd as number,
        costUsd: typeof body.costUsd === "number" && Number.isFinite(body.costUsd) && body.costUsd >= 0 ? body.costUsd : 0,
        currency: typeof body.currency === "string" && body.currency.trim() ? body.currency.trim() : "USD",
        inventoryCount: typeof body.inventoryCount === "number" && Number.isInteger(body.inventoryCount) && body.inventoryCount >= 0 ? body.inventoryCount : 0,
      });
    });
    if (!product) {
      return reply.status(409).send({ error: "conflict", message: `sku already exists: ${sku}` });
    }
    return reply.status(201).send({ product });
  });

  app.get("/api/v1/admin/vendor/catalog", async (req) => {
    requireAdmin(req.ctx);
    const q = req.query as { vendorUserId?: string };
    const tenantId = req.ctx.tenantId;
    const products = await withTenant(pool, tenantId, (db) =>
      listVendorCatalog(db, tenantId, q.vendorUserId || null),
    );
    return { products };
  });

  app.get("/api/v1/vendor/catalog", async (req) => {
    const auth = await getVendorAuth(req);
    const products = await withTenant(pool, auth.tenantId, (db) =>
      listVendorCatalog(db, auth.tenantId, auth.vendor.id),
    );
    return { products };
  });

  app.patch("/api/v1/vendor/catalog/:key", async (req, reply) => {
    const auth = await getVendorAuth(req);
    const { key } = req.params as { key: string };
    const body = (req.body ?? {}) as { priceUsd?: unknown; costUsd?: unknown; inventoryCount?: unknown; active?: unknown };
    if (body.priceUsd !== undefined && (typeof body.priceUsd !== "number" || !Number.isFinite(body.priceUsd) || body.priceUsd <= 0)) {
      return reply.status(400).send({ error: "bad_request", message: "priceUsd must be > 0" });
    }
    if (body.costUsd !== undefined && (typeof body.costUsd !== "number" || !Number.isFinite(body.costUsd) || body.costUsd < 0)) {
      return reply.status(400).send({ error: "bad_request", message: "costUsd must be >= 0" });
    }
    if (body.inventoryCount !== undefined && (typeof body.inventoryCount !== "number" || !Number.isInteger(body.inventoryCount) || body.inventoryCount < 0)) {
      return reply.status(400).send({ error: "bad_request", message: "inventoryCount must be an integer >= 0" });
    }
    if (body.active !== undefined && typeof body.active !== "boolean") {
      return reply.status(400).send({ error: "bad_request", message: "active must be a boolean" });
    }
    const outcome = await withTenant(pool, auth.tenantId, async (db) => {
      const product = await getVendorCatalogProduct(db, auth.tenantId, key);
      if (!product || product.vendorUserId !== auth.vendor.id) return null;
      const wantsPrice = typeof body.priceUsd === "number";
      const deltaPct =
        wantsPrice && product.priceUsd > 0
          ? Math.abs((body.priceUsd as number) - product.priceUsd) / product.priceUsd
          : 0;
      const pendingApproval = wantsPrice && deltaPct > 0.2;
      if (pendingApproval) {
        await setPendingPrice(db, auth.tenantId, product.id, body.priceUsd as number, auth.vendor.email);
      }
      const updated = await updateVendorCatalogProduct(db, auth.tenantId, product.id, {
        priceUsd: wantsPrice && !pendingApproval ? (body.priceUsd as number) : undefined,
        costUsd: typeof body.costUsd === "number" ? body.costUsd : undefined,
        inventoryCount: typeof body.inventoryCount === "number" ? body.inventoryCount : undefined,
        active: typeof body.active === "boolean" ? body.active : undefined,
      });
      return { product: updated, pendingApproval };
    });
    if (!outcome) {
      return reply.status(404).send({ error: "not_found", message: "catalog product not found" });
    }
    return { product: outcome.product, pendingApproval: outcome.pendingApproval };
  });

  const VENDOR_INVOICE_TRANSITIONS: Record<string, string[]> = {
    submitted: ["approved", "rejected"],
    approved: ["paid"],
    paid: [],
    rejected: [],
  };

  app.post("/api/v1/vendor/invoices", async (req, reply) => {
    const auth = await getVendorAuth(req);
    const body = (req.body ?? {}) as { invoiceNumber?: unknown; amountUsd?: unknown; dueDate?: unknown; pdfUrl?: unknown; notes?: unknown };
    const invoiceNumber = typeof body.invoiceNumber === "string" ? body.invoiceNumber.trim() : "";
    if (!invoiceNumber || typeof body.amountUsd !== "number" || !Number.isFinite(body.amountUsd) || body.amountUsd <= 0) {
      return reply.status(400).send({ error: "bad_request", message: "invoiceNumber and amountUsd (> 0) are required" });
    }
    const dueDate =
      body.dueDate === undefined || body.dueDate === null
        ? null
        : typeof body.dueDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.dueDate)
          ? body.dueDate
          : undefined;
    if (dueDate === undefined) {
      return reply.status(400).send({ error: "bad_request", message: "dueDate must be YYYY-MM-DD" });
    }
    const invoice = await withTenant(pool, auth.tenantId, (db) =>
      createVendorInvoice(db, {
        tenantId: auth.tenantId,
        vendorUserId: auth.vendor.id,
        invoiceNumber,
        amountUsd: body.amountUsd as number,
        dueDate,
        pdfUrl: typeof body.pdfUrl === "string" && body.pdfUrl.trim() ? body.pdfUrl.trim() : null,
        notes: typeof body.notes === "string" && body.notes.trim() ? body.notes.trim() : null,
      }),
    );
    if (!invoice) {
      return reply.status(409).send({ error: "conflict", message: "an invoice with this number already exists" });
    }
    return reply.status(201).send({ invoice });
  });

  app.get("/api/v1/vendor/invoices", async (req) => {
    const auth = await getVendorAuth(req);
    const invoices = await withTenant(pool, auth.tenantId, (db) =>
      listVendorInvoices(db, auth.tenantId, auth.vendor.id),
    );
    return { invoices };
  });

  app.get("/api/v1/admin/vendor-invoices", async (req) => {
    requireAdmin(req.ctx);
    const tenantId = req.ctx.tenantId;
    const invoices = await withTenant(pool, tenantId, (db) => listVendorInvoices(db, tenantId, null));
    return { invoices };
  });

  app.patch("/api/v1/admin/vendor-invoices/:id/status", async (req, reply) => {
    requireAdmin(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid invoice id" });
    }
    const body = (req.body ?? {}) as { status?: unknown };
    const to = body.status;
    if (to !== "approved" && to !== "rejected" && to !== "paid") {
      return reply.status(400).send({ error: "bad_request", message: "status must be approved, rejected, or paid" });
    }
    const tenantId = req.ctx.tenantId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const all = await listVendorInvoices(db, tenantId, null);
      const existing = all.find((i) => i.id === id);
      if (!existing) return { notFound: true as const };
      if (!VENDOR_INVOICE_TRANSITIONS[existing.status]?.includes(to)) {
        return { invalid: { from: existing.status, to, allowed: VENDOR_INVOICE_TRANSITIONS[existing.status] ?? [] } };
      }
      const invoice = await setVendorInvoiceStatus(db, tenantId, id, to as VendorInvoiceStatus);
      return { invoice };
    });
    if ("notFound" in outcome && outcome.notFound) {
      return reply.status(404).send({ error: "not_found", message: "vendor invoice not found" });
    }
    if ("invalid" in outcome && outcome.invalid) {
      return reply.status(409).send({
        error: "conflict",
        message: `cannot move invoice from ${outcome.invalid.from} to ${outcome.invalid.to}`,
        allowed: outcome.invalid.allowed,
      });
    }
    return { invoice: "invoice" in outcome ? outcome.invoice : null };
  });

  app.post("/api/v1/admin/purchase-orders", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as { vendorUserId?: unknown; vendorEmail?: unknown; poNumber?: unknown; lines?: unknown; totalUsd?: unknown };
    const poNumber = typeof body.poNumber === "string" ? body.poNumber.trim() : "";
    let vendorEmail = typeof body.vendorEmail === "string" ? body.vendorEmail.trim().toLowerCase() : "";
    if (!poNumber || typeof body.totalUsd !== "number" || !Number.isFinite(body.totalUsd) || body.totalUsd < 0) {
      return reply.status(400).send({ error: "bad_request", message: "poNumber and totalUsd (>= 0) are required" });
    }
    const tenantId = req.ctx.tenantId;
    const po = await withTenant(pool, tenantId, async (db) => {
      let vendorUserId: string | null = null;
      if (typeof body.vendorUserId === "string" && body.vendorUserId) {
        if (!TenantId.safeParse(body.vendorUserId).success) {
          throw Object.assign(new Error("valid vendorUserId is required when provided"), { statusCode: 400 });
        }
        const vendor = await getVendorUser(db, tenantId, body.vendorUserId);
        if (!vendor) throw Object.assign(new Error("vendor not found in tenant"), { statusCode: 400 });
        vendorUserId = vendor.id;
        if (!vendorEmail) vendorEmail = vendor.email;
      }
      if (!vendorEmail.includes("@")) {
        throw Object.assign(new Error("vendorEmail (or vendorUserId) is required"), { statusCode: 400 });
      }
      return createPurchaseOrder(db, {
        tenantId,
        vendorUserId,
        vendorEmail,
        poNumber,
        lines: body.lines ?? [],
        totalUsd: body.totalUsd as number,
        createdBy: req.ctx.userId,
      });
    });
    if (!po) {
      return reply.status(409).send({ error: "conflict", message: `poNumber already exists: ${poNumber}` });
    }
    return reply.status(201).send({ purchaseOrder: po });
  });

  app.get("/api/v1/admin/purchase-orders", async (req) => {
    requireWriter(req.ctx);
    const tenantId = req.ctx.tenantId;
    const purchaseOrders = await withTenant(pool, tenantId, (db) => listAllPurchaseOrders(db, tenantId));
    return { purchaseOrders };
  });

  app.get("/api/v1/vendor/purchase-orders", async (req) => {
    const auth = await getVendorAuth(req);
    const purchaseOrders = await withTenant(pool, auth.tenantId, (db) =>
      listPurchaseOrdersForVendor(db, auth.tenantId, auth.vendor.id, auth.vendor.email),
    );
    return { purchaseOrders };
  });

  const PO_TRANSITIONS: Record<string, string[]> = {
    sent: ["acknowledged"],
    acknowledged: ["shipped"],
    shipped: ["invoiced"],
    invoiced: [],
    cancelled: [],
  };

  app.get("/api/v1/vendor/purchase-orders/:id", async (req, reply) => {
    const auth = await getVendorAuth(req);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid purchase order id" });
    }
    const po = await withTenant(pool, auth.tenantId, async (db) => {
      const found = await getPurchaseOrder(db, auth.tenantId, id);
      if (!found) return null;
      const owned = found.vendorUserId === auth.vendor.id || found.vendorEmail.toLowerCase() === auth.vendor.email.toLowerCase();
      return owned ? found : null;
    });
    if (!po) {
      return reply.status(404).send({ error: "not_found", message: "purchase order not found" });
    }
    return { purchaseOrder: po };
  });

  app.patch("/api/v1/vendor/purchase-orders/:id", async (req, reply) => {
    const auth = await getVendorAuth(req);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid purchase order id" });
    }
    const body = (req.body ?? {}) as { status?: unknown; trackingNumber?: unknown };
    const to = body.status;
    if (to !== "acknowledged" && to !== "shipped" && to !== "invoiced") {
      return reply.status(400).send({ error: "bad_request", message: "status must be acknowledged, shipped, or invoiced" });
    }
    const outcome = await withTenant(pool, auth.tenantId, async (db) => {
      const found = await getPurchaseOrder(db, auth.tenantId, id);
      if (!found) return { notFound: true as const };
      const owned = found.vendorUserId === auth.vendor.id || found.vendorEmail.toLowerCase() === auth.vendor.email.toLowerCase();
      if (!owned) return { notFound: true as const };
      if (!PO_TRANSITIONS[found.status]?.includes(to)) {
        return { invalid: { from: found.status, to, allowed: PO_TRANSITIONS[found.status] ?? [] } };
      }
      const updated = await setPurchaseOrderStatus(db, auth.tenantId, id, {
        status: to as PurchaseOrderStatus,
        trackingNumber: typeof body.trackingNumber === "string" && body.trackingNumber.trim() ? body.trackingNumber.trim() : null,
      });
      return { purchaseOrder: updated };
    });
    if ("notFound" in outcome && outcome.notFound) {
      return reply.status(404).send({ error: "not_found", message: "purchase order not found" });
    }
    if ("invalid" in outcome && outcome.invalid) {
      return reply.status(409).send({
        error: "conflict",
        message: `cannot move purchase order from ${outcome.invalid.from} to ${outcome.invalid.to}`,
        allowed: outcome.invalid.allowed,
      });
    }
    return { purchaseOrder: "purchaseOrder" in outcome ? outcome.purchaseOrder : null };
  });

  /* ================= Partner portal ================= */

  app.post("/api/v1/partner/auth/register", async (req, reply) => {
    const tenantId = await resolvePortalTenant(req);
    if (!tenantId) {
      return reply.status(400).send({ error: "bad_request", message: "x-portal-tenant header or ?tenant= query parameter is required" });
    }
    const body = (req.body ?? {}) as { email?: unknown; password?: unknown; companyName?: unknown; contactName?: unknown; tier?: unknown };
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const companyName = typeof body.companyName === "string" ? body.companyName.trim() : "";
    const tier = body.tier === undefined ? "bronze" : body.tier === "gold" || body.tier === "silver" || body.tier === "bronze" ? body.tier : null;
    if (!email.includes("@") || password.length < 8 || !companyName || !tier) {
      return reply.status(400).send({ error: "bad_request", message: "valid email, password (>= 8), companyName, and tier (gold|silver|bronze) are required" });
    }
    const partnerPasswordHash = await hashPassword(password);
    const verifyToken = randomBytes(32).toString("hex");
    const partner = await withTenant(pool, tenantId, (db) =>
      createPartner(db, {
        tenantId,
        companyName,
        contactName: typeof body.contactName === "string" && body.contactName.trim() ? body.contactName.trim() : null,
        email,
        passwordHash: partnerPasswordHash,
        tier,
        verificationTokenHash: hashPortalToken(verifyToken),
      }),
    );
    if (!partner) {
      return reply.status(409).send({ error: "conflict", message: "a partner account with this email already exists" });
    }
    await sendPortalSecurityEmail(
      "partner",
      email,
      "Verify your partner portal email",
      `${publicBaseUrl()}/partner-portal#verify=${verifyToken}`,
    );
    return reply.status(201).send({ partner });
  });

  app.post("/api/v1/partner/auth/login", async (req, reply) => {
    const tenantId = await resolvePortalTenant(req);
    if (!tenantId) {
      return reply.status(400).send({ error: "bad_request", message: "x-portal-tenant header or ?tenant= query parameter is required" });
    }
    const body = (req.body ?? {}) as { email?: unknown; password?: unknown };
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const result = await withTenant(pool, tenantId, async (db) => {
      const partner = await findPartnerSecurityByEmail(db, tenantId, email);
      if (!partner || !(await verifyPassword(password, partner.passwordHash))) return null;
      if (partner.status !== "active") return { suspended: true as const };
      if (!partner.emailVerified && process.env.PORTAL_REQUIRE_EMAIL_VERIFICATION === "true") {
        return { unverified: true as const };
      }
      const { passwordHash: _omit, totpSecret: _secret, totpLastStep: _step, resetExpiresAt: _resetExp, ...safe } = partner;
      if (partner.totpEnabled) {
        return { mfaRequired: true as const, challengeToken: signPortalMfaToken({ sub: partner.id, tenantId, kind: "partner" }), partner: safe };
      }
      const token = await issuePortalSession(db, tenantId, "partner", partner.id);
      return { token, partner: safe };
    });
    if (!result) {
      return reply.status(401).send({ error: "unauthorized", message: "invalid partner credentials" });
    }
    if ("suspended" in result && result.suspended) {
      return reply.status(403).send({ error: "forbidden", message: "partner account is not active" });
    }
    if ("unverified" in result && result.unverified) {
      return reply.status(403).send({ error: "forbidden", message: "email not verified — check your inbox for the verification link" });
    }
    return result;
  });

  app.post("/api/v1/partner/auth/logout", async (req) => {
    const auth = await getPartnerAuth(req);
    await withTenant(pool, auth.tenantId, (db) =>
      deletePartnerSession(db, auth.tenantId, hashPortalToken(auth.token)),
    );
    return { loggedOut: true };
  });

  app.get("/api/v1/partner/auth/me", async (req) => {
    const auth = await getPartnerAuth(req);
    return { partner: auth.partner };
  });

  app.post("/api/v1/partner/deals", async (req, reply) => {
    const auth = await getPartnerAuth(req);
    const body = (req.body ?? {}) as { dealName?: unknown; accountName?: unknown; expectedAmountUsd?: unknown; stage?: unknown };
    const dealName = typeof body.dealName === "string" ? body.dealName.trim() : "";
    if (!dealName || typeof body.expectedAmountUsd !== "number" || !Number.isFinite(body.expectedAmountUsd) || body.expectedAmountUsd < 0) {
      return reply.status(400).send({ error: "bad_request", message: "dealName and expectedAmountUsd (>= 0) are required" });
    }
    const deal = await withTenant(pool, auth.tenantId, (db) =>
      createPartnerDeal(db, {
        tenantId: auth.tenantId,
        partnerId: auth.partner.id,
        dealName,
        accountName: typeof body.accountName === "string" && body.accountName.trim() ? body.accountName.trim() : null,
        expectedAmountUsd: body.expectedAmountUsd as number,
        stage: typeof body.stage === "string" && body.stage.trim() ? body.stage.trim() : null,
      }),
    );
    return reply.status(201).send({ deal });
  });

  app.get("/api/v1/partner/deals", async (req) => {
    const auth = await getPartnerAuth(req);
    const deals = await withTenant(pool, auth.tenantId, (db) =>
      listPartnerDeals(db, auth.tenantId, auth.partner.id),
    );
    return { deals };
  });

  app.post("/api/v1/partner/mdf", async (req, reply) => {
    const auth = await getPartnerAuth(req);
    const body = (req.body ?? {}) as { amountUsd?: unknown; purpose?: unknown };
    const purpose = typeof body.purpose === "string" ? body.purpose.trim() : "";
    if (!purpose || typeof body.amountUsd !== "number" || !Number.isFinite(body.amountUsd) || body.amountUsd <= 0) {
      return reply.status(400).send({ error: "bad_request", message: "amountUsd (> 0) and purpose are required" });
    }
    const request = await withTenant(pool, auth.tenantId, (db) =>
      createPartnerMdf(db, {
        tenantId: auth.tenantId,
        partnerId: auth.partner.id,
        amountUsd: body.amountUsd as number,
        purpose,
      }),
    );
    return reply.status(201).send({ mdf: request });
  });

  app.get("/api/v1/partner/mdf", async (req) => {
    const auth = await getPartnerAuth(req);
    const requests = await withTenant(pool, auth.tenantId, (db) =>
      listPartnerMdf(db, auth.tenantId, auth.partner.id),
    );
    return { mdf: requests };
  });

  app.get("/api/v1/admin/partner-deals", async (req) => {
    requireAdmin(req.ctx);
    const tenantId = req.ctx.tenantId;
    const deals = await withTenant(pool, tenantId, (db) => listPartnerDeals(db, tenantId, null));
    return { deals };
  });

  app.patch("/api/v1/admin/partner-deals/:id", async (req, reply) => {
    requireAdmin(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid partner deal id" });
    }
    const body = (req.body ?? {}) as { status?: unknown; crmDealId?: unknown };
    const to = body.status;
    if (to !== "approved" && to !== "rejected") {
      return reply.status(400).send({ error: "bad_request", message: "status must be approved or rejected" });
    }
    const tenantId = req.ctx.tenantId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const existing = await getPartnerDeal(db, tenantId, id);
      if (!existing) return { notFound: true as const };
      if (existing.status !== "registered") return { conflict: existing.status };
      let crmDealId: string | null = typeof body.crmDealId === "string" && body.crmDealId ? body.crmDealId : null;
      if (to === "approved" && crmDealId && !TenantId.safeParse(crmDealId).success) {
        return { badCrmDeal: true as const };
      }
      if (to === "approved" && !crmDealId) {
        const deal = await createEntity(db, { tenantId, entityType: "deal", name: existing.dealName });
        await setField(db, { tenantId, entityId: deal.id, field: "stage", value: existing.stage ?? "discovery", sourceId: "partner-portal:approve", confidence: 1, model: "partner/approve", promptVersion: "v1" });
        await setField(db, { tenantId, entityId: deal.id, field: "amountUsd", value: existing.expectedAmountUsd, sourceId: "partner-portal:approve", confidence: 1, model: "partner/approve", promptVersion: "v1" });
        await setField(db, { tenantId, entityId: deal.id, field: "partnerId", value: existing.partnerId, sourceId: "partner-portal:approve", confidence: 1, model: "partner/approve", promptVersion: "v1" });
        crmDealId = deal.id;
      }
      const decided = await decidePartnerDeal(db, tenantId, id, {
        status: to as "approved" | "rejected",
        crmDealId,
      });
      await recordAudit(db, {
        tenantId,
        actorId: req.ctx.userId,
        action: to === "approved" ? "partner_deal.approved" : "partner_deal.rejected",
        entityType: "partner_deal",
        entityId: id,
        details: { crmDealId },
        ip: req.ip ?? null,
      });
      return { deal: decided };
    });
    if ("notFound" in outcome && outcome.notFound) {
      return reply.status(404).send({ error: "not_found", message: "partner deal not found" });
    }
    if ("conflict" in outcome && outcome.conflict) {
      return reply.status(409).send({ error: "conflict", message: `partner deal already ${outcome.conflict}` });
    }
    if ("badCrmDeal" in outcome && outcome.badCrmDeal) {
      return reply.status(400).send({ error: "bad_request", message: "valid crmDealId is required when provided" });
    }
    return { deal: "deal" in outcome ? outcome.deal : null };
  });

  app.get("/api/v1/admin/partner-mdf", async (req) => {
    requireAdmin(req.ctx);
    const tenantId = req.ctx.tenantId;
    const requests = await withTenant(pool, tenantId, (db) => listPartnerMdf(db, tenantId, null));
    return { mdf: requests };
  });

  const MDF_TRANSITIONS: Record<string, string[]> = {
    pending: ["approved", "rejected"],
    approved: ["paid"],
    paid: [],
    rejected: [],
  };

  app.patch("/api/v1/admin/partner-mdf/:id/status", async (req, reply) => {
    requireAdmin(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid MDF request id" });
    }
    const body = (req.body ?? {}) as { status?: unknown };
    const to = body.status;
    if (to !== "approved" && to !== "rejected" && to !== "paid") {
      return reply.status(400).send({ error: "bad_request", message: "status must be approved, rejected, or paid" });
    }
    const tenantId = req.ctx.tenantId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const existing = await getPartnerMdf(db, tenantId, id);
      if (!existing) return { notFound: true as const };
      if (!MDF_TRANSITIONS[existing.status]?.includes(to)) {
        return { invalid: { from: existing.status, to, allowed: MDF_TRANSITIONS[existing.status] ?? [] } };
      }
      const updated = await setPartnerMdfStatus(db, tenantId, id, to as PartnerMdfStatus);
      return { mdf: updated };
    });
    if ("notFound" in outcome && outcome.notFound) {
      return reply.status(404).send({ error: "not_found", message: "MDF request not found" });
    }
    if ("invalid" in outcome && outcome.invalid) {
      return reply.status(409).send({
        error: "conflict",
        message: `cannot move MDF request from ${outcome.invalid.from} to ${outcome.invalid.to}`,
        allowed: outcome.invalid.allowed,
      });
    }
    return { mdf: "mdf" in outcome ? outcome.mdf : null };
  });

  /* ================= Einstein AI scores ================= */

  app.post("/api/v1/einstein/lead-score", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as { leadId?: unknown };
    if (typeof body.leadId !== "string" || !TenantId.safeParse(body.leadId).success) {
      return reply.status(400).send({ error: "bad_request", message: "valid leadId is required" });
    }
    const tenantId = req.ctx.tenantId;
    const score = await withTenant(pool, tenantId, (db) => computeLeadScore(db, tenantId, body.leadId as string));
    if (!score) {
      return reply.status(404).send({ error: "not_found", message: "lead not found" });
    }
    return reply.status(201).send({ score });
  });

  app.post("/api/v1/einstein/win-probability", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as { dealId?: unknown };
    if (typeof body.dealId !== "string" || !TenantId.safeParse(body.dealId).success) {
      return reply.status(400).send({ error: "bad_request", message: "valid dealId is required" });
    }
    const tenantId = req.ctx.tenantId;
    const score = await withTenant(pool, tenantId, (db) => computeWinProbability(db, tenantId, body.dealId as string));
    if (!score) {
      return reply.status(404).send({ error: "not_found", message: "deal not found" });
    }
    return reply.status(201).send({ score });
  });

  app.post("/api/v1/einstein/next-best-action", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as { dealId?: unknown };
    if (typeof body.dealId !== "string" || !TenantId.safeParse(body.dealId).success) {
      return reply.status(400).send({ error: "bad_request", message: "valid dealId is required" });
    }
    const tenantId = req.ctx.tenantId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const deal = await getEntity(db, tenantId, body.dealId as string);
      if (!deal || deal.entityType !== "deal") return { notFound: true as const };
      const score = await computeNextBestAction(db, tenantId, body.dealId as string);
      return { score };
    });
    if ("notFound" in outcome && outcome.notFound) {
      return reply.status(404).send({ error: "not_found", message: "deal not found" });
    }
    return { score: "score" in outcome ? outcome.score : null };
  });

  app.get("/api/v1/einstein/scores", async (req, reply) => {
    const q = req.query as { entityType?: string; entityId?: string; scoreType?: string; limit?: string };
    if (q.entityId && !TenantId.safeParse(q.entityId).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid entityId" });
    }
    if (q.scoreType !== undefined && q.scoreType !== "lead_score" && q.scoreType !== "win_probability" && q.scoreType !== "next_best_action") {
      return reply.status(400).send({ error: "bad_request", message: "scoreType must be lead_score, win_probability, or next_best_action" });
    }
    const limit = Math.min(200, Math.max(1, Number(q.limit ?? 50) || 50));
    const tenantId = req.ctx.tenantId;
    const scores = await withTenant(pool, tenantId, (db) =>
      listAiScores(db, tenantId, {
        entityType: q.entityType || undefined,
        entityId: q.entityId || undefined,
        scoreType: q.scoreType as AiScoreType | undefined,
        limit,
      }),
    );
    return { scores };
  });

  app.get("/api/v1/einstein/scores/latest", async (req, reply) => {
    const q = req.query as { entityType?: string; entityId?: string };
    if (!q.entityType || !q.entityId || !TenantId.safeParse(q.entityId).success) {
      return reply.status(400).send({ error: "bad_request", message: "entityType and entityId (uuid) are required" });
    }
    const tenantId = req.ctx.tenantId;
    const entityType = q.entityType;
    const entityId = q.entityId;
    const scores = await withTenant(pool, tenantId, (db) =>
      latestAiScoresForEntity(db, tenantId, entityType, entityId),
    );
    return { scores };
  });

  app.post("/api/v1/einstein/batch", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as { entityType?: unknown; limit?: unknown };
    if (body.entityType !== "lead" && body.entityType !== "deal") {
      return reply.status(400).send({ error: "bad_request", message: "entityType must be lead or deal" });
    }
    const limit = Math.min(200, Math.max(1, Number(body.limit ?? 50) || 50));
    const tenantId = req.ctx.tenantId;
    const entityType = body.entityType as "lead" | "deal";
    const result = await withTenant(pool, tenantId, async (db) => {
      const entities = await listEntities(db, tenantId, entityType, { limit });
      let computed = 0;
      for (const entity of entities) {
        const score =
          entityType === "lead"
            ? await computeLeadScore(db, tenantId, entity.id)
            : await computeWinProbability(db, tenantId, entity.id);
        if (score) computed += 1;
      }
      return { computed, total: entities.length };
    });
    return result;
  });

  /* ================= CPQ integration layer ================= */

  app.get("/api/v1/cpq/config", async (req) => {
    requireAdmin(req.ctx);
    const tenantId = req.ctx.tenantId;
    const config = await withTenant(pool, tenantId, (db) => getCpqConfig(db, tenantId));
    return {
      config: config ?? { tenantId, endpointUrl: null, hasApiKey: false, fieldMappings: {}, updatedAt: null },
    };
  });

  app.put("/api/v1/cpq/config", async (req, reply) => {
    requireAdmin(req.ctx);
    const body = (req.body ?? {}) as { endpointUrl?: unknown; apiKey?: unknown; fieldMappings?: unknown };
    let endpointUrl: string | null | undefined;
    if (body.endpointUrl !== undefined) {
      if (body.endpointUrl === null) endpointUrl = null;
      else if (typeof body.endpointUrl === "string" && /^https?:\/\//.test(body.endpointUrl)) endpointUrl = body.endpointUrl.trim();
      else {
        return reply.status(400).send({ error: "bad_request", message: "endpointUrl must be an http(s) URL or null" });
      }
    }
    const tenantId = req.ctx.tenantId;
    const config = await withTenant(pool, tenantId, (db) =>
      upsertCpqConfig(db, {
        tenantId,
        endpointUrl,
        apiKey: typeof body.apiKey === "string" && body.apiKey ? body.apiKey : null,
        fieldMappings: body.fieldMappings !== undefined ? body.fieldMappings : undefined,
      }),
    );
    return { config };
  });

  app.post("/api/v1/cpq/generate-quote", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as { dealId?: unknown; lines?: unknown; idempotencyKey?: unknown };
    const dealId = typeof body.dealId === "string" && body.dealId ? body.dealId : null;
    if (dealId && !TenantId.safeParse(dealId).success) {
      return reply.status(400).send({ error: "bad_request", message: "valid dealId is required when provided" });
    }
    const lines = Array.isArray(body.lines) ? body.lines : [];
    const tenantId = req.ctx.tenantId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      if (dealId) {
        const deal = await getEntity(db, tenantId, dealId);
        if (!deal || deal.entityType !== "deal") {
          throw Object.assign(new Error("deal not found"), { statusCode: 400 });
        }
      }
      const linesHash = createHash("sha256").update(JSON.stringify(lines)).digest("hex").slice(0, 16);
      const key =
        typeof body.idempotencyKey === "string" && body.idempotencyKey.trim()
          ? body.idempotencyKey.trim()
          : `cpq.generate:${dealId ?? "adhoc"}:${linesHash}`;
      const existing = await getActionByIdempotencyKey(db, tenantId, key);
      if (existing) return { action: existing, duplicate: true };
      const action = await createAction(db, {
        tenantId,
        type: "generate_quote",
        targetEntityId: dealId,
        payload: { dealId, lines, source: "cpq" },
        idempotencyKey: key,
        reversible: true,
      });
      return { action, duplicate: false };
    });
    return reply.status(outcome.duplicate ? 200 : 201).send(outcome);
  });

  app.post("/api/v1/cpq/apply-discount", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as { quoteId?: unknown; discountPct?: unknown; idempotencyKey?: unknown };
    const discountPct = body.discountPct;
    if (typeof discountPct !== "number" || !Number.isFinite(discountPct) || discountPct < 0 || discountPct > 100) {
      return reply.status(400).send({ error: "bad_request", message: "discountPct must be a number 0..100" });
    }
    const quoteId = typeof body.quoteId === "string" && body.quoteId ? body.quoteId : null;
    if (quoteId && !TenantId.safeParse(quoteId).success) {
      return reply.status(400).send({ error: "bad_request", message: "valid quoteId is required when provided" });
    }
    const tenantId = req.ctx.tenantId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      let amountUsd: number | null = null;
      if (quoteId) {
        const quote = await getEntity(db, tenantId, quoteId);
        if (!quote || quote.entityType !== "quote") {
          throw Object.assign(new Error("quote not found"), { statusCode: 400 });
        }
        const fields = new Map(
          (await listCurrentFields(db, tenantId, quoteId)).map((f) => [f.field, f.value]),
        );
        amountUsd = typeof fields.get("totalUsd") === "number" ? (fields.get("totalUsd") as number) : null;
      }
      const key =
        typeof body.idempotencyKey === "string" && body.idempotencyKey.trim()
          ? body.idempotencyKey.trim()
          : `cpq.discount:${quoteId ?? "adhoc"}:${discountPct}`;
      const existing = await getActionByIdempotencyKey(db, tenantId, key);
      if (existing) {
        return {
          action: existing,
          duplicate: true,
          requiresApproval: discountPct > DISCOUNT_APPROVAL_THRESHOLD_PCT,
        };
      }
      const requiresApproval = discountPct > DISCOUNT_APPROVAL_THRESHOLD_PCT;
      let action = await createAction(db, {
        tenantId,
        type: "apply_discount",
        targetEntityId: quoteId,
        payload: { quoteId, discountPct, amountUsd, source: "cpq" },
        idempotencyKey: key,
        reversible: true,
      });
      if (!requiresApproval) {
        const approvals = await setActionStatus(db, tenantId, action.id, "approved", {
          approval: {
            decision: "approved",
            decidedBy: "cpq-auto",
            at: new Date().toISOString(),
            reason: `discount ${discountPct}% at or below ${DISCOUNT_APPROVAL_THRESHOLD_PCT}% threshold`,
          },
        });
        if (approvals) action = approvals;
      }
      return { action, duplicate: false, requiresApproval };
    });
    return reply.status(outcome.duplicate ? 200 : 201).send(outcome);
  });

  app.post("/api/v1/cpq/route-for-approval", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as { quoteId?: unknown; reason?: unknown; idempotencyKey?: unknown };
    const quoteId = typeof body.quoteId === "string" && body.quoteId ? body.quoteId : null;
    if (quoteId && !TenantId.safeParse(quoteId).success) {
      return reply.status(400).send({ error: "bad_request", message: "valid quoteId is required when provided" });
    }
    const tenantId = req.ctx.tenantId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      if (quoteId) {
        const quote = await getEntity(db, tenantId, quoteId);
        if (!quote || quote.entityType !== "quote") {
          throw Object.assign(new Error("quote not found"), { statusCode: 400 });
        }
      }
      const key =
        typeof body.idempotencyKey === "string" && body.idempotencyKey.trim()
          ? body.idempotencyKey.trim()
          : `cpq.route:${quoteId ?? "adhoc"}:${isoDate(new Date())}`;
      const existing = await getActionByIdempotencyKey(db, tenantId, key);
      if (existing) return { action: existing, duplicate: true };
      const action = await createAction(db, {
        tenantId,
        type: "route_for_approval",
        targetEntityId: quoteId,
        payload: {
          quoteId,
          reason: typeof body.reason === "string" && body.reason.trim() ? body.reason.trim() : "Routed for approval via CPQ layer",
          source: "cpq",
        },
        idempotencyKey: key,
        reversible: true,
      });
      return { action, duplicate: false };
    });
    return reply.status(outcome.duplicate ? 200 : 201).send(outcome);
  });

  /* ================= SSO (OIDC) ================= */

  const ssoBaseUrl = () =>
    (process.env.PUBLIC_BASE_URL ?? `http://localhost:${process.env.PORT ?? "3000"}`).replace(/\/+$/, "");

  app.get("/api/v1/auth/sso/config", async () => {
    const config = ssoConfigFromEnv(ssoBaseUrl());
    return { enabled: Boolean(config), issuer: config?.issuer ?? null };
  });

  app.get("/api/v1/auth/sso/login", async (req, reply) => {
    const config = ssoConfigFromEnv(ssoBaseUrl());
    if (!config) {
      return reply.status(503).send({ error: "sso_not_configured", message: "SSO is not configured on this deployment" });
    }
    const tenantName = ((req.query as { tenant?: string }).tenant ?? "").trim();
    if (!tenantName) {
      return reply.status(400).send({ error: "bad_request", message: "tenant query param is required" });
    }
    const tenant = await findTenantByName(adminPool, tenantName);
    if (!tenant) {
      return reply.status(404).send({ error: "not_found", message: "unknown workspace" });
    }
    const nonce = randomUUID();
    const state = signSsoState({ tenantId: tenant.id, nonce });
    return reply.redirect(buildAuthorizeUrl(config, state, nonce));
  });

  app.get("/api/v1/auth/sso/callback", async (req, reply) => {
    const config = ssoConfigFromEnv(ssoBaseUrl());
    if (!config) {
      return reply.status(503).send({ error: "sso_not_configured", message: "SSO is not configured on this deployment" });
    }
    const q = req.query as { code?: string; state?: string; error?: string };
    if (q.error || !q.code || !q.state) {
      return reply.status(401).send({ error: "unauthorized", message: "SSO callback missing code/state" });
    }
    const state = verifySsoState(q.state);
    if (!state) {
      return reply.status(401).send({ error: "unauthorized", message: "invalid or expired SSO state" });
    }
    const tokenRes = await fetch(`${config.issuer}/token`, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code: q.code,
        redirect_uri: config.redirectUri,
        client_id: config.clientId,
        client_secret: config.clientSecret,
      }).toString(),
    }).catch(() => null);
    if (!tokenRes || !tokenRes.ok) {
      return reply.status(401).send({ error: "unauthorized", message: "SSO token exchange failed" });
    }
    const tokenJson = (await tokenRes.json().catch(() => ({}))) as { id_token?: string };
    if (!tokenJson.id_token) {
      return reply.status(401).send({ error: "unauthorized", message: "IdP did not return an id_token" });
    }
    const jwksRes = await fetch(config.jwksUrl).catch(() => null);
    if (!jwksRes || !jwksRes.ok) {
      return reply.status(503).send({ error: "sso_jwks_unavailable", message: "could not load IdP signing keys" });
    }
    const jwks = (await jwksRes.json().catch(() => ({}))) as { keys?: Array<Record<string, unknown>> };
    let claims;
    try {
      claims = verifyIdTokenRs256(tokenJson.id_token, jwks, {
        issuer: config.issuer,
        audience: config.clientId,
        nonce: state.nonce,
      });
    } catch (err) {
      return reply.status(401).send({
        error: "unauthorized",
        message: err instanceof Error ? err.message : "id_token verification failed",
      });
    }
    const email = typeof claims.email === "string" ? claims.email.trim().toLowerCase() : "";
    if (!email.includes("@")) {
      return reply.status(401).send({ error: "unauthorized", message: "id_token has no email claim" });
    }
    const tenantId = state.tenantId;
    let user = await adminPool.query<{ id: string; roles: string[]; token_version: number }>(
      "SELECT id, roles, token_version FROM users WHERE tenant_id = $1 AND lower(email) = $2 LIMIT 1",
      [tenantId, email],
    );
    let userRow = user.rows[0];
    if (!userRow) {
      const { plan } = await tenantPlanRow(tenantId);
      const limit = planLimitsFor(plan).maxUsers;
      if (limit !== null) {
        const countRes = await adminPool.query<{ n: string }>(
          "SELECT count(*)::text AS n FROM users WHERE tenant_id = $1",
          [tenantId],
        );
        if (Number(countRes.rows[0]?.n ?? 0) >= limit) {
          return reply.redirect("/login?sso_error=plan_limit");
        }
      }
      const created = await createUser(adminPool, {
        tenantId,
        email,
        passwordHash: await hashPassword(randomBytes(32).toString("hex")),
        roles: rolesFromClaims(claims, config.defaultRole),
      });
      userRow = { id: created.id, roles: created.roles, token_version: created.tokenVersion };
      void user;
    }
    const jwt = await signAccessToken({
      tenantId,
      userId: userRow.id,
      roles: userRow.roles,
      tokenVersion: userRow.token_version,
    });
    const ssoRefresh = await issueRefreshToken(tenantId, userRow.id);
    const fragment = new URLSearchParams({
      token: jwt,
      refreshToken: ssoRefresh,
      roles: userRow.roles.join(","),
      email,
    }).toString();
    return reply.redirect(`/app#${fragment}`);
  });

  /* ================= Portal security (reset/verify/MFA), catalog ops, commissions ================= */

  type PortalKind = "vendor" | "partner" | "portal";

  async function portalSecurityByEmail(db: Queryable, tenantId: string, kind: PortalKind, email: string) {
    if (kind === "vendor") return findVendorSecurityByEmail(db, tenantId, email);
    if (kind === "partner") return findPartnerSecurityByEmail(db, tenantId, email);
    return findPortalSecurityByEmail(db, tenantId, email);
  }

  async function portalSecurityByToken(kind: PortalKind, column: "reset_token_hash" | "verification_token_hash", tokenHash: string) {
    if (kind === "vendor") return findVendorByTokenHash(adminPool, column, tokenHash);
    if (kind === "partner") return findPartnerByTokenHash(adminPool, column, tokenHash);
    return findPortalByTokenHash(adminPool, column, tokenHash);
  }

  async function portalUpdateSecurity(
    db: Queryable,
    tenantId: string,
    kind: PortalKind,
    id: string,
    patch: Parameters<typeof updateVendorSecurity>[3],
  ) {
    if (kind === "vendor") return updateVendorSecurity(db, tenantId, id, patch);
    if (kind === "partner") return updatePartnerSecurity(db, tenantId, id, patch);
    return updatePortalSecurity(db, tenantId, id, patch);
  }

  async function getPortalAuth(req: FastifyRequest, kind: PortalKind) {
    if (kind === "vendor") {
      const auth = await getVendorAuth(req);
      return { tenantId: auth.tenantId, subjectId: auth.vendor.id, email: auth.vendor.email, token: auth.token };
    }
    if (kind === "partner") {
      const auth = await getPartnerAuth(req);
      return { tenantId: auth.tenantId, subjectId: auth.partner.id, email: auth.partner.email, token: auth.token };
    }
    const auth = await getCustomerAuth(req);
    return { tenantId: auth.tenantId, subjectId: auth.portalUser.id, email: auth.portalUser.email, token: auth.token };
  }

  for (const kind of ["vendor", "partner", "portal"] as PortalKind[]) {
    const portalPath = kind === "vendor" ? "/vendor-portal" : kind === "partner" ? "/partner-portal" : "/portal";

    app.post(`/api/v1/${kind}/auth/request-reset`, async (req, reply) => {
      const tenantId = await resolvePortalTenant(req);
      if (!tenantId) {
        return reply.status(400).send({ error: "bad_request", message: "x-portal-tenant header or ?tenant= query parameter is required" });
      }
      const body = (req.body ?? {}) as { email?: unknown };
      const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
      if (email.includes("@")) {
        const account = await withTenant(pool, tenantId, (db) => portalSecurityByEmail(db, tenantId, kind, email));
        if (account) {
          const token = randomBytes(32).toString("hex");
          await withTenant(pool, tenantId, (db) =>
            portalUpdateSecurity(db, tenantId, kind, account.id, {
              resetTokenHash: hashPortalToken(token),
              resetExpiresAt: new Date(Date.now() + 3600 * 1000),
            }),
          );
          await sendPortalSecurityEmail(
            kind,
            email,
            "Reset your portal password",
            `${publicBaseUrl()}${portalPath}#reset=${token}`,
          );
        }
      }
      return { sent: true };
    });

    app.post(`/api/v1/${kind}/auth/reset`, async (req, reply) => {
      const body = (req.body ?? {}) as { token?: unknown; password?: unknown };
      const token = typeof body.token === "string" ? body.token : "";
      const password = typeof body.password === "string" ? body.password : "";
      if (!token || password.length < 8) {
        return reply.status(400).send({ error: "bad_request", message: "token and a password of at least 8 characters are required" });
      }
      const account = await portalSecurityByToken(kind, "reset_token_hash", hashPortalToken(token));
      if (!account || !account.resetExpiresAt || new Date(account.resetExpiresAt).getTime() <= Date.now()) {
        return reply.status(401).send({ error: "unauthorized", message: "reset token is invalid or expired" });
      }
      const newPasswordHash = await hashPassword(password);
      await withTenant(pool, account.tenantId, async (db) => {
        await portalUpdateSecurity(db, account.tenantId, kind, account.id, {
          passwordHash: newPasswordHash,
          resetTokenHash: null,
          resetExpiresAt: null,
        });
        const sessionsTable = kind === "vendor" ? "vendor_sessions" : "partner_sessions";
        const subjectColumn = kind === "vendor" ? "vendor_user_id" : "partner_id";
        await db.query(
          `DELETE FROM ${sessionsTable} WHERE tenant_id = $1 AND ${subjectColumn} = $2`,
          [account.tenantId, account.id],
        );
      });
      return { reset: true };
    });

    app.post(`/api/v1/${kind}/auth/verify-email`, async (req, reply) => {
      const body = (req.body ?? {}) as { token?: unknown };
      const token = typeof body.token === "string" ? body.token : "";
      if (!token) {
        return reply.status(400).send({ error: "bad_request", message: "token is required" });
      }
      const account = await portalSecurityByToken(kind, "verification_token_hash", hashPortalToken(token));
      if (!account) {
        return reply.status(401).send({ error: "unauthorized", message: "verification token is invalid" });
      }
      await withTenant(pool, account.tenantId, (db) =>
        portalUpdateSecurity(db, account.tenantId, kind, account.id, {
          emailVerified: true,
          verificationTokenHash: null,
        }),
      );
      return { verified: true };
    });

    app.post(`/api/v1/${kind}/auth/mfa`, async (req, reply) => {
      const body = (req.body ?? {}) as { challengeToken?: unknown; code?: unknown };
      const challengeToken = typeof body.challengeToken === "string" ? body.challengeToken : "";
      const code = typeof body.code === "string" ? body.code : "";
      const claims = verifyPortalMfaToken(challengeToken, kind);
      if (!claims) {
        return reply.status(401).send({ error: "unauthorized", message: "invalid or expired MFA challenge" });
      }
      const tenantId = claims.tenantId;
      const result = await withTenant(pool, tenantId, async (db) => {
        const publicRecord =
          kind === "vendor"
            ? await getVendorUser(db, tenantId, claims.sub)
            : kind === "partner"
              ? await getPartner(db, tenantId, claims.sub)
              : await getPortalUser(db, tenantId, claims.sub);
        const account = publicRecord
          ? await portalSecurityByEmail(db, tenantId, kind, publicRecord.email)
          : null;
        if (!account || !account.totpEnabled || !account.totpSecret) return { invalid: true as const };
        const step = totpStepFor(account.totpSecret, code);
        if (step === null || (account.totpLastStep !== null && step <= account.totpLastStep)) {
          return { invalid: true as const };
        }
        await portalUpdateSecurity(db, tenantId, kind, account.id, { totpLastStep: step });
        const token = await issuePortalSession(db, tenantId, kind, account.id);
        const { passwordHash: _p, totpSecret: _s, totpLastStep: _l, resetExpiresAt: _r, ...safe } = account;
        return { token, account: safe };
      });
      if ("invalid" in result && result.invalid) {
        return reply.status(401).send({ error: "unauthorized", message: "invalid authenticator code" });
      }
      return { token: "token" in result ? result.token : null, [kind]: "account" in result ? result.account : null };
    });

    app.post(`/api/v1/${kind}/auth/mfa/enroll`, async (req) => {
      const auth = await getPortalAuth(req, kind);
      const subjectId = auth.subjectId;
      const email = auth.email;
      const secret = base32Encode(randomBytes(20));
      await withTenant(pool, auth.tenantId, (db) =>
        portalUpdateSecurity(db, auth.tenantId, kind, subjectId, { totpSecret: secret, totpEnabled: false, totpLastStep: null }),
      );
      const otpauthUrl = `otpauth://totp/ActionCRM:${encodeURIComponent(email)}?secret=${secret}&issuer=ActionCRM`;
      return { secret, otpauthUrl };
    });

    app.post(`/api/v1/${kind}/auth/mfa/confirm`, async (req, reply) => {
      const auth = await getPortalAuth(req, kind);
      const subjectId = auth.subjectId;
      const email = auth.email;
      const body = (req.body ?? {}) as { code?: unknown };
      const code = typeof body.code === "string" ? body.code : "";
      const account = await withTenant(pool, auth.tenantId, (db) =>
        portalSecurityByEmail(db, auth.tenantId, kind, email),
      );
      if (!account?.totpSecret) {
        return reply.status(400).send({ error: "bad_request", message: "MFA enrollment not started" });
      }
      const step = totpStepFor(account.totpSecret, code);
      if (step === null) {
        return reply.status(401).send({ error: "unauthorized", message: "invalid authenticator code" });
      }
      await withTenant(pool, auth.tenantId, (db) =>
        portalUpdateSecurity(db, auth.tenantId, kind, subjectId, { totpEnabled: true, totpLastStep: step }),
      );
      return { mfaEnabled: true };
    });

    app.post(`/api/v1/${kind}/auth/mfa/disable`, async (req, reply) => {
      const auth = await getPortalAuth(req, kind);
      const subjectId = auth.subjectId;
      const email = auth.email;
      const body = (req.body ?? {}) as { password?: unknown };
      const password = typeof body.password === "string" ? body.password : "";
      const account = await withTenant(pool, auth.tenantId, (db) =>
        portalSecurityByEmail(db, auth.tenantId, kind, email),
      );
      if (!account || !(await verifyPassword(password, account.passwordHash))) {
        return reply.status(401).send({ error: "unauthorized", message: "invalid password" });
      }
      await withTenant(pool, auth.tenantId, (db) =>
        portalUpdateSecurity(db, auth.tenantId, kind, subjectId, {
          totpEnabled: false,
          totpSecret: null,
          totpLastStep: null,
        }),
      );
      return { mfaEnabled: false };
    });
  }

  app.post("/api/v1/vendor/catalog/import", async (req, reply) => {
    const auth = await getVendorAuth(req);
    const body = (req.body ?? {}) as { csvText?: unknown };
    const csvText = typeof body.csvText === "string" ? body.csvText : "";
    if (!csvText.trim()) {
      return reply.status(400).send({ error: "bad_request", message: "csvText is required" });
    }
    const rows = parseCsv(csvText);
    if (rows.length < 2) {
      return reply.status(400).send({ error: "bad_request", message: "CSV needs a header row and at least one data row" });
    }
    const header = rows[0]!.map((h) => h.trim().toLowerCase());
    const colS = (names: string[]) => {
      for (const n of names) {
        const idx = header.indexOf(n);
        if (idx !== -1) return idx;
      }
      return -1;
    };
    const skuIdx = colS(["sku"]);
    const priceIdx = colS(["price_usd", "price", "unitpriceusd", "unit_price_usd"]);
    const costIdx = colS(["cost_usd", "cost"]);
    const invIdx = colS(["inventory_count", "inventory", "stock"]);
    const activeIdx = colS(["active"]);
    if (skuIdx === -1) {
      return reply.status(400).send({ error: "bad_request", message: "CSV header must include sku (and optionally price_usd, cost_usd, inventory_count, active)" });
    }
    const result = await withTenant(pool, auth.tenantId, async (db) => {
      let updated = 0;
      let pending = 0;
      let skipped = 0;
      const errors: Array<{ row: number; message: string }> = [];
      for (let i = 1; i < rows.length; i++) {
        const cells = rows[i]!;
        const sku = (cells[skuIdx] ?? "").trim();
        if (!sku) {
          skipped += 1;
          continue;
        }
        const product = await getVendorCatalogProduct(db, auth.tenantId, sku);
        if (!product || product.vendorUserId !== auth.vendor.id) {
          skipped += 1;
          continue;
        }
        const priceRaw = priceIdx >= 0 ? Number(cells[priceIdx]) : NaN;
        const costRaw = costIdx >= 0 ? Number(cells[costIdx]) : NaN;
        const invRaw = invIdx >= 0 ? Number(cells[invIdx]) : NaN;
        const activeRaw = activeIdx >= 0 ? ["true", "1", "yes"].includes((cells[activeIdx] ?? "").trim().toLowerCase()) : undefined;
        if ((priceIdx >= 0 && (!Number.isFinite(priceRaw) || priceRaw <= 0)) || (costIdx >= 0 && (!Number.isFinite(costRaw) || costRaw < 0)) || (invIdx >= 0 && (!Number.isInteger(invRaw) || invRaw < 0))) {
          errors.push({ row: i + 1, message: `invalid numeric value for sku ${sku}` });
          continue;
        }
        const wantsPrice = priceIdx >= 0 && Number.isFinite(priceRaw);
        const deltaPct = wantsPrice && product.priceUsd > 0 ? Math.abs(priceRaw - product.priceUsd) / product.priceUsd : 0;
        if (wantsPrice && deltaPct > 0.2) {
          await setPendingPrice(db, auth.tenantId, product.id, priceRaw, auth.vendor.email);
          pending += 1;
        }
        await updateVendorCatalogProduct(db, auth.tenantId, product.id, {
          priceUsd: wantsPrice && deltaPct <= 0.2 ? priceRaw : undefined,
          costUsd: costIdx >= 0 ? costRaw : undefined,
          inventoryCount: invIdx >= 0 ? invRaw : undefined,
          active: activeRaw,
        });
        updated += 1;
      }
      return { rows: rows.length - 1, updated, pendingApproval: pending, skipped, errors };
    });
    return result;
  });

  app.get("/api/v1/admin/vendor/catalog/pending", async (req) => {
    requireAdmin(req.ctx);
    const tenantId = req.ctx.tenantId;
    const products = await withTenant(pool, tenantId, (db) => listPendingPriceProducts(db, tenantId));
    return { products };
  });

  app.post("/api/v1/admin/vendor/catalog/:id/price-decision", async (req, reply) => {
    requireAdmin(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid product id" });
    }
    const body = (req.body ?? {}) as { decision?: unknown };
    if (body.decision !== "approve" && body.decision !== "reject") {
      return reply.status(400).send({ error: "bad_request", message: "decision must be approve or reject" });
    }
    const tenantId = req.ctx.tenantId;
    const product = await withTenant(pool, tenantId, (db) =>
      decidePendingPrice(db, tenantId, id, body.decision === "approve"),
    );
    if (!product) {
      return reply.status(404).send({ error: "not_found", message: "no pending price change for this product" });
    }
    return { product };
  });

  const PARTNER_TIER_RATES: Record<string, number> = { gold: 0.1, silver: 0.07, bronze: 0.05 };

  async function partnerCommissionRows(
    db: Queryable,
    tenantId: string,
    partnerId: string,
  ): Promise<Array<{ partnerDealId: string; dealName: string; expectedAmountUsd: number; commissionUsd: number; earned: boolean; crmStage: string | null }>> {
    const partner = await getPartner(db, tenantId, partnerId);
    if (!partner) return [];
    const rate = PARTNER_TIER_RATES[partner.tier] ?? 0.05;
    const deals = await listPartnerDeals(db, tenantId, partnerId);
    const rows = [];
    for (const deal of deals) {
      if (deal.status !== "approved") continue;
      let crmStage: string | null = null;
      if (deal.crmDealId) {
        const fields = new Map(
          (await listCurrentFields(db, tenantId, deal.crmDealId)).map((f) => [f.field, f.value]),
        );
        crmStage = typeof fields.get("stage") === "string" ? (fields.get("stage") as string) : null;
      }
      rows.push({
        partnerDealId: deal.id,
        dealName: deal.dealName,
        expectedAmountUsd: deal.expectedAmountUsd,
        commissionUsd: Math.round(deal.expectedAmountUsd * rate * 100) / 100,
        earned: crmStage === "closed",
        crmStage,
      });
    }
    return rows;
  }

  app.get("/api/v1/partner/commissions", async (req) => {
    const auth = await getPartnerAuth(req);
    const rows = await withTenant(pool, auth.tenantId, (db) =>
      partnerCommissionRows(db, auth.tenantId, auth.partner.id),
    );
    return {
      tier: auth.partner.tier,
      ratePct: Math.round((PARTNER_TIER_RATES[auth.partner.tier] ?? 0.05) * 10000) / 100,
      rows,
      totalEarnedUsd: Math.round(rows.filter((r) => r.earned).reduce((s, r) => s + r.commissionUsd, 0) * 100) / 100,
      totalProjectedUsd: Math.round(rows.reduce((s, r) => s + r.commissionUsd, 0) * 100) / 100,
    };
  });

  app.get("/api/v1/admin/partner-commissions", async (req) => {
    requireAdmin(req.ctx);
    const q = req.query as { partnerId?: string };
    const tenantId = req.ctx.tenantId;
    const rows = await withTenant(pool, tenantId, async (db) => {
      if (q.partnerId) {
        if (!TenantId.safeParse(q.partnerId).success) {
          throw Object.assign(new Error("valid partnerId is required when provided"), { statusCode: 400 });
        }
        return partnerCommissionRows(db, tenantId, q.partnerId);
      }
      const all = await listPartnerDeals(db, tenantId, null);
      const partnerIds = [...new Set(all.map((d) => d.partnerId))];
      const out = [];
      for (const pid of partnerIds) out.push(...(await partnerCommissionRows(db, tenantId, pid)));
      return out;
    });
    return { rows };
  });

  /* ================= Knowledge versions + ratings ================= */

  app.get("/api/v1/knowledge/articles/:id/versions", async (req, reply) => {
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid article id" });
    }
    const tenantId = req.ctx.tenantId;
    const article = await withTenant(pool, tenantId, (db) => getArticle(db, tenantId, id));
    if (!article) {
      return reply.status(404).send({ error: "not_found", message: "article not found" });
    }
    const versions = await withTenant(pool, tenantId, (db) => listArticleVersions(db, tenantId, id));
    return { versions };
  });

  app.post("/api/v1/knowledge/articles/:id/ratings", async (req, reply) => {
    requireWriter(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid article id" });
    }
    const body = (req.body ?? {}) as { helpful?: unknown };
    if (typeof body.helpful !== "boolean") {
      return reply.status(400).send({ error: "bad_request", message: "helpful (boolean) is required" });
    }
    const tenantId = req.ctx.tenantId;
    const userId = req.ctx.userId;
    if (!userId || !TenantId.safeParse(userId).success) {
      return reply.status(400).send({ error: "bad_request", message: "user context required" });
    }
    const summary = await withTenant(pool, tenantId, async (db) => {
      const article = await getArticle(db, tenantId, id);
      if (!article) return null;
      await rateArticle(db, tenantId, id, userId, body.helpful as boolean);
      return articleRatingSummary(db, tenantId, id);
    });
    if (!summary) {
      return reply.status(404).send({ error: "not_found", message: "article not found" });
    }
    return { summary };
  });

  app.get("/api/v1/knowledge/articles/:id/rating-summary", async (req, reply) => {
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid article id" });
    }
    const tenantId = req.ctx.tenantId;
    const summary = await withTenant(pool, tenantId, async (db) => {
      const article = await getArticle(db, tenantId, id);
      if (!article) return null;
      return articleRatingSummary(db, tenantId, id);
    });
    if (!summary) {
      return reply.status(404).send({ error: "not_found", message: "article not found" });
    }
    return { summary };
  });

  /* ================= Territory quotas, hierarchy, transfer ================= */

  app.patch("/api/v1/territories/:id", async (req, reply) => {
    requireAdmin(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid territory id" });
    }
    const body = (req.body ?? {}) as { parentId?: unknown };
    if (body.parentId === undefined) {
      return reply.status(400).send({ error: "bad_request", message: "parentId is required (null to detach)" });
    }
    const tenantId = req.ctx.tenantId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const territory = await getTerritory(db, tenantId, id);
      if (!territory) return { notFound: true as const };
      let parentId: string | null = null;
      if (body.parentId !== null) {
        if (typeof body.parentId !== "string" || !TenantId.safeParse(body.parentId).success) {
          return { badParent: true as const };
        }
        parentId = body.parentId;
        if (parentId === id) return { cycle: true as const };
        const parent = await getTerritory(db, tenantId, parentId);
        if (!parent) return { badParent: true as const };
        const ancestors = await territorySubtreeIds(db, tenantId, id);
        if (ancestors.includes(parentId)) return { cycle: true as const };
      }
      await db.query(
        "UPDATE territories SET parent_id = $3, updated_at = now() WHERE tenant_id = $1 AND id = $2",
        [tenantId, id, parentId],
      );
      return { territory: await getTerritory(db, tenantId, id) };
    });
    if ("notFound" in outcome && outcome.notFound) {
      return reply.status(404).send({ error: "not_found", message: "territory not found" });
    }
    if ("badParent" in outcome && outcome.badParent) {
      return reply.status(400).send({ error: "bad_request", message: "parent territory not found" });
    }
    if ("cycle" in outcome && outcome.cycle) {
      return reply.status(400).send({ error: "bad_request", message: "parent would create a territory cycle" });
    }
    return { territory: "territory" in outcome ? outcome.territory : null };
  });

  app.put("/api/v1/territories/:id/quota", async (req, reply) => {
    requireAdmin(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid territory id" });
    }
    const body = (req.body ?? {}) as { periodType?: unknown; periodStart?: unknown; quotaUsd?: unknown };
    const periodType = body.periodType === "quarter" ? "quarter" : body.periodType === "month" || body.periodType === undefined ? "month" : null;
    if (!periodType || typeof body.quotaUsd !== "number" || !Number.isFinite(body.quotaUsd) || body.quotaUsd < 0) {
      return reply.status(400).send({ error: "bad_request", message: "periodType (month|quarter) and quotaUsd (>= 0) are required" });
    }
    const tenantId = req.ctx.tenantId;
    const window = periodWindow(periodType, typeof body.periodStart === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.periodStart) ? new Date(`${body.periodStart}T00:00:00Z`) : new Date());
    const quota = await withTenant(pool, tenantId, async (db) => {
      const territory = await getTerritory(db, tenantId, id);
      if (!territory) return null;
      return upsertTerritoryQuota(db, {
        tenantId,
        territoryId: id,
        periodType,
        periodStart: window.periodStart,
        quotaUsd: body.quotaUsd as number,
      });
    });
    if (!quota) {
      return reply.status(404).send({ error: "not_found", message: "territory not found" });
    }
    return { quota };
  });

  app.get("/api/v1/territories/:id/attainment", async (req, reply) => {
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid territory id" });
    }
    const q = req.query as { period?: string; periodStart?: string };
    const window = periodWindow(
      parsePeriod(q.period),
      q.periodStart && /^\d{4}-\d{2}-\d{2}$/.test(q.periodStart) ? new Date(`${q.periodStart}T00:00:00Z`) : new Date(),
    );
    const tenantId = req.ctx.tenantId;
    const data = await withTenant(pool, tenantId, async (db) => {
      const territory = await getTerritory(db, tenantId, id);
      if (!territory) return null;
      const subtreeIds = new Set(await territorySubtreeIds(db, tenantId, id));
      const subtreeRows = (await listTerritories(db, tenantId)).filter((t) => subtreeIds.has(t.id));
      const { deals } = await loadEnrichedDeals(db, tenantId);
      const accountFields = await currentFieldsForType(db, tenantId, "account", ["region", "industry", "segment", "headcount", "annualRevenueUsd", "territoryId"]);
      const accountIds = new Set<string>();
      for (const [accId, fields] of accountFields) {
        const stamped = fields.get("territoryId");
        const byStamp = typeof stamped === "string" && subtreeIds.has(stamped);
        const byCriteria = subtreeRows.some((t) => {
          const criteria = (Array.isArray(t.criteria) ? t.criteria : []) as TerritoryCriterion[];
          return criteria.length > 0 && matchesCriteria(fields, criteria);
        });
        if (byStamp || byCriteria) accountIds.add(accId);
      }
      const startMs = window.start.getTime();
      const endMs = window.endExclusive.getTime();
      let wonUsd = 0;
      let wonCount = 0;
      let pipelineUsd = 0;
      for (const d of deals) {
        if (!d.accountId || !accountIds.has(d.accountId)) continue;
        const ms = d.closeDate.getTime();
        if (ms < startMs || ms >= endMs) continue;
        if (d.stage === "closed") {
          wonUsd += d.amountUsd;
          wonCount += 1;
        } else if (d.stage !== "lost") {
          pipelineUsd += d.amountUsd;
        }
      }
      const quotaRow = await getTerritoryQuota(db, tenantId, id, window.period, window.periodStart);
      const quotaUsd = quotaRow?.quotaUsd ?? null;
      return {
        territory,
        period: window.period,
        periodStart: window.periodStart,
        accounts: accountIds.size,
        wonUsd: Math.round(wonUsd * 100) / 100,
        wonCount,
        pipelineUsd: Math.round(pipelineUsd * 100) / 100,
        quotaUsd,
        attainmentPct: quotaUsd !== null && quotaUsd > 0 ? Math.round((wonUsd / quotaUsd) * 10000) / 100 : null,
      };
    });
    if (!data) {
      return reply.status(404).send({ error: "not_found", message: "territory not found" });
    }
    return data;
  });

  app.post("/api/v1/territories/:id/transfer", async (req, reply) => {
    requireAdmin(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid territory id" });
    }
    const body = (req.body ?? {}) as { accountIds?: unknown; toTerritoryId?: unknown };
    const accountIds = Array.isArray(body.accountIds)
      ? body.accountIds.filter((v): v is string => typeof v === "string" && TenantId.safeParse(v).success)
      : [];
    const toTerritoryId = typeof body.toTerritoryId === "string" ? body.toTerritoryId : "";
    if (accountIds.length === 0 || !TenantId.safeParse(toTerritoryId).success) {
      return reply.status(400).send({ error: "bad_request", message: "accountIds (uuid[]) and toTerritoryId (uuid) are required" });
    }
    const tenantId = req.ctx.tenantId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const from = await getTerritory(db, tenantId, id);
      const to = await getTerritory(db, tenantId, toTerritoryId);
      if (!from || !to) return { notFound: true as const };
      let owner = to.ownerId;
      if (!owner) {
        const repIds = await listTerritoryRepIds(db, tenantId, to.id);
        owner = repIds[0] ?? null;
      }
      let transferred = 0;
      for (const accId of accountIds) {
        const account = await getEntity(db, tenantId, accId);
        if (!account || account.entityType !== "account") continue;
        await setField(db, { tenantId, entityId: accId, field: "territoryId", value: to.id, sourceId: "territory:transfer", confidence: 1, model: "territory/transfer", promptVersion: "v1" });
        if (owner) {
          await setField(db, { tenantId, entityId: accId, field: "ownerId", value: owner, sourceId: "territory:transfer", confidence: 1, model: "territory/transfer", promptVersion: "v1" });
        }
        transferred += 1;
      }
      return { transferred, toTerritoryId: to.id, ownerId: owner };
    });
    if ("notFound" in outcome && outcome.notFound) {
      return reply.status(404).send({ error: "not_found", message: "territory not found" });
    }
    return outcome;
  });

  /* ================= Omnichannel SLA escalation ================= */

  app.post("/api/v1/omnichannel/sla/escalate", async (req) => {
    requireAdmin(req.ctx);
    const tenantId = req.ctx.tenantId;
    const today = isoDate(new Date());
    const result = await withTenant(pool, tenantId, async (db) => {
      const records = await listSlaRecords(db, tenantId, 500);
      const now = new Date();
      let created = 0;
      let skipped = 0;
      for (const record of records) {
        if (!slaBreach(record, now).breached) continue;
        const key = `sla-escalate:${record.caseId}:${today}`;
        const existing = await getActionByIdempotencyKey(db, tenantId, key);
        if (existing) {
          skipped += 1;
          continue;
        }
        await createAction(db, {
          tenantId,
          type: "escalate_risk",
          targetEntityId: record.caseId,
          payload: {
            caseId: record.caseId,
            source: "sla-escalation",
            firstResponseDue: record.firstResponseDue,
            resolutionDue: record.resolutionDue,
          },
          idempotencyKey: key,
          reversible: true,
        });
        created += 1;
        // Notify the case owner by email (best-effort).
        try {
          const ownerRes = await db.query<{ value: unknown }>(
            `SELECT value FROM entity_fields
             WHERE tenant_id = $1 AND entity_id = $2 AND field = 'ownerId'
             ORDER BY created_at DESC LIMIT 1`,
            [tenantId, record.caseId],
          );
          const ownerId = typeof ownerRes.rows[0]?.value === "string" ? (ownerRes.rows[0].value as string) : null;
          if (ownerId) {
            const userRes = await db.query<{ email: string }>(
              "SELECT email FROM users WHERE tenant_id = $1 AND id = $2",
              [tenantId, ownerId],
            );
            const toEmail = userRes.rows[0]?.email;
            if (toEmail) {
              await sendExternalEmail(
                toEmail,
                "SLA breach escalation — case needs attention",
                `A case assigned to you has breached its SLA (first response due ${record.firstResponseDue}, resolution due ${record.resolutionDue}). An escalate_risk action was proposed in Action CRM for review.`,
              );
            }
          }
        } catch (err) {
          console.error("SLA breach email failed:", err);
        }
      }
      return { created, skipped };
    });
    return result;
  });

  /* ================= Portal signatures + document download ================= */

  app.post("/api/v1/portal/quotes/:id/sign", async (req, reply) => {
    const identity = await resolvePortalIdentity(req);
    const tenantId = identity?.tenantId ?? (await resolvePortalTenant(req));
    if (!tenantId) {
      return reply.status(404).send({ error: "not_found", message: "unknown workspace" });
    }
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid quote id" });
    }
    const body = (req.body ?? {}) as { email?: unknown; typedName?: unknown };
    const email = identity?.email ?? portalEmail(body.email);
    const typedName = typeof body.typedName === "string" ? body.typedName.trim() : "";
    if (!email.includes("@") || !typedName) {
      return reply.status(400).send({ error: "bad_request", message: "email and typedName are required" });
    }
    const signature = await withTenant(pool, tenantId, async (db) => {
      const entity = await getEntity(db, tenantId, id);
      if (!entity || entity.entityType !== "quote") return null;
      const fields = new Map(
        (await listCurrentFields(db, tenantId, id)).map((f) => [f.field, f.value]),
      );
      if (!(await portalQuoteVisibleTo(db, tenantId, fields, email))) return null;
      return createPortalSignature(db, {
        tenantId,
        quoteId: id,
        email,
        typedName,
        ip: req.ip ?? null,
      });
    });
    if (!signature) {
      return reply.status(404).send({ error: "not_found", message: "quote not found" });
    }
    return reply.status(201).send({ signature });
  });

  app.get("/api/v1/admin/portal-signatures", async (req, reply) => {
    requireAdmin(req.ctx);
    const q = req.query as { quoteId?: string };
    if (!q.quoteId || !TenantId.safeParse(q.quoteId).success) {
      return reply.status(400).send({ error: "bad_request", message: "quoteId (uuid) is required" });
    }
    const tenantId = req.ctx.tenantId;
    const quoteId = q.quoteId;
    const signatures = await withTenant(pool, tenantId, (db) =>
      listPortalSignatures(db, tenantId, quoteId),
    );
    return { signatures };
  });

  app.get("/api/v1/portal/documents/:id/download", async (req, reply) => {
    const identity = await resolvePortalIdentity(req);
    const tenantId = identity?.tenantId ?? (await resolvePortalTenant(req));
    if (!tenantId) {
      return reply.status(404).send({ error: "not_found", message: "unknown workspace" });
    }
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid document id" });
    }
    const email = identity?.email ?? portalEmail((req.query as { email?: unknown }).email);
    if (!email.includes("@")) {
      return reply.status(400).send({ error: "bad_request", message: "email query param is required" });
    }
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const entity = await getEntity(db, tenantId, id);
      if (!entity || entity.entityType !== "document") return { notFound: true as const };
      const fields = new Map(
        (await listCurrentFields(db, tenantId, id)).map((f) => [f.field, f.value]),
      );
      if (!(await portalDocumentVisibleTo(db, tenantId, fields, email))) return { notFound: true as const };
      const expiresAt = typeof fields.get("expiresAt") === "string" ? (fields.get("expiresAt") as string) : null;
      if (expiresAt && expiresAt < isoDate(new Date())) return { expired: true as const };
      await logDocumentAccess(db, { tenantId, documentId: id, email, ip: req.ip ?? null });
      return {
        url: typeof fields.get("url") === "string" ? (fields.get("url") as string) : null,
      };
    });
    if ("notFound" in outcome && outcome.notFound) {
      return reply.status(404).send({ error: "not_found", message: "document not found" });
    }
    if ("expired" in outcome && outcome.expired) {
      return reply.status(410).send({ error: "gone", message: "document access has expired" });
    }
    return { url: "url" in outcome ? outcome.url : null };
  });

  app.get("/api/v1/admin/portal-document-access", async (req, reply) => {
    requireAdmin(req.ctx);
    const q = req.query as { documentId?: string };
    if (!q.documentId || !TenantId.safeParse(q.documentId).success) {
      return reply.status(400).send({ error: "bad_request", message: "documentId (uuid) is required" });
    }
    const tenantId = req.ctx.tenantId;
    const documentId = q.documentId;
    const accessLog = await withTenant(pool, tenantId, (db) =>
      listDocumentAccessLog(db, tenantId, documentId),
    );
    return { accessLog };
  });

  /* ================= Record shares + inbound sync ================= */

  app.post("/api/v1/records/:entityId/shares", async (req, reply) => {
    requireWriter(req.ctx);
    const { entityId } = req.params as { entityId: string };
    if (!TenantId.safeParse(entityId).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid entity id" });
    }
    const body = (req.body ?? {}) as { userId?: unknown };
    if (typeof body.userId !== "string" || !TenantId.safeParse(body.userId).success) {
      return reply.status(400).send({ error: "bad_request", message: "valid userId is required" });
    }
    const tenantId = req.ctx.tenantId;
    const userId = body.userId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const entity = await getEntity(db, tenantId, entityId);
      if (!entity) return { notFound: true as const };
      const grantee = await db.query<{ id: string }>(
        "SELECT id FROM users WHERE tenant_id = $1 AND id = $2",
        [tenantId, userId],
      );
      if (!grantee.rows[0]) return { badUser: true as const };
      const share = await createRecordShare(db, {
        tenantId,
        entityId,
        granteeUserId: userId,
        grantedBy: req.ctx.userId,
      });
      return { share, duplicate: share === null };
    });
    if ("notFound" in outcome && outcome.notFound) {
      return reply.status(404).send({ error: "not_found", message: "record not found" });
    }
    if ("badUser" in outcome && outcome.badUser) {
      return reply.status(400).send({ error: "bad_request", message: "user not found in tenant" });
    }
    return reply.status("duplicate" in outcome && outcome.duplicate ? 200 : 201).send(outcome);
  });

  app.get("/api/v1/records/:entityId/shares", async (req, reply) => {
    const { entityId } = req.params as { entityId: string };
    if (!TenantId.safeParse(entityId).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid entity id" });
    }
    const tenantId = req.ctx.tenantId;
    const shares = await withTenant(pool, tenantId, (db) => listRecordShares(db, tenantId, entityId));
    return { shares };
  });

  app.delete("/api/v1/records/:entityId/shares/:userId", async (req, reply) => {
    requireWriter(req.ctx);
    const { entityId, userId } = req.params as { entityId: string; userId: string };
    if (!TenantId.safeParse(entityId).success || !TenantId.safeParse(userId).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid entity or user id" });
    }
    const tenantId = req.ctx.tenantId;
    const removed = await withTenant(pool, tenantId, (db) =>
      deleteRecordShare(db, tenantId, entityId, userId),
    );
    return { removed };
  });

  app.get("/api/v1/records/shared-with-me", async (req, reply) => {
    const tenantId = req.ctx.tenantId;
    const userId = req.ctx.userId;
    if (!userId || !TenantId.safeParse(userId).success) {
      return reply.status(400).send({ error: "bad_request", message: "user context required" });
    }
    const shares = await withTenant(pool, tenantId, (db) => listSharesForUser(db, tenantId, userId));
    return { shares };
  });

  app.post("/api/v1/integrations/sync/inbound", async (req, reply) => {
    const syncKey = process.env.CRM_SYNC_KEY ?? "";
    if (!syncKey) {
      return reply.status(503).send({ error: "sync_not_configured", message: "inbound sync is not configured (set CRM_SYNC_KEY)" });
    }
    if (String(req.headers["x-sync-key"] ?? "") !== syncKey) {
      return reply.status(401).send({ error: "unauthorized", message: "invalid sync key" });
    }
    const tenantId = await resolvePortalTenant(req);
    if (!tenantId) {
      return reply.status(404).send({ error: "not_found", message: "unknown workspace" });
    }
    const body = (req.body ?? {}) as { sourceSystem?: unknown; entityType?: unknown; externalId?: unknown; fields?: unknown };
    const sourceSystem = typeof body.sourceSystem === "string" ? body.sourceSystem.trim() : "";
    const entityType = body.entityType;
    const externalId = typeof body.externalId === "string" ? body.externalId.trim() : "";
    const fieldsIn =
      body.fields && typeof body.fields === "object" && !Array.isArray(body.fields)
        ? (body.fields as Record<string, unknown>)
        : null;
    if (
      !sourceSystem ||
      (entityType !== "account" && entityType !== "deal" && entityType !== "person" && entityType !== "lead") ||
      !externalId ||
      !fieldsIn
    ) {
      return reply.status(400).send({
        error: "bad_request",
        message: "sourceSystem, entityType (account|deal|person|lead), externalId, and fields object are required",
      });
    }
    const result = await withTenant(pool, tenantId, async (db) => {
      const found = await db.query<{ entity_id: string }>(
        `SELECT ef.entity_id
         FROM entity_fields ef
         JOIN entities e ON e.id = ef.entity_id AND e.entity_type = $3
         WHERE ef.tenant_id = $1 AND ef.field = 'externalId' AND ef.value = $2::jsonb
           AND EXISTS (
             SELECT 1 FROM entity_fields sf
             WHERE sf.tenant_id = ef.tenant_id AND sf.entity_id = ef.entity_id
               AND sf.field = 'externalSource' AND sf.value = $4::jsonb
               AND NOT EXISTS (
                 SELECT 1 FROM entity_fields newer
                 WHERE newer.tenant_id = sf.tenant_id AND newer.entity_id = sf.entity_id
                   AND newer.field = sf.field AND newer.supersedes = sf.id
               )
           )
           AND NOT EXISTS (
             SELECT 1 FROM entity_fields newer
             WHERE newer.tenant_id = ef.tenant_id AND newer.entity_id = ef.entity_id
               AND newer.field = ef.field AND newer.supersedes = ef.id
           )
         LIMIT 1`,
        [tenantId, JSON.stringify(externalId), entityType, JSON.stringify(sourceSystem)],
      );
      let entityId = found.rows[0]?.entity_id ?? null;
      let created = false;
      if (!entityId) {
        const entity = await createEntity(db, {
          tenantId,
          entityType: entityType as EntityRecord["entityType"],
          name: typeof fieldsIn.name === "string" ? fieldsIn.name : `${entityType} ${externalId}`,
        });
        entityId = entity.id;
        created = true;
        const base = { tenantId, entityId, sourceId: `sync:${sourceSystem}:${externalId}`, confidence: 1, model: "sync/inbound", promptVersion: "v1" };
        await setField(db, { ...base, field: "externalSource", value: sourceSystem });
        await setField(db, { ...base, field: "externalId", value: externalId });
      }
      const base = { tenantId, entityId, sourceId: `sync:${sourceSystem}:${externalId}`, confidence: 1, model: "sync/inbound", promptVersion: "v1" };
      for (const [key, value] of Object.entries(fieldsIn)) {
        if (key === "externalId" || key === "externalSource") continue;
        await setField(db, { ...base, field: key, value });
      }
      return { entityId, created };
    });
    return reply.status(result.created ? 201 : 200).send(result);
  });

  /* ================= SAML SSO ================= */

  let samlClientCache: ReturnType<typeof buildSamlClient> | null = null;

  app.get("/api/v1/auth/saml/metadata", async (_req, reply) => {
    const config = samlConfigFromEnv(publicBaseUrl());
    if (!config) {
      return reply.status(503).send({ error: "saml_not_configured", message: "SAML is not configured on this deployment" });
    }
    const saml = (samlClientCache ??= buildSamlClient(config));
    const xml = saml.generateServiceProviderMetadata(null, null);
    return reply.type("application/samlmetadata+xml").send(xml);
  });

  app.get("/api/v1/auth/saml/login", async (req, reply) => {
    const config = samlConfigFromEnv(publicBaseUrl());
    if (!config) {
      return reply.status(503).send({ error: "saml_not_configured", message: "SAML is not configured on this deployment" });
    }
    const tenantName = ((req.query as { tenant?: string }).tenant ?? "").trim();
    if (!tenantName) {
      return reply.status(400).send({ error: "bad_request", message: "tenant query param is required" });
    }
    const tenant = await findTenantByName(adminPool, tenantName);
    if (!tenant) {
      return reply.status(404).send({ error: "not_found", message: "unknown workspace" });
    }
    const relayState = signSsoState({ tenantId: tenant.id, nonce: randomUUID() });
    const saml = (samlClientCache ??= buildSamlClient(config));
    const url = await saml.getAuthorizeUrlAsync(relayState, {});
    return reply.redirect(url);
  });

  app.post("/api/v1/auth/saml/acs", async (req, reply) => {
    const config = samlConfigFromEnv(publicBaseUrl());
    if (!config) {
      return reply.status(503).send({ error: "saml_not_configured", message: "SAML is not configured on this deployment" });
    }
    const body = (req.body ?? {}) as { SAMLResponse?: unknown; RelayState?: unknown };
    const samlResponse = typeof body.SAMLResponse === "string" ? body.SAMLResponse : "";
    const relayStateRaw = typeof body.RelayState === "string" ? body.RelayState : "";
    if (!samlResponse || !relayStateRaw) {
      return reply.status(400).send({ error: "bad_request", message: "SAMLResponse and RelayState are required" });
    }
    const relay = verifySsoState(relayStateRaw);
    if (!relay) {
      return reply.status(401).send({ error: "unauthorized", message: "invalid or expired SAML RelayState" });
    }
    const saml = (samlClientCache ??= buildSamlClient(config));
    let profile: { nameID?: string; email?: string; attributes?: Record<string, unknown> };
    try {
      const result = await saml.validatePostResponseAsync({
        SAMLResponse: samlResponse,
        RelayState: relayStateRaw,
      });
      profile = result.profile as typeof profile;
    } catch (err) {
      return reply.status(401).send({
        error: "unauthorized",
        message: err instanceof Error ? err.message : "SAML assertion validation failed",
      });
    }
    const emailAttr = profile.email ?? (profile.attributes?.email as string | undefined) ?? (profile.attributes?.mail as string | undefined);
    const nameId = profile.nameID ?? "";
    const email = (emailAttr ?? (nameId.includes("@") ? nameId : "")).trim().toLowerCase();
    if (!email.includes("@")) {
      return reply.status(401).send({ error: "unauthorized", message: "SAML assertion has no email identity" });
    }
    const rolesAttr = profile.attributes?.roles;
    const roles = rolesFromClaims(
      { sub: nameId, roles: Array.isArray(rolesAttr) ? rolesAttr : rolesAttr ? [rolesAttr] : undefined },
      process.env.SSO_DEFAULT_ROLE ?? "seller",
    );
    const provisioned = await provisionSsoUser(relay.tenantId, email, roles);
    if ("planLimit" in provisioned && provisioned.planLimit) {
      return reply.redirect("/login?sso_error=plan_limit");
    }
    const userRow = provisioned as { id: string; roles: string[]; tokenVersion: number };
    const jwt = await signAccessToken({
      tenantId: relay.tenantId,
      userId: userRow.id,
      roles: userRow.roles,
      tokenVersion: userRow.tokenVersion,
    });
    const samlRefresh = await issueRefreshToken(relay.tenantId, userRow.id);
    const fragment = new URLSearchParams({ token: jwt, refreshToken: samlRefresh, roles: userRow.roles.join(","), email }).toString();
    return reply.redirect(`/app#${fragment}`);
  });

  /* ================= Customer portal auth ================= */

  app.post("/api/v1/portal/auth/register", async (req, reply) => {
    const tenantId = await resolvePortalTenant(req);
    if (!tenantId) {
      return reply.status(400).send({ error: "bad_request", message: "x-portal-tenant header or ?tenant= query parameter is required" });
    }
    const body = (req.body ?? {}) as { email?: unknown; password?: unknown };
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    if (!email.includes("@") || password.length < 8) {
      return reply.status(400).send({ error: "bad_request", message: "a valid email and a password of at least 8 characters are required" });
    }
    const passwordHash = await hashPassword(password);
    const verifyToken = randomBytes(32).toString("hex");
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const found = await portalPersonByEmail(db, tenantId, email);
      if (!found) return { noPerson: true as const };
      const portalUser = await createPortalUser(db, {
        tenantId,
        personId: found.entity.id,
        email,
        passwordHash,
        verificationTokenHash: hashPortalToken(verifyToken),
      });
      return { portalUser };
    });
    if ("noPerson" in outcome && outcome.noPerson) {
      return reply.status(404).send({ error: "not_found", message: "no contact found for this email in this workspace" });
    }
    const portalUser = "portalUser" in outcome ? outcome.portalUser : null;
    if (!portalUser) {
      return reply.status(409).send({ error: "conflict", message: "a customer account with this email already exists" });
    }
    await sendPortalSecurityEmail(
      "portal",
      email,
      "Verify your portal email",
      `${publicBaseUrl()}/portal#verify=${verifyToken}`,
    );
    return reply.status(201).send({ portalUser });
  });

  app.post("/api/v1/portal/auth/login", async (req, reply) => {
    const tenantId = await resolvePortalTenant(req);
    if (!tenantId) {
      return reply.status(400).send({ error: "bad_request", message: "x-portal-tenant header or ?tenant= query parameter is required" });
    }
    const body = (req.body ?? {}) as { email?: unknown; password?: unknown };
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const result = await withTenant(pool, tenantId, async (db) => {
      const account = await findPortalSecurityByEmail(db, tenantId, email);
      if (!account || !(await verifyPassword(password, account.passwordHash))) return null;
      if (account.status !== "active") return { suspended: true as const };
      if (!account.emailVerified && process.env.PORTAL_REQUIRE_EMAIL_VERIFICATION === "true") {
        return { unverified: true as const };
      }
      const { passwordHash: _p, totpSecret: _s, totpLastStep: _l, resetExpiresAt: _r, ...safe } = account;
      if (account.totpEnabled) {
        return { mfaRequired: true as const, challengeToken: signPortalMfaToken({ sub: account.id, tenantId, kind: "portal" }), portalUser: safe };
      }
      const token = await issuePortalSession(db, tenantId, "portal", account.id);
      return { token, portalUser: safe };
    });
    if (!result) {
      return reply.status(401).send({ error: "unauthorized", message: "invalid portal credentials" });
    }
    if ("suspended" in result && result.suspended) {
      return reply.status(403).send({ error: "forbidden", message: "portal account is not active" });
    }
    if ("unverified" in result && result.unverified) {
      return reply.status(403).send({ error: "forbidden", message: "email not verified — check your inbox" });
    }
    return result;
  });

  app.post("/api/v1/portal/auth/logout", async (req) => {
    const auth = await getCustomerAuth(req);
    await withTenant(pool, auth.tenantId, (db) =>
      deletePortalSession(db, auth.tenantId, hashPortalToken(auth.token)),
    );
    return { loggedOut: true };
  });

  app.get("/api/v1/portal/auth/me", async (req) => {
    const auth = await getCustomerAuth(req);
    return { portalUser: auth.portalUser };
  });

  /* ================= Projects + Tasks ================= */

  const PROJECT_STATUSES = ["planning", "active", "on_hold", "completed", "cancelled"];
  const TASK_STATUSES = ["todo", "in_progress", "blocked", "done"];
  const TASK_PRIORITIES = ["low", "medium", "high", "urgent"];

  const projectOut = async (db: Queryable, tenantId: string, entity: EntityRecord) => {
    const fields = new Map(
      (await listCurrentFields(db, tenantId, entity.id)).map((f) => [f.field, f.value]),
    );
    const tasks = await listEntities(db, tenantId, "task");
    const taskFields = await currentFieldsForType(db, tenantId, "task", ["projectId", "status"]);
    let taskCount = 0;
    let doneCount = 0;
    for (const t of tasks) {
      if (taskFields.get(t.id)?.get("projectId") !== entity.id) continue;
      taskCount += 1;
      if (taskFields.get(t.id)?.get("status") === "done") doneCount += 1;
    }
    return {
      id: entity.id,
      name: entity.name,
      status: String(fields.get("status") ?? "planning"),
      accountId: typeof fields.get("accountId") === "string" ? (fields.get("accountId") as string) : null,
      ownerId: typeof fields.get("ownerId") === "string" ? (fields.get("ownerId") as string) : null,
      dueDate: typeof fields.get("dueDate") === "string" ? (fields.get("dueDate") as string) : null,
      description: typeof fields.get("description") === "string" ? (fields.get("description") as string) : null,
      taskCount,
      doneCount,
      createdAt: entity.createdAt,
    };
  };

  app.get("/api/v1/projects", async (req) => {
    const tenantId = req.ctx.tenantId;
    const projects = await withTenant(pool, tenantId, async (db) => {
      const all = await listEntities(db, tenantId, "project", { order: "desc" });
      const out = [];
      for (const p of all) out.push(await projectOut(db, tenantId, p));
      return out;
    });
    return { projects };
  });

  app.post("/api/v1/projects", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as { name?: unknown; accountId?: unknown; ownerId?: unknown; status?: unknown; dueDate?: unknown; description?: unknown };
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name) {
      return reply.status(400).send({ error: "bad_request", message: "name is required" });
    }
    const status = typeof body.status === "string" && PROJECT_STATUSES.includes(body.status) ? body.status : "planning";
    if (body.status !== undefined && !PROJECT_STATUSES.includes(String(body.status))) {
      return reply.status(400).send({ error: "bad_request", message: `status must be one of: ${PROJECT_STATUSES.join(", ")}` });
    }
    const tenantId = req.ctx.tenantId;
    const project = await withTenant(pool, tenantId, async (db) => {
      const accountId = typeof body.accountId === "string" && body.accountId ? body.accountId : null;
      if (accountId) {
        const account = await getEntity(db, tenantId, accountId);
        if (!account || account.entityType !== "account") {
          throw Object.assign(new Error("linked account not found"), { statusCode: 400 });
        }
      }
      const entity = await createEntity(db, { tenantId, entityType: "project", name });
      const base = { tenantId, entityId: entity.id, sourceId: `ui:${entity.id}`, confidence: 1, model: "ui/create", promptVersion: "v1" };
      await setField(db, { ...base, field: "name", value: name });
      await setField(db, { ...base, field: "status", value: status });
      await setField(db, { ...base, field: "ownerId", value: typeof body.ownerId === "string" && body.ownerId ? body.ownerId : (req.ctx.userId ?? "") });
      if (accountId) await setField(db, { ...base, field: "accountId", value: accountId });
      if (typeof body.dueDate === "string" && body.dueDate) await setField(db, { ...base, field: "dueDate", value: body.dueDate });
      if (typeof body.description === "string" && body.description.trim()) await setField(db, { ...base, field: "description", value: body.description.trim() });
      return entity;
    });
    const out = await withTenant(pool, tenantId, (db) => projectOut(db, tenantId, project));
    return reply.status(201).send({ project: out });
  });

  app.get("/api/v1/projects/:id", async (req, reply) => {
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid project id" });
    }
    const tenantId = req.ctx.tenantId;
    const data = await withTenant(pool, tenantId, async (db) => {
      const entity = await getEntity(db, tenantId, id);
      if (!entity || entity.entityType !== "project") return null;
      const project = await projectOut(db, tenantId, entity);
      const taskEntities = await listEntities(db, tenantId, "task");
      const taskFields = await currentFieldsForType(db, tenantId, "task", ["projectId", "status", "priority", "assigneeId", "dueAt", "title"]);
      const tasks = taskEntities
        .filter((t) => taskFields.get(t.id)?.get("projectId") === id)
        .map((t) => ({
          id: t.id,
          title: String(taskFields.get(t.id)?.get("title") ?? t.name ?? "Task"),
          status: String(taskFields.get(t.id)?.get("status") ?? "todo"),
          priority: String(taskFields.get(t.id)?.get("priority") ?? "medium"),
          assigneeId: typeof taskFields.get(t.id)?.get("assigneeId") === "string" ? (taskFields.get(t.id)!.get("assigneeId") as string) : null,
          dueAt: typeof taskFields.get(t.id)?.get("dueAt") === "string" ? (taskFields.get(t.id)!.get("dueAt") as string) : null,
        }));
      return { project, tasks };
    });
    if (!data) {
      return reply.status(404).send({ error: "not_found", message: "project not found" });
    }
    return data;
  });

  app.patch("/api/v1/projects/:id", async (req, reply) => {
    requireWriter(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid project id" });
    }
    const body = (req.body ?? {}) as { status?: unknown; dueDate?: unknown; description?: unknown; ownerId?: unknown; accountId?: unknown };
    const updates: [string, string][] = [];
    if (body.status !== undefined) {
      if (typeof body.status !== "string" || !PROJECT_STATUSES.includes(body.status)) {
        return reply.status(400).send({ error: "bad_request", message: `status must be one of: ${PROJECT_STATUSES.join(", ")}` });
      }
      updates.push(["status", body.status]);
    }
    if (typeof body.dueDate === "string") updates.push(["dueDate", body.dueDate]);
    if (typeof body.description === "string") updates.push(["description", body.description]);
    if (typeof body.ownerId === "string" && body.ownerId) updates.push(["ownerId", body.ownerId]);
    if (typeof body.accountId === "string" && body.accountId) updates.push(["accountId", body.accountId]);
    if (!updates.length) {
      return reply.status(400).send({ error: "bad_request", message: "nothing to update" });
    }
    const tenantId = req.ctx.tenantId;
    const updated = await withTenant(pool, tenantId, async (db) => {
      const entity = await getEntity(db, tenantId, id);
      if (!entity || entity.entityType !== "project") return null;
      for (const [key, value] of updates) {
        await setField(db, { tenantId, entityId: id, field: key, value, sourceId: `ui:${id}`, confidence: 1, model: "ui/update", promptVersion: "v1" });
      }
      return projectOut(db, tenantId, entity);
    });
    if (!updated) {
      return reply.status(404).send({ error: "not_found", message: "project not found" });
    }
    return { project: updated };
  });

  const taskOut = async (db: Queryable, tenantId: string, entity: EntityRecord) => {
    const fields = new Map(
      (await listCurrentFields(db, tenantId, entity.id)).map((f) => [f.field, f.value]),
    );
    return {
      id: entity.id,
      title: String(fields.get("title") ?? entity.name ?? "Task"),
      status: String(fields.get("status") ?? "todo"),
      priority: String(fields.get("priority") ?? "medium"),
      projectId: typeof fields.get("projectId") === "string" ? (fields.get("projectId") as string) : null,
      accountId: typeof fields.get("accountId") === "string" ? (fields.get("accountId") as string) : null,
      assigneeId: typeof fields.get("assigneeId") === "string" ? (fields.get("assigneeId") as string) : null,
      dueAt: typeof fields.get("dueAt") === "string" ? (fields.get("dueAt") as string) : null,
      description: typeof fields.get("description") === "string" ? (fields.get("description") as string) : null,
      createdAt: entity.createdAt,
    };
  };

  app.get("/api/v1/tasks", async (req, reply) => {
    const q = req.query as { projectId?: string; assigneeId?: string; status?: string; limit?: string };
    if (q.projectId && !TenantId.safeParse(q.projectId).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid projectId" });
    }
    if (q.status !== undefined && !TASK_STATUSES.includes(q.status)) {
      return reply.status(400).send({ error: "bad_request", message: `status must be one of: ${TASK_STATUSES.join(", ")}` });
    }
    const limit = Math.min(200, Math.max(1, Number(q.limit ?? 100) || 100));
    const tenantId = req.ctx.tenantId;
    const tasks = await withTenant(pool, tenantId, async (db) => {
      const all = await listEntities(db, tenantId, "task", { order: "desc", limit: 500 });
      const fieldsByTask = await currentFieldsForType(db, tenantId, "task", ["projectId", "assigneeId", "status"]);
      const out = [];
      for (const t of all) {
        const f = fieldsByTask.get(t.id) ?? new Map<string, unknown>();
        if (q.projectId && f.get("projectId") !== q.projectId) continue;
        if (q.assigneeId && f.get("assigneeId") !== q.assigneeId) continue;
        if (q.status && f.get("status") !== q.status) continue;
        out.push(await taskOut(db, tenantId, t));
        if (out.length >= limit) break;
      }
      return out;
    });
    return { tasks };
  });

  app.post("/api/v1/tasks", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as {
      title?: unknown; projectId?: unknown; accountId?: unknown; assigneeId?: unknown;
      status?: unknown; priority?: unknown; dueAt?: unknown; description?: unknown;
    };
    const title = typeof body.title === "string" ? body.title.trim() : "";
    if (!title) {
      return reply.status(400).send({ error: "bad_request", message: "title is required" });
    }
    const status = body.status === undefined ? "todo" : typeof body.status === "string" && TASK_STATUSES.includes(body.status) ? body.status : null;
    const priority = body.priority === undefined ? "medium" : typeof body.priority === "string" && TASK_PRIORITIES.includes(body.priority) ? body.priority : null;
    if (!status || !priority) {
      return reply.status(400).send({ error: "bad_request", message: `status must be one of: ${TASK_STATUSES.join(", ")}; priority one of: ${TASK_PRIORITIES.join(", ")}` });
    }
    const tenantId = req.ctx.tenantId;
    const task = await withTenant(pool, tenantId, async (db) => {
      const projectId = typeof body.projectId === "string" && body.projectId ? body.projectId : null;
      if (projectId) {
        const project = await getEntity(db, tenantId, projectId);
        if (!project || project.entityType !== "project") {
          throw Object.assign(new Error("linked project not found"), { statusCode: 400 });
        }
      }
      const accountId = typeof body.accountId === "string" && body.accountId ? body.accountId : null;
      if (accountId) {
        const account = await getEntity(db, tenantId, accountId);
        if (!account || account.entityType !== "account") {
          throw Object.assign(new Error("linked account not found"), { statusCode: 400 });
        }
      }
      const entity = await createEntity(db, { tenantId, entityType: "task", name: title });
      const base = { tenantId, entityId: entity.id, sourceId: `ui:${entity.id}`, confidence: 1, model: "ui/create", promptVersion: "v1" };
      await setField(db, { ...base, field: "title", value: title });
      await setField(db, { ...base, field: "status", value: status });
      await setField(db, { ...base, field: "priority", value: priority });
      if (projectId) await setField(db, { ...base, field: "projectId", value: projectId });
      if (accountId) await setField(db, { ...base, field: "accountId", value: accountId });
      const assigneeId = typeof body.assigneeId === "string" && body.assigneeId ? body.assigneeId : (req.ctx.userId ?? "");
      if (assigneeId) await setField(db, { ...base, field: "assigneeId", value: assigneeId });
      if (typeof body.dueAt === "string" && body.dueAt) await setField(db, { ...base, field: "dueAt", value: body.dueAt });
      if (typeof body.description === "string" && body.description.trim()) await setField(db, { ...base, field: "description", value: body.description.trim() });
      return taskOut(db, tenantId, entity);
    });
    return reply.status(201).send({ task });
  });

  app.get("/api/v1/tasks/:id", async (req, reply) => {
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid task id" });
    }
    const tenantId = req.ctx.tenantId;
    const task = await withTenant(pool, tenantId, async (db) => {
      const entity = await getEntity(db, tenantId, id);
      if (!entity || entity.entityType !== "task") return null;
      return taskOut(db, tenantId, entity);
    });
    if (!task) {
      return reply.status(404).send({ error: "not_found", message: "task not found" });
    }
    return { task };
  });

  app.patch("/api/v1/tasks/:id", async (req, reply) => {
    requireWriter(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid task id" });
    }
    const body = (req.body ?? {}) as { status?: unknown; priority?: unknown; dueAt?: unknown; assigneeId?: unknown; title?: unknown; description?: unknown };
    const updates: [string, string][] = [];
    if (body.status !== undefined) {
      if (typeof body.status !== "string" || !TASK_STATUSES.includes(body.status)) {
        return reply.status(400).send({ error: "bad_request", message: `status must be one of: ${TASK_STATUSES.join(", ")}` });
      }
      updates.push(["status", body.status]);
    }
    if (body.priority !== undefined) {
      if (typeof body.priority !== "string" || !TASK_PRIORITIES.includes(body.priority)) {
        return reply.status(400).send({ error: "bad_request", message: `priority must be one of: ${TASK_PRIORITIES.join(", ")}` });
      }
      updates.push(["priority", body.priority]);
    }
    if (typeof body.dueAt === "string") updates.push(["dueAt", body.dueAt]);
    if (typeof body.assigneeId === "string" && body.assigneeId) updates.push(["assigneeId", body.assigneeId]);
    if (typeof body.title === "string" && body.title.trim()) updates.push(["title", body.title.trim()]);
    if (typeof body.description === "string") updates.push(["description", body.description]);
    if (!updates.length) {
      return reply.status(400).send({ error: "bad_request", message: "nothing to update" });
    }
    const tenantId = req.ctx.tenantId;
    const updated = await withTenant(pool, tenantId, async (db) => {
      const entity = await getEntity(db, tenantId, id);
      if (!entity || entity.entityType !== "task") return null;
      for (const [key, value] of updates) {
        await setField(db, { tenantId, entityId: id, field: key, value, sourceId: `ui:${id}`, confidence: 1, model: "ui/update", promptVersion: "v1" });
      }
      return taskOut(db, tenantId, entity);
    });
    if (!updated) {
      return reply.status(404).send({ error: "not_found", message: "task not found" });
    }
    return { task: updated };
  });

  /* ================= Calendar ================= */

  app.get("/api/v1/calendar", async (req, reply) => {
    const q = req.query as { month?: string };
    const monthMatch = /^(\d{4})-(\d{2})$/.exec(q.month ?? "");
    if (!monthMatch) {
      return reply.status(400).send({ error: "bad_request", message: "month=YYYY-MM is required" });
    }
    const month = q.month as string;
    const tenantId = req.ctx.tenantId;
    const events = await withTenant(pool, tenantId, async (db) => {
      const out: Array<{ date: string; kind: string; title: string; entityType: string; entityId: string }> = [];
      const inMonth = (iso: string) => iso.slice(0, 7) === month;
      const datePart = (v: unknown): string | null => {
        if (typeof v !== "string") return null;
        const d = new Date(v);
        return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
      };

      const activities = await listEntities(db, tenantId, "activity", { order: "desc", limit: 500 });
      const actFields = await currentFieldsForType(db, tenantId, "activity", ["subject", "receivedAt", "startAt", "accountId"]);
      for (const a of activities) {
        const f = actFields.get(a.id) ?? new Map<string, unknown>();
        const when = datePart(f.get("startAt")) ?? datePart(f.get("receivedAt")) ?? a.createdAt.slice(0, 10);
        if (!when || !inMonth(when)) continue;
        out.push({
          date: when,
          kind: "activity",
          title: String(f.get("subject") ?? a.name ?? "Activity"),
          entityType: "activity",
          entityId: a.id,
        });
      }

      const cases = await listEntities(db, tenantId, "case", { order: "desc", limit: 500 });
      const caseFields = await currentFieldsForType(db, tenantId, "case", ["subject", "dueAt", "status"]);
      for (const c of cases) {
        const f = caseFields.get(c.id) ?? new Map<string, unknown>();
        const when = datePart(f.get("dueAt"));
        if (!when || !inMonth(when)) continue;
        out.push({
          date: when,
          kind: "case",
          title: String(f.get("subject") ?? c.name ?? "Case"),
          entityType: "case",
          entityId: c.id,
        });
      }

      const tasks = await listEntities(db, tenantId, "task", { order: "desc", limit: 500 });
      const taskFields = await currentFieldsForType(db, tenantId, "task", ["title", "dueAt", "status"]);
      for (const t of tasks) {
        const f = taskFields.get(t.id) ?? new Map<string, unknown>();
        const when = datePart(f.get("dueAt"));
        if (!when || !inMonth(when)) continue;
        out.push({
          date: when,
          kind: "task",
          title: String(f.get("title") ?? t.name ?? "Task"),
          entityType: "task",
          entityId: t.id,
        });
      }

      const workOrders = await listEntities(db, tenantId, "work_order", { order: "desc", limit: 500 });
      const woFields = await currentFieldsForType(db, tenantId, "work_order", ["title", "scheduledAt", "status"]);
      for (const wo of workOrders) {
        const f = woFields.get(wo.id) ?? new Map<string, unknown>();
        const woStatus = String(f.get("status") ?? "scheduled");
        if (woStatus === "completed" || woStatus === "cancelled") continue;
        const when = datePart(f.get("scheduledAt"));
        if (!when || !inMonth(when)) continue;
        out.push({
          date: when,
          kind: "work_order",
          title: String(f.get("title") ?? wo.name ?? "Work order"),
          entityType: "work_order",
          entityId: wo.id,
        });
      }

      const { deals } = await loadEnrichedDeals(db, tenantId);
      for (const d of deals) {
        if (d.stage === "closed" || d.stage === "lost") continue;
        const when = d.closeDate.toISOString().slice(0, 10);
        if (!inMonth(when)) continue;
        out.push({
          date: when,
          kind: "deal",
          title: d.deal.name ?? "Deal",
          entityType: "deal",
          entityId: d.deal.id,
        });
      }

      return out.sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title));
    });
    return { month, events };
  });

  /* ================= Studio (custom field builder) ================= */

  const STUDIO_ENTITY_TYPES = ["person", "account", "deal", "activity", "document", "case", "order", "lead", "contract", "target", "quote", "project", "task"];
  const STUDIO_FIELD_TYPES = ["text", "number", "date", "bool", "enum", "currency", "reference"];

  app.get("/api/v1/studio/fields", async (req, reply) => {
    const q = req.query as { entityType?: string };
    if (q.entityType && !STUDIO_ENTITY_TYPES.includes(q.entityType)) {
      return reply.status(400).send({ error: "bad_request", message: `entityType must be one of: ${STUDIO_ENTITY_TYPES.join(", ")}` });
    }
    const tenantId = req.ctx.tenantId;
    const res = await withTenant(pool, tenantId, async (db) => {
      const params: unknown[] = [tenantId];
      let where = "tenant_id = $1";
      if (q.entityType) {
        params.push(q.entityType);
        where += ` AND entity_type = $${params.length}`;
      }
      return db.query<{
        id: string; entity_type: string; key: string; type: string;
        validation: unknown; required: boolean; version: number;
      }>(
        `SELECT id, entity_type, key, type, validation, required, version
         FROM custom_field_defs WHERE ${where} ORDER BY entity_type, key`,
        params,
      );
    });
    return {
      fields: res.rows.map((r) => ({
        id: r.id,
        entityType: r.entity_type,
        key: r.key,
        type: r.type,
        validation: r.validation,
        required: r.required,
        version: r.version,
      })),
    };
  });

  app.post("/api/v1/studio/fields", async (req, reply) => {
    requireAdmin(req.ctx);
    const body = (req.body ?? {}) as { entityType?: unknown; key?: unknown; type?: unknown; required?: unknown; options?: unknown };
    const entityType = typeof body.entityType === "string" ? body.entityType : "";
    const key = typeof body.key === "string" ? body.key.trim() : "";
    const type = typeof body.type === "string" ? body.type : "";
    if (!STUDIO_ENTITY_TYPES.includes(entityType) || !/^[a-z][a-z0-9_]*$/.test(key) || !STUDIO_FIELD_TYPES.includes(type)) {
      return reply.status(400).send({
        error: "bad_request",
        message: `entityType must be one of: ${STUDIO_ENTITY_TYPES.join(", ")}; key must match ^[a-z][a-z0-9_]*$; type one of: ${STUDIO_FIELD_TYPES.join(", ")}`,
      });
    }
    const options = Array.isArray(body.options) ? body.options.filter((o) => typeof o === "string") : [];
    if (type === "enum" && options.length === 0) {
      return reply.status(400).send({ error: "bad_request", message: "enum fields need at least one option" });
    }
    const tenantId = req.ctx.tenantId;
    const field = await withTenant(pool, tenantId, async (db) => {
      try {
        const res = await db.query<{ id: string }>(
          `INSERT INTO custom_field_defs (tenant_id, entity_type, key, type, validation, required)
           VALUES ($1, $2, $3, $4, $5::jsonb, $6)
           RETURNING id`,
          [tenantId, entityType, key, type, JSON.stringify(options.length ? { options } : {}), body.required === true],
        );
        return { id: res.rows[0]?.id ?? null };
      } catch (err) {
        if ((err as { code?: string }).code === "23505") return { duplicate: true as const };
        throw err;
      }
    });
    if ("duplicate" in field && field.duplicate) {
      return reply.status(409).send({ error: "conflict", message: `field ${entityType}.${key} already exists` });
    }
    return reply.status(201).send({ field: { id: field.id, entityType, key, type, required: body.required === true, options } });
  });

  app.patch("/api/v1/studio/fields/:id", async (req, reply) => {
    requireAdmin(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid field id" });
    }
    const body = (req.body ?? {}) as { required?: unknown; options?: unknown };
    const tenantId = req.ctx.tenantId;
    const updated = await withTenant(pool, tenantId, async (db) => {
      const res = await db.query<{ id: string; entity_type: string; key: string; type: string; validation: unknown; required: boolean }>(
        `UPDATE custom_field_defs SET
           required = COALESCE($3, required),
           validation = CASE WHEN $4::jsonb IS NULL THEN validation ELSE $4::jsonb END,
           version = version + 1
         WHERE tenant_id = $1 AND id = $2
         RETURNING id, entity_type, key, type, validation, required`,
        [
          tenantId,
          id,
          typeof body.required === "boolean" ? body.required : null,
          Array.isArray(body.options) ? JSON.stringify({ options: body.options.filter((o) => typeof o === "string") }) : null,
        ],
      );
      return res.rows[0] ?? null;
    });
    if (!updated) {
      return reply.status(404).send({ error: "not_found", message: "field definition not found" });
    }
    return { field: updated };
  });

  app.delete("/api/v1/studio/fields/:id", async (req, reply) => {
    requireAdmin(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid field id" });
    }
    const tenantId = req.ctx.tenantId;
    const deleted = await withTenant(pool, tenantId, async (db) => {
      const res = await db.query(
        "DELETE FROM custom_field_defs WHERE tenant_id = $1 AND id = $2",
        [tenantId, id],
      );
      return (res.rowCount ?? 0) > 0;
    });
    if (!deleted) {
      return reply.status(404).send({ error: "not_found", message: "field definition not found" });
    }
    return { deleted: true };
  });

  app.patch("/api/v1/records/:entityId/fields", async (req, reply) => {
    requireWriter(req.ctx);
    const { entityId } = req.params as { entityId: string };
    if (!TenantId.safeParse(entityId).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid entity id" });
    }
    const body = (req.body ?? {}) as { fields?: unknown };
    const rawFields =
      body.fields && typeof body.fields === "object" && !Array.isArray(body.fields)
        ? (body.fields as Record<string, unknown>)
        : null;
    if (!rawFields || Object.keys(rawFields).length === 0) {
      return reply.status(400).send({ error: "bad_request", message: "fields object with at least one custom.<key> entry is required" });
    }
    const tenantId = req.ctx.tenantId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const entity = await getEntity(db, tenantId, entityId);
      if (!entity) return { notFound: true as const };
      const defs = await db.query<{ key: string; type: string; validation: unknown; required: boolean }>(
        `SELECT key, type, validation, required FROM custom_field_defs
         WHERE tenant_id = $1 AND entity_type = $2`,
        [tenantId, entity.entityType],
      );
      const defByKey = new Map(defs.rows.map((d) => [d.key, d]));
      const writes: Array<{ key: string; value: unknown }> = [];
      for (const [rawKey, value] of Object.entries(rawFields)) {
        const key = rawKey.startsWith("custom.") ? rawKey.slice("custom.".length) : rawKey;
        const def = defByKey.get(key);
        if (!def) return { unknownField: key };
        const err = validateValueAgainstDef(def, value);
        if (err) return { invalidField: key, message: err };
        writes.push({ key, value });
      }
      for (const w of writes) {
        await setField(db, {
          tenantId,
          entityId,
          field: `custom.${w.key}`,
          value: w.value,
          sourceId: `ui:${entityId}`,
          confidence: 1,
          model: "studio/update",
          promptVersion: "v1",
        });
      }
      const fields = await listCurrentFields(db, tenantId, entityId);
      return { fields: fields.filter((f) => f.field.startsWith("custom.")).map((f) => ({ field: f.field, value: f.value })) };
    });
    if ("notFound" in outcome && outcome.notFound) {
      return reply.status(404).send({ error: "not_found", message: "record not found" });
    }
    if ("unknownField" in outcome && outcome.unknownField) {
      return reply.status(400).send({ error: "bad_request", message: `unknown custom field for this record type: ${outcome.unknownField}` });
    }
    if ("invalidField" in outcome && outcome.invalidField) {
      return reply.status(400).send({ error: "bad_request", message: outcome.message });
    }
    return { fields: "fields" in outcome ? outcome.fields : [] };
  });

  /* ================= Security groups ================= */

  app.post("/api/v1/security-groups", async (req, reply) => {
    requireAdmin(req.ctx);
    const body = (req.body ?? {}) as { name?: unknown };
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name) {
      return reply.status(400).send({ error: "bad_request", message: "name is required" });
    }
    const tenantId = req.ctx.tenantId;
    const group = await withTenant(pool, tenantId, (db) => createSecurityGroup(db, { tenantId, name }));
    if (!group) {
      return reply.status(409).send({ error: "conflict", message: `security group already exists: ${name}` });
    }
    return reply.status(201).send({ group });
  });

  app.get("/api/v1/security-groups", async (req) => {
    const tenantId = req.ctx.tenantId;
    const groups = await withTenant(pool, tenantId, (db) => listSecurityGroups(db, tenantId));
    return { groups };
  });

  app.delete("/api/v1/security-groups/:id", async (req, reply) => {
    requireAdmin(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid group id" });
    }
    const tenantId = req.ctx.tenantId;
    const deleted = await withTenant(pool, tenantId, (db) => deleteSecurityGroup(db, tenantId, id));
    if (!deleted) {
      return reply.status(404).send({ error: "not_found", message: "security group not found" });
    }
    return { deleted: true };
  });

  app.post("/api/v1/security-groups/:id/members", async (req, reply) => {
    requireAdmin(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid group id" });
    }
    const body = (req.body ?? {}) as { userId?: unknown };
    if (typeof body.userId !== "string" || !TenantId.safeParse(body.userId).success) {
      return reply.status(400).send({ error: "bad_request", message: "valid userId is required" });
    }
    const tenantId = req.ctx.tenantId;
    const userId = body.userId;
    const added = await withTenant(pool, tenantId, async (db) => {
      const group = await getSecurityGroup(db, tenantId, id);
      if (!group) return false;
      const user = await db.query<{ id: string }>(
        "SELECT id FROM users WHERE tenant_id = $1 AND id = $2",
        [tenantId, userId],
      );
      if (!user.rows[0]) throw Object.assign(new Error("user not found in tenant"), { statusCode: 400 });
      await addGroupMember(db, { tenantId, groupId: id, userId });
      return true;
    });
    if (!added) {
      return reply.status(404).send({ error: "not_found", message: "security group not found" });
    }
    return { added: true };
  });

  app.delete("/api/v1/security-groups/:id/members/:userId", async (req, reply) => {
    requireAdmin(req.ctx);
    const { id, userId } = req.params as { id: string; userId: string };
    if (!TenantId.safeParse(id).success || !TenantId.safeParse(userId).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid group or user id" });
    }
    const tenantId = req.ctx.tenantId;
    const removed = await withTenant(pool, tenantId, (db) =>
      removeGroupMember(db, { tenantId, groupId: id, userId }),
    );
    return { removed };
  });

  app.post("/api/v1/records/:entityId/security-group", async (req, reply) => {
    requireWriter(req.ctx);
    const { entityId } = req.params as { entityId: string };
    if (!TenantId.safeParse(entityId).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid entity id" });
    }
    const body = (req.body ?? {}) as { groupId?: unknown };
    const groupIdRaw = body.groupId;
    if (groupIdRaw !== null && (typeof groupIdRaw !== "string" || !TenantId.safeParse(groupIdRaw).success)) {
      return reply.status(400).send({ error: "bad_request", message: "groupId must be a uuid or null" });
    }
    const tenantId = req.ctx.tenantId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const entity = await getEntity(db, tenantId, entityId);
      if (!entity) return { notFound: true as const };
      if (groupIdRaw) {
        const group = await getSecurityGroup(db, tenantId, groupIdRaw);
        if (!group) return { badGroup: true as const };
      }
      await setField(db, {
        tenantId,
        entityId,
        field: "securityGroupId",
        value: groupIdRaw,
        sourceId: `ui:${entityId}`,
        confidence: 1,
        model: "security-group/assign",
        promptVersion: "v1",
      });
      return { entityId, securityGroupId: groupIdRaw };
    });
    if ("notFound" in outcome && outcome.notFound) {
      return reply.status(404).send({ error: "not_found", message: "record not found" });
    }
    if ("badGroup" in outcome && outcome.badGroup) {
      return reply.status(400).send({ error: "bad_request", message: "security group not found" });
    }
    return outcome;
  });

  /* ================= Field service: work orders ================= */

  const WORK_ORDER_STATUSES = ["scheduled", "dispatched", "in_progress", "completed", "cancelled"];
  const WO_TRANSITIONS: Record<string, string[]> = {
    scheduled: ["dispatched", "cancelled"],
    dispatched: ["in_progress", "cancelled"],
    in_progress: ["completed", "cancelled"],
    completed: [],
    cancelled: [],
  };

  const workOrderOut = async (db: Queryable, tenantId: string, entity: EntityRecord) => {
    const fields = new Map(
      (await listCurrentFields(db, tenantId, entity.id)).map((f) => [f.field, f.value]),
    );
    return {
      id: entity.id,
      title: String(fields.get("title") ?? entity.name ?? "Work order"),
      status: String(fields.get("status") ?? "scheduled"),
      priority: String(fields.get("priority") ?? "medium"),
      accountId: typeof fields.get("accountId") === "string" ? (fields.get("accountId") as string) : null,
      dealId: typeof fields.get("dealId") === "string" ? (fields.get("dealId") as string) : null,
      technicianId: typeof fields.get("technicianId") === "string" ? (fields.get("technicianId") as string) : null,
      scheduledAt: typeof fields.get("scheduledAt") === "string" ? (fields.get("scheduledAt") as string) : null,
      scheduledEnd: typeof fields.get("scheduledEnd") === "string" ? (fields.get("scheduledEnd") as string) : null,
      durationHours: typeof fields.get("durationHours") === "number" ? (fields.get("durationHours") as number) : null,
      address: typeof fields.get("address") === "string" ? (fields.get("address") as string) : null,
      addressLat: typeof fields.get("addressLat") === "number" ? (fields.get("addressLat") as number) : null,
      addressLng: typeof fields.get("addressLng") === "number" ? (fields.get("addressLng") as number) : null,
      description: typeof fields.get("description") === "string" ? (fields.get("description") as string) : null,
      createdAt: entity.createdAt,
    };
  };

  async function findWorkOrderConflict(
    db: Queryable,
    tenantId: string,
    technicianId: string,
    startIso: string,
    endIso: string,
    excludeId?: string,
  ): Promise<string | null> {
    const startMs = new Date(startIso).getTime();
    const endMs = new Date(endIso).getTime();
    const all = await listEntities(db, tenantId, "work_order", { limit: 500 });
    const fieldsByWo = await currentFieldsForType(db, tenantId, "work_order", ["technicianId", "scheduledAt", "scheduledEnd", "status"]);
    for (const wo of all) {
      if (wo.id === excludeId) continue;
      const f = fieldsByWo.get(wo.id) ?? new Map<string, unknown>();
      if (f.get("technicianId") !== technicianId) continue;
      const status = String(f.get("status") ?? "scheduled");
      if (status === "completed" || status === "cancelled") continue;
      const otherStart = typeof f.get("scheduledAt") === "string" ? new Date(f.get("scheduledAt") as string).getTime() : NaN;
      const otherEnd = typeof f.get("scheduledEnd") === "string" ? new Date(f.get("scheduledEnd") as string).getTime() : NaN;
      if (Number.isNaN(otherStart) || Number.isNaN(otherEnd)) continue;
      if (startMs < otherEnd && otherStart < endMs) return wo.id;
    }
    return null;
  }

  const woTimeWindow = (scheduledAt: string, durationHours: number) => {
    const start = new Date(scheduledAt);
    const end = new Date(start.getTime() + durationHours * 3_600_000);
    return { startIso: start.toISOString(), endIso: end.toISOString() };
  };

  app.get("/api/v1/work-orders/dispatch", async (req, reply) => {
    const q = req.query as { date?: string };
    const date = (q.date ?? isoDate(new Date())).trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return reply.status(400).send({ error: "bad_request", message: "date=YYYY-MM-DD is required" });
    }
    const tenantId = req.ctx.tenantId;
    const data = await withTenant(pool, tenantId, async (db) => {
      const all = await listEntities(db, tenantId, "work_order", { order: "asc", limit: 500 });
      const fieldsByWo = await currentFieldsForType(db, tenantId, "work_order", ["scheduledAt", "technicianId", "status", "addressLat", "addressLng"]);
      const usersRes = await db.query<{ id: string; email: string }>(
        "SELECT id, email FROM users WHERE tenant_id = $1",
        [tenantId],
      );
      const emails = new Map(usersRes.rows.map((r) => [r.id, r.email]));
      const byTech = new Map<string, Awaited<ReturnType<typeof workOrderOut>>[]>();
      const unassigned: Awaited<ReturnType<typeof workOrderOut>>[] = [];
      for (const wo of all) {
        const f = fieldsByWo.get(wo.id) ?? new Map<string, unknown>();
        const when = typeof f.get("scheduledAt") === "string" ? (f.get("scheduledAt") as string).slice(0, 10) : null;
        if (when !== date) continue;
        const out = await workOrderOut(db, tenantId, wo);
        const tech = typeof f.get("technicianId") === "string" ? (f.get("technicianId") as string) : null;
        if (tech) {
          const list = byTech.get(tech) ?? [];
          list.push(out);
          byTech.set(tech, list);
        } else {
          unassigned.push(out);
        }
      }
      return {
        date,
        technicians: [...byTech.entries()].map(([technicianId, orders]) => {
          const route = optimizeRoute(
            orders.map((o) => ({
              id: o.id,
              lat: typeof (o as unknown as Record<string, unknown>).addressLat === "number" ? ((o as unknown as Record<string, unknown>).addressLat as number) : null,
              lng: typeof (o as unknown as Record<string, unknown>).addressLng === "number" ? ((o as unknown as Record<string, unknown>).addressLng as number) : null,
              scheduledAt: o.scheduledAt,
            })),
          );
          const byId = new Map(orders.map((o) => [o.id, o]));
          return {
            technicianId,
            email: emails.get(technicianId) ?? technicianId,
            route,
            orders: route.map((id) => byId.get(id)).filter(Boolean) as typeof orders,
          };
        }),
        unassigned,
      };
    });
    return data;
  });

  app.post("/api/v1/work-orders", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as {
      title?: unknown; accountId?: unknown; dealId?: unknown; technicianId?: unknown;
      scheduledAt?: unknown; durationHours?: unknown; priority?: unknown; address?: unknown; description?: unknown;
    };
    const title = typeof body.title === "string" ? body.title.trim() : "";
    if (!title) {
      return reply.status(400).send({ error: "bad_request", message: "title is required" });
    }
    const priority = body.priority === undefined ? "medium" : typeof body.priority === "string" && TASK_PRIORITIES.includes(body.priority) ? body.priority : null;
    if (!priority) {
      return reply.status(400).send({ error: "bad_request", message: `priority must be one of: ${TASK_PRIORITIES.join(", ")}` });
    }
    const durationHours =
      body.durationHours === undefined ? 1 : typeof body.durationHours === "number" && Number.isFinite(body.durationHours) && body.durationHours > 0 && body.durationHours <= 24 ? body.durationHours : null;
    if (durationHours === null) {
      return reply.status(400).send({ error: "bad_request", message: "durationHours must be a number 0..24" });
    }
    const tenantId = req.ctx.tenantId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const accountId = typeof body.accountId === "string" && body.accountId ? body.accountId : null;
      if (accountId) {
        const account = await getEntity(db, tenantId, accountId);
        if (!account || account.entityType !== "account") throw Object.assign(new Error("linked account not found"), { statusCode: 400 });
      }
      const dealId = typeof body.dealId === "string" && body.dealId ? body.dealId : null;
      if (dealId) {
        const deal = await getEntity(db, tenantId, dealId);
        if (!deal || deal.entityType !== "deal") throw Object.assign(new Error("linked deal not found"), { statusCode: 400 });
      }
      const technicianId = typeof body.technicianId === "string" && body.technicianId ? body.technicianId : null;
      if (technicianId) {
        const tech = await db.query<{ id: string }>(
          "SELECT id FROM users WHERE tenant_id = $1 AND id = $2",
          [tenantId, technicianId],
        );
        if (!tech.rows[0]) throw Object.assign(new Error("technician not found in tenant"), { statusCode: 400 });
      }
      const scheduledAt = typeof body.scheduledAt === "string" && body.scheduledAt ? body.scheduledAt : null;
      let scheduledEnd: string | null = null;
      if (scheduledAt) {
        if (Number.isNaN(new Date(scheduledAt).getTime())) {
          throw Object.assign(new Error("scheduledAt must be an ISO timestamp"), { statusCode: 400 });
        }
        const w = woTimeWindow(scheduledAt, durationHours);
        scheduledEnd = w.endIso;
        if (technicianId) {
          const conflict = await findWorkOrderConflict(db, tenantId, technicianId, w.startIso, w.endIso);
          if (conflict) return { conflict };
        }
      }
      const entity = await createEntity(db, { tenantId, entityType: "work_order", name: title });
      const base = { tenantId, entityId: entity.id, sourceId: `ui:${entity.id}`, confidence: 1, model: "ui/create", promptVersion: "v1" };
      await setField(db, { ...base, field: "title", value: title });
      await setField(db, { ...base, field: "status", value: scheduledAt ? "scheduled" : "scheduled" });
      await setField(db, { ...base, field: "priority", value: priority });
      await setField(db, { ...base, field: "durationHours", value: durationHours });
      if (accountId) await setField(db, { ...base, field: "accountId", value: accountId });
      if (dealId) await setField(db, { ...base, field: "dealId", value: dealId });
      if (technicianId) await setField(db, { ...base, field: "technicianId", value: technicianId });
      if (scheduledAt) await setField(db, { ...base, field: "scheduledAt", value: new Date(scheduledAt).toISOString() });
      if (scheduledEnd) await setField(db, { ...base, field: "scheduledEnd", value: scheduledEnd });
      if (typeof body.address === "string" && body.address.trim()) await setField(db, { ...base, field: "address", value: body.address.trim() });
      if (typeof (body as { addressLat?: unknown }).addressLat === "number") await setField(db, { ...base, field: "addressLat", value: (body as { addressLat: number }).addressLat });
      if (typeof (body as { addressLng?: unknown }).addressLng === "number") await setField(db, { ...base, field: "addressLng", value: (body as { addressLng: number }).addressLng });
      if (typeof body.description === "string" && body.description.trim()) await setField(db, { ...base, field: "description", value: body.description.trim() });
      return { workOrder: await workOrderOut(db, tenantId, entity) };
    });
    if ("conflict" in outcome && outcome.conflict) {
      return reply.status(409).send({ error: "conflict", message: "technician already has a work order overlapping this slot", conflictingId: outcome.conflict });
    }
    return reply.status(201).send({ workOrder: "workOrder" in outcome ? outcome.workOrder : null });
  });

  app.get("/api/v1/work-orders", async (req, reply) => {
    const q = req.query as { status?: string; technicianId?: string; from?: string; to?: string; limit?: string };
    if (q.status !== undefined && !WORK_ORDER_STATUSES.includes(q.status)) {
      return reply.status(400).send({ error: "bad_request", message: `status must be one of: ${WORK_ORDER_STATUSES.join(", ")}` });
    }
    const limit = Math.min(200, Math.max(1, Number(q.limit ?? 100) || 100));
    const tenantId = req.ctx.tenantId;
    const orders = await withTenant(pool, tenantId, async (db) => {
      const all = await listEntities(db, tenantId, "work_order", { order: "desc", limit: 500 });
      const fieldsByWo = await currentFieldsForType(db, tenantId, "work_order", ["status", "technicianId", "scheduledAt"]);
      const out = [];
      for (const wo of all) {
        const f = fieldsByWo.get(wo.id) ?? new Map<string, unknown>();
        if (q.status && f.get("status") !== q.status) continue;
        if (q.technicianId && f.get("technicianId") !== q.technicianId) continue;
        const when = typeof f.get("scheduledAt") === "string" ? (f.get("scheduledAt") as string).slice(0, 10) : null;
        if (q.from && (!when || when < q.from)) continue;
        if (q.to && (!when || when > q.to)) continue;
        out.push(await workOrderOut(db, tenantId, wo));
        if (out.length >= limit) break;
      }
      return out;
    });
    return { workOrders: orders };
  });

  app.get("/api/v1/work-orders/:id", async (req, reply) => {
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid work order id" });
    }
    const tenantId = req.ctx.tenantId;
    const order = await withTenant(pool, tenantId, async (db) => {
      const entity = await getEntity(db, tenantId, id);
      if (!entity || entity.entityType !== "work_order") return null;
      return workOrderOut(db, tenantId, entity);
    });
    if (!order) {
      return reply.status(404).send({ error: "not_found", message: "work order not found" });
    }
    return { workOrder: order };
  });

  app.patch("/api/v1/work-orders/:id", async (req, reply) => {
    requireWriter(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid work order id" });
    }
    const body = (req.body ?? {}) as { status?: unknown; priority?: unknown; address?: unknown; description?: unknown; title?: unknown; addressLat?: unknown; addressLng?: unknown };
    const tenantId = req.ctx.tenantId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const entity = await getEntity(db, tenantId, id);
      if (!entity || entity.entityType !== "work_order") return { notFound: true as const };
      const current = new Map(
        (await listCurrentFields(db, tenantId, id)).map((f) => [f.field, f.value]),
      );
      const updates: Array<[string, unknown]> = [];
      if (body.status !== undefined) {
        if (typeof body.status !== "string" || !WORK_ORDER_STATUSES.includes(body.status)) {
          return { badStatus: true as const };
        }
        const from = String(current.get("status") ?? "scheduled");
        if (!WO_TRANSITIONS[from]?.includes(body.status) && from !== body.status) {
          return { invalid: { from, to: body.status, allowed: WO_TRANSITIONS[from] ?? [] } };
        }
        updates.push(["status", body.status]);
      }
      if (body.priority !== undefined) {
        if (typeof body.priority !== "string" || !TASK_PRIORITIES.includes(body.priority)) {
          return { badPriority: true as const };
        }
        updates.push(["priority", body.priority]);
      }
      if (typeof body.address === "string") updates.push(["address", body.address]);
      if (typeof body.description === "string") updates.push(["description", body.description]);
      if (typeof body.title === "string" && body.title.trim()) updates.push(["title", body.title.trim()]);
      if (typeof body.addressLat === "number" && Number.isFinite(body.addressLat)) updates.push(["addressLat", body.addressLat]);
      if (typeof body.addressLng === "number" && Number.isFinite(body.addressLng)) updates.push(["addressLng", body.addressLng]);
      if (!updates.length) return { empty: true as const };
      const statusUpdate = updates.find(([k]) => k === "status");
      if (statusUpdate && statusUpdate[1] === "completed") {
        const needed = await listWorkOrderParts(db, tenantId, id);
        for (const need of needed) {
          const part = await getPart(db, tenantId, need.partId);
          if (!part || part.quantity < need.quantity) {
            return { insufficient: need.sku };
          }
        }
      }
      for (const [key, value] of updates) {
        await setField(db, { tenantId, entityId: id, field: key, value, sourceId: `ui:${id}`, confidence: 1, model: "ui/update", promptVersion: "v1" });
      }
      if (statusUpdate && statusUpdate[1] === "completed") {
        await deductWorkOrderParts(db, tenantId, id);
      }
      return { workOrder: await workOrderOut(db, tenantId, entity) };
    });
    if ("notFound" in outcome && outcome.notFound) {
      return reply.status(404).send({ error: "not_found", message: "work order not found" });
    }
    if ("badStatus" in outcome && outcome.badStatus) {
      return reply.status(400).send({ error: "bad_request", message: `status must be one of: ${WORK_ORDER_STATUSES.join(", ")}` });
    }
    if ("badPriority" in outcome && outcome.badPriority) {
      return reply.status(400).send({ error: "bad_request", message: `priority must be one of: ${TASK_PRIORITIES.join(", ")}` });
    }
    if ("empty" in outcome && outcome.empty) {
      return reply.status(400).send({ error: "bad_request", message: "nothing to update" });
    }
    if ("insufficient" in outcome && outcome.insufficient) {
      return reply.status(409).send({ error: "conflict", message: `insufficient stock for part ${outcome.insufficient}` });
    }
    if ("invalid" in outcome && outcome.invalid) {
      return reply.status(409).send({
        error: "conflict",
        message: `cannot move work order from ${outcome.invalid.from} to ${outcome.invalid.to}`,
        allowed: outcome.invalid.allowed,
      });
    }
    return { workOrder: "workOrder" in outcome ? outcome.workOrder : null };
  });

  app.post("/api/v1/work-orders/:id/schedule", async (req, reply) => {
    requireWriter(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid work order id" });
    }
    const body = (req.body ?? {}) as { scheduledAt?: unknown; durationHours?: unknown; technicianId?: unknown };
    const scheduledAt = typeof body.scheduledAt === "string" ? body.scheduledAt : "";
    if (!scheduledAt || Number.isNaN(new Date(scheduledAt).getTime())) {
      return reply.status(400).send({ error: "bad_request", message: "scheduledAt (ISO timestamp) is required" });
    }
    const durationHours =
      body.durationHours === undefined ? 1 : typeof body.durationHours === "number" && Number.isFinite(body.durationHours) && body.durationHours > 0 && body.durationHours <= 24 ? body.durationHours : null;
    if (durationHours === null) {
      return reply.status(400).send({ error: "bad_request", message: "durationHours must be a number 0..24" });
    }
    const tenantId = req.ctx.tenantId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const entity = await getEntity(db, tenantId, id);
      if (!entity || entity.entityType !== "work_order") return { notFound: true as const };
      const current = new Map(
        (await listCurrentFields(db, tenantId, id)).map((f) => [f.field, f.value]),
      );
      const status = String(current.get("status") ?? "scheduled");
      if (status === "completed" || status === "cancelled") {
        return { conflict: `work order is ${status} and cannot be rescheduled` };
      }
      const technicianId =
        typeof body.technicianId === "string" && body.technicianId
          ? body.technicianId
          : typeof current.get("technicianId") === "string"
            ? (current.get("technicianId") as string)
            : null;
      if (body.technicianId !== undefined && typeof body.technicianId === "string" && body.technicianId) {
        const tech = await db.query<{ id: string }>(
          "SELECT id FROM users WHERE tenant_id = $1 AND id = $2",
          [tenantId, body.technicianId],
        );
        if (!tech.rows[0]) return { badTech: true as const };
      }
      const { startIso, endIso } = woTimeWindow(scheduledAt, durationHours);
      if (technicianId) {
        const conflict = await findWorkOrderConflict(db, tenantId, technicianId, startIso, endIso, id);
        if (conflict) return { overlap: conflict };
      }
      const base = { tenantId, entityId: id, sourceId: `ui:${id}`, confidence: 1, model: "ui/schedule", promptVersion: "v1" };
      await setField(db, { ...base, field: "scheduledAt", value: startIso });
      await setField(db, { ...base, field: "scheduledEnd", value: endIso });
      await setField(db, { ...base, field: "durationHours", value: durationHours });
      if (technicianId) await setField(db, { ...base, field: "technicianId", value: technicianId });
      if (status === "scheduled") {
        await setField(db, { ...base, field: "status", value: "scheduled" });
      }
      return { workOrder: await workOrderOut(db, tenantId, entity) };
    });
    if ("notFound" in outcome && outcome.notFound) {
      return reply.status(404).send({ error: "not_found", message: "work order not found" });
    }
    if ("badTech" in outcome && outcome.badTech) {
      return reply.status(400).send({ error: "bad_request", message: "technician not found in tenant" });
    }
    if ("conflict" in outcome && outcome.conflict) {
      return reply.status(409).send({ error: "conflict", message: outcome.conflict });
    }
    if ("overlap" in outcome && outcome.overlap) {
      return reply.status(409).send({ error: "conflict", message: "technician already has a work order overlapping this slot", conflictingId: outcome.overlap });
    }
    return { workOrder: "workOrder" in outcome ? outcome.workOrder : null };
  });

  /* ================= Capture auto-apply policy (earned autonomy) ================= */

  const CAPTURE_AUTOFIELDS = ["amountUsd", "expectedCloseDate", "stage", "nextStep", "competitorMentioned", "hasChampion", "churnRisk", "daysSinceReply"];

  app.get("/api/v1/admin/capture-policy", async (req) => {
    requireAdmin(req.ctx);
    const tenantId = req.ctx.tenantId;
    const res = await adminPool.query<{
      capture_auto_apply_fields: string[] | null;
      capture_auto_apply_min_confidence: string | number | null;
    }>(
      "SELECT capture_auto_apply_fields, capture_auto_apply_min_confidence FROM tenants WHERE id = $1",
      [tenantId],
    );
    return {
      autoApplyFields: res.rows[0]?.capture_auto_apply_fields ?? [],
      minConfidence:
        res.rows[0]?.capture_auto_apply_min_confidence === null || res.rows[0]?.capture_auto_apply_min_confidence === undefined
          ? 0.9
          : Number(res.rows[0].capture_auto_apply_min_confidence),
      allowedFields: CAPTURE_AUTOFIELDS,
    };
  });

  app.put("/api/v1/admin/capture-policy", async (req, reply) => {
    requireAdmin(req.ctx);
    const body = (req.body ?? {}) as { autoApplyFields?: unknown; minConfidence?: unknown };
    const fields = Array.isArray(body.autoApplyFields) ? body.autoApplyFields.filter((f) => typeof f === "string") : null;
    if (!fields || fields.some((f) => !CAPTURE_AUTOFIELDS.includes(f))) {
      return reply.status(400).send({
        error: "bad_request",
        message: `autoApplyFields must be a subset of: ${CAPTURE_AUTOFIELDS.join(", ")}`,
      });
    }
    const minConfidence =
      body.minConfidence === undefined ? 0.9 : typeof body.minConfidence === "number" && Number.isFinite(body.minConfidence) && body.minConfidence >= 0 && body.minConfidence <= 1 ? body.minConfidence : null;
    if (minConfidence === null) {
      return reply.status(400).send({ error: "bad_request", message: "minConfidence must be a number 0..1" });
    }
    const tenantId = req.ctx.tenantId;
    await adminPool.query(
      "UPDATE tenants SET capture_auto_apply_fields = $1, capture_auto_apply_min_confidence = $2 WHERE id = $3",
      [fields, minConfidence, tenantId],
    );
    return { autoApplyFields: fields, minConfidence, allowedFields: CAPTURE_AUTOFIELDS };
  });

  /* ================= Parts inventory ================= */

  app.post("/api/v1/parts", async (req, reply) => {
    requireAdmin(req.ctx);
    const body = (req.body ?? {}) as { sku?: unknown; name?: unknown; quantity?: unknown; unitPriceUsd?: unknown };
    const sku = typeof body.sku === "string" ? body.sku.trim() : "";
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!sku || !name) {
      return reply.status(400).send({ error: "bad_request", message: "sku and name are required" });
    }
    const quantity =
      body.quantity === undefined ? 0 : typeof body.quantity === "number" && Number.isInteger(body.quantity) && body.quantity >= 0 ? body.quantity : null;
    const unitPriceUsd =
      body.unitPriceUsd === undefined ? 0 : typeof body.unitPriceUsd === "number" && Number.isFinite(body.unitPriceUsd) && body.unitPriceUsd >= 0 ? body.unitPriceUsd : null;
    if (quantity === null || unitPriceUsd === null) {
      return reply.status(400).send({ error: "bad_request", message: "quantity must be an integer >= 0 and unitPriceUsd >= 0" });
    }
    const tenantId = req.ctx.tenantId;
    const part = await withTenant(pool, tenantId, (db) =>
      createPart(db, { tenantId, sku, name, quantity, unitPriceUsd }),
    );
    if (!part) {
      return reply.status(409).send({ error: "conflict", message: `sku already exists: ${sku}` });
    }
    return reply.status(201).send({ part });
  });

  app.get("/api/v1/parts", async (req, reply) => {
    const q = req.query as { lowStock?: string };
    const tenantId = req.ctx.tenantId;
    const all = await withTenant(pool, tenantId, (db) => listParts(db, tenantId));
    const threshold = q.lowStock === undefined ? null : Number(q.lowStock);
    if (threshold !== null && (!Number.isInteger(threshold) || threshold < 0)) {
      return reply.status(400).send({ error: "bad_request", message: "lowStock must be a non-negative integer" });
    }
    return { parts: threshold === null ? all : all.filter((p) => p.quantity <= threshold) };
  });

  app.patch("/api/v1/parts/:id", async (req, reply) => {
    requireAdmin(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid part id" });
    }
    const body = (req.body ?? {}) as { quantity?: unknown; name?: unknown; active?: unknown };
    const tenantId = req.ctx.tenantId;
    const part = await withTenant(pool, tenantId, async (db) => {
      const existing = await getPart(db, tenantId, id);
      if (!existing) return null;
      if (typeof body.quantity === "number") {
        if (!Number.isInteger(body.quantity) || body.quantity < 0) {
          throw Object.assign(new Error("quantity must be an integer >= 0"), { statusCode: 400 });
        }
        return adjustPartQuantity(db, tenantId, id, body.quantity);
      }
      if (typeof body.name === "string" && body.name.trim()) {
        await db.query("UPDATE parts SET name = $3, updated_at = now() WHERE tenant_id = $1 AND id = $2", [tenantId, id, body.name.trim()]);
      }
      if (typeof body.active === "boolean") {
        await db.query("UPDATE parts SET active = $3, updated_at = now() WHERE tenant_id = $1 AND id = $2", [tenantId, id, body.active]);
      }
      return getPart(db, tenantId, id);
    });
    if (!part) {
      return reply.status(404).send({ error: "not_found", message: "part not found" });
    }
    return { part };
  });

  app.post("/api/v1/work-orders/:id/parts", async (req, reply) => {
    requireWriter(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid work order id" });
    }
    const body = (req.body ?? {}) as { partId?: unknown; quantity?: unknown };
    if (typeof body.partId !== "string" || !TenantId.safeParse(body.partId).success) {
      return reply.status(400).send({ error: "bad_request", message: "valid partId is required" });
    }
    const quantity = typeof body.quantity === "number" && Number.isInteger(body.quantity) && body.quantity > 0 ? body.quantity : null;
    if (quantity === null) {
      return reply.status(400).send({ error: "bad_request", message: "quantity must be a positive integer" });
    }
    const tenantId = req.ctx.tenantId;
    const partId = body.partId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const entity = await getEntity(db, tenantId, id);
      if (!entity || entity.entityType !== "work_order") return { notFound: true as const };
      const status = await db.query<{ value: unknown }>(
        `SELECT value FROM entity_fields WHERE tenant_id = $1 AND entity_id = $2 AND field = 'status'
         ORDER BY created_at DESC LIMIT 1`,
        [tenantId, id],
      );
      const woStatus = String(status.rows[0]?.value ?? "scheduled");
      if (woStatus === "completed" || woStatus === "cancelled") return { closed: woStatus };
      const part = await getPart(db, tenantId, partId);
      if (!part) return { badPart: true as const };
      const attached = await attachPartToWorkOrder(db, { tenantId, workOrderId: id, partId, quantity });
      return { part: attached };
    });
    if ("notFound" in outcome && outcome.notFound) {
      return reply.status(404).send({ error: "not_found", message: "work order not found" });
    }
    if ("badPart" in outcome && outcome.badPart) {
      return reply.status(400).send({ error: "bad_request", message: "part not found in tenant" });
    }
    if ("closed" in outcome && outcome.closed) {
      return reply.status(409).send({ error: "conflict", message: `work order is ${outcome.closed} and cannot take parts` });
    }
    return reply.status(201).send({ part: "part" in outcome ? outcome.part : null });
  });

  app.get("/api/v1/work-orders/:id/parts", async (req, reply) => {
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid work order id" });
    }
    const tenantId = req.ctx.tenantId;
    const parts = await withTenant(pool, tenantId, async (db) => {
      const entity = await getEntity(db, tenantId, id);
      if (!entity || entity.entityType !== "work_order") return null;
      return listWorkOrderParts(db, tenantId, id);
    });
    if (!parts) {
      return reply.status(404).send({ error: "not_found", message: "work order not found" });
    }
    return { parts };
  });

  /* ================= Chatter groups + hashtags ================= */

  app.post("/api/v1/chatter/groups", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as { name?: unknown };
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name) {
      return reply.status(400).send({ error: "bad_request", message: "name is required" });
    }
    const tenantId = req.ctx.tenantId;
    const userId = req.ctx.userId;
    if (!userId || !TenantId.safeParse(userId).success) {
      return reply.status(400).send({ error: "bad_request", message: "user context required" });
    }
    const group = await withTenant(pool, tenantId, (db) =>
      createChatterGroup(db, { tenantId, name, createdBy: userId }),
    );
    return reply.status(201).send({ group });
  });

  app.get("/api/v1/chatter/groups", async (req, reply) => {
    const tenantId = req.ctx.tenantId;
    const userId = req.ctx.userId;
    if (!userId || !TenantId.safeParse(userId).success) {
      return reply.status(400).send({ error: "bad_request", message: "user context required" });
    }
    const groups = await withTenant(pool, tenantId, (db) =>
      listChatterGroupsForUser(db, tenantId, userId),
    );
    return { groups };
  });

  app.post("/api/v1/chatter/groups/:id/members", async (req, reply) => {
    requireWriter(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid group id" });
    }
    const body = (req.body ?? {}) as { userId?: unknown };
    if (typeof body.userId !== "string" || !TenantId.safeParse(body.userId).success) {
      return reply.status(400).send({ error: "bad_request", message: "valid userId is required" });
    }
    const tenantId = req.ctx.tenantId;
    const userId = body.userId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const group = await getChatterGroup(db, tenantId, id);
      if (!group) return { notFound: true as const };
      const isCreator = group.createdBy === req.ctx.userId;
      const isAdmin = req.ctx.roles.includes("admin");
      if (!isCreator && !isAdmin) return { forbidden: true as const };
      const user = await db.query<{ id: string }>(
        "SELECT id FROM users WHERE tenant_id = $1 AND id = $2",
        [tenantId, userId],
      );
      if (!user.rows[0]) return { badUser: true as const };
      await addChatterGroupMember(db, { tenantId, groupId: id, userId });
      return { added: true as const };
    });
    if ("notFound" in outcome && outcome.notFound) {
      return reply.status(404).send({ error: "not_found", message: "group not found" });
    }
    if ("forbidden" in outcome && outcome.forbidden) {
      return reply.status(403).send({ error: "forbidden", message: "only the group creator or an admin can add members" });
    }
    if ("badUser" in outcome && outcome.badUser) {
      return reply.status(400).send({ error: "bad_request", message: "user not found in tenant" });
    }
    return { added: true };
  });

  app.get("/api/v1/chatter/hashtags/:tag", async (req, reply) => {
    const { tag } = req.params as { tag: string };
    const clean = tag.replace(/^#/, "").toLowerCase();
    if (!/^[a-z0-9_]+$/.test(clean)) {
      return reply.status(400).send({ error: "bad_request", message: "invalid hashtag" });
    }
    const tenantId = req.ctx.tenantId;
    const posts = await withTenant(pool, tenantId, (db) => listPostsByTag(db, tenantId, clean, 50));
    return { tag: clean, posts };
  });

  /* ================= Portal quote counter-offers ================= */

  app.post("/api/v1/portal/quotes/:id/counter", async (req, reply) => {
    const identity = await resolvePortalIdentity(req);
    const tenantId = identity?.tenantId ?? (await resolvePortalTenant(req));
    if (!tenantId) {
      return reply.status(404).send({ error: "not_found", message: "unknown workspace" });
    }
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid quote id" });
    }
    const body = (req.body ?? {}) as { email?: unknown; message?: unknown; proposedTotalUsd?: unknown };
    const email = identity?.email ?? portalEmail(body.email);
    const message = typeof body.message === "string" ? body.message.trim() : "";
    if (!email.includes("@") || !message) {
      return reply.status(400).send({ error: "bad_request", message: "email and message are required" });
    }
    const proposedTotalUsd =
      body.proposedTotalUsd === undefined || body.proposedTotalUsd === null
        ? null
        : typeof body.proposedTotalUsd === "number" && Number.isFinite(body.proposedTotalUsd) && body.proposedTotalUsd >= 0
          ? body.proposedTotalUsd
          : undefined;
    if (proposedTotalUsd === undefined) {
      return reply.status(400).send({ error: "bad_request", message: "proposedTotalUsd must be a non-negative number when provided" });
    }
    const counter = await withTenant(pool, tenantId, async (db) => {
      const entity = await getEntity(db, tenantId, id);
      if (!entity || entity.entityType !== "quote") return null;
      const fields = new Map(
        (await listCurrentFields(db, tenantId, id)).map((f) => [f.field, f.value]),
      );
      if (!(await portalQuoteVisibleTo(db, tenantId, fields, email))) return null;
      return createQuoteCounter(db, {
        tenantId,
        quoteId: id,
        email,
        message,
        proposedTotalUsd,
      });
    });
    if (!counter) {
      return reply.status(404).send({ error: "not_found", message: "quote not found" });
    }
    try {
      await sendExternalEmail(
        email,
        "Counter-offer received",
        `Thanks — we received your counter-offer${proposedTotalUsd !== null ? ` proposing $${proposedTotalUsd}` : ""} and our team will review it shortly.\n\n— Action CRM`,
      );
    } catch (err) {
      req.log.error(err);
    }
    return reply.status(201).send({ counter });
  });

  app.get("/api/v1/admin/portal-quote-counters", async (req, reply) => {
    requireAdmin(req.ctx);
    const q = req.query as { status?: string; quoteId?: string };
    const status =
      q.status === "pending" || q.status === "accepted" || q.status === "rejected" ? q.status : undefined;
    if (q.status !== undefined && !status) {
      return reply.status(400).send({ error: "bad_request", message: "status must be pending, accepted, or rejected" });
    }
    if (q.quoteId && !TenantId.safeParse(q.quoteId).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid quoteId" });
    }
    const tenantId = req.ctx.tenantId;
    const counters = await withTenant(pool, tenantId, (db) =>
      listQuoteCounters(db, tenantId, status, q.quoteId || null),
    );
    return { counters };
  });

  app.patch("/api/v1/admin/portal-quote-counters/:id", async (req, reply) => {
    requireAdmin(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid counter id" });
    }
    const body = (req.body ?? {}) as { decision?: unknown };
    if (body.decision !== "accept" && body.decision !== "reject") {
      return reply.status(400).send({ error: "bad_request", message: "decision must be accept or reject" });
    }
    const tenantId = req.ctx.tenantId;
    const decision = body.decision as "accept" | "reject";
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const all = await listQuoteCounters(db, tenantId, "pending", null);
      const existing = all.find((c) => c.id === id);
      if (!existing) {
        const anyStatus = await listQuoteCounters(db, tenantId, undefined, null);
        return anyStatus.some((c) => c.id === id) ? { conflict: true as const } : { notFound: true as const };
      }
      if (decision === "accept" && existing.proposedTotalUsd !== null) {
        await setField(db, {
          tenantId,
          entityId: existing.quoteId,
          field: "totalUsd",
          value: existing.proposedTotalUsd,
          sourceId: `portal-counter:${id}`,
          confidence: 1,
          model: "portal/counter-accepted",
          promptVersion: "v1",
        });
      }
      const decided = await decideQuoteCounter(db, tenantId, id, {
        status: decision === "accept" ? "accepted" : "rejected",
        decidedBy: req.ctx.userId,
      });
      await recordAudit(db, {
        tenantId,
        actorId: req.ctx.userId,
        action: decision === "accept" ? "quote.counter_accepted" : "quote.counter_rejected",
        entityType: "quote",
        entityId: existing.quoteId,
        details: { counterId: id, proposedTotalUsd: existing.proposedTotalUsd },
        ip: req.ip ?? null,
      });
      return { counter: decided };
    });
    if ("notFound" in outcome && outcome.notFound) {
      return reply.status(404).send({ error: "not_found", message: "counter-offer not found" });
    }
    if ("conflict" in outcome && outcome.conflict) {
      return reply.status(409).send({ error: "conflict", message: "counter-offer already decided" });
    }
    return { counter: "counter" in outcome ? outcome.counter : null };
  });

  /* ================= Omnichannel queue cases + Einstein narrative ================= */

  app.get("/api/v1/omnichannel/queues/:id/cases", async (req, reply) => {
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid queue id" });
    }
    const tenantId = req.ctx.tenantId;
    const data = await withTenant(pool, tenantId, async (db) => {
      const queue = await getCaseQueue(db, tenantId, id);
      if (!queue) return null;
      const all = await listEntities(db, tenantId, "case", { order: "desc", limit: 500 });
      const fieldsByCase = await currentFieldsForType(db, tenantId, "case", ["subject", "status", "priority", "queueId", "ownerId"]);
      const cases = [];
      for (const c of all) {
        const f = fieldsByCase.get(c.id) ?? new Map<string, unknown>();
        if (f.get("queueId") !== id) continue;
        cases.push({
          id: c.id,
          subject: String(f.get("subject") ?? c.name ?? "Case"),
          status: String(f.get("status") ?? "new"),
          priority: String(f.get("priority") ?? "medium"),
          ownerId: typeof f.get("ownerId") === "string" ? (f.get("ownerId") as string) : null,
          createdAt: c.createdAt,
        });
      }
      return { queue, cases };
    });
    if (!data) {
      return reply.status(404).send({ error: "not_found", message: "queue not found" });
    }
    return data;
  });

  app.post("/api/v1/einstein/narrative", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as { entityType?: unknown; entityId?: unknown };
    const entityType = body.entityType;
    const entityId = typeof body.entityId === "string" ? body.entityId : "";
    if ((entityType !== "deal" && entityType !== "lead") || !TenantId.safeParse(entityId).success) {
      return reply.status(400).send({ error: "bad_request", message: "entityType (deal|lead) and entityId (uuid) are required" });
    }
    const tenantId = req.ctx.tenantId;
    const loaded = await withTenant(pool, tenantId, async (db) => {
      const entity = await getEntity(db, tenantId, entityId);
      if (!entity || entity.entityType !== entityType) return null;
      const fields = new Map(
        (await listCurrentFields(db, tenantId, entityId)).map((f) => [f.field, f.value]),
      );
      const scores = await latestAiScoresForEntity(db, tenantId, entityType, entityId);
      return { entity, fields, scores };
    });
    if (!loaded) {
      return reply.status(404).send({ error: "not_found", message: "entity not found" });
    }
    const scoreLines = loaded.scores.map((s) => {
      const factors = (s.factors ?? {}) as { factors?: Array<{ label: string; detail: string; points?: number }> };
      const top = (factors.factors ?? []).slice(0, 3).map((f) => `${f.label}: ${f.detail}`).join("; ");
      return `${s.scoreType} ${Math.round(s.score)}/100${top ? ` (${top})` : ""}`;
    });
    const templateNarrative =
      `${loaded.entity.name ?? entityType} — ${scoreLines.length ? scoreLines.join(" · ") : "no AI scores computed yet"}. ` +
      `Run win-probability / lead-score first if this looks thin.`;
    const model = process.env.EINSTEIN_MODEL ?? "mock-chat";
    if (model.startsWith("mock")) {
      return { narrative: templateNarrative, source: "template" };
    }
    try {
      const res = await gateway.chat({
        tenantId,
        fn: "einstein-narrative",
        model,
        promptVersion: "v1",
        messages: [
          {
            role: "user",
            content: [
              "Write a 2-3 sentence, evidence-based summary for a sales rep. Use only these facts:",
              `Entity: ${entityType} ${loaded.entity.name ?? entityId}`,
              `Scores: ${scoreLines.join("; ") || "none"}`,
              `Fields: ${JSON.stringify(Object.fromEntries([...loaded.fields.entries()].slice(0, 12)))}`,
            ].join("\n"),
          },
        ],
      });
      const text = res.text.trim();
      return { narrative: text || templateNarrative, source: text ? "model" : "template" };
    } catch {
      return { narrative: templateNarrative, source: "template" };
    }
  });

  /* ================= Document version history ================= */

  app.get("/api/v1/documents/:id/history", async (req, reply) => {
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid document id" });
    }
    const tenantId = req.ctx.tenantId;
    const data = await withTenant(pool, tenantId, async (db) => {
      const entity = await getEntity(db, tenantId, id);
      if (!entity || entity.entityType !== "document") return null;
      const rows = await db.query<{
        field: string;
        value: unknown;
        source_id: string | null;
        confidence: string | number | null;
        model: string | null;
        prompt_version: string | null;
        observed_at: Date;
        supersedes: string | null;
      }>(
        `SELECT field, value, source_id, confidence, model, prompt_version, observed_at, supersedes
         FROM entity_fields
         WHERE tenant_id = $1 AND entity_id = $2
         ORDER BY field ASC, observed_at ASC, created_at ASC`,
        [tenantId, id],
      );
      const byField = new Map<string, Array<Record<string, unknown>>>();
      for (const row of rows.rows) {
        const list = byField.get(row.field) ?? [];
        list.push({
          value: row.value,
          sourceId: row.source_id,
          confidence: row.confidence === null ? null : Number(row.confidence),
          model: row.model,
          promptVersion: row.prompt_version,
          observedAt: row.observed_at.toISOString(),
          supersedesId: row.supersedes,
        });
        byField.set(row.field, list);
      }
      return {
        document: { id: entity.id, name: entity.name },
        history: [...byField.entries()].map(([field, versions]) => ({ field, versions })),
      };
    });
    if (!data) {
      return reply.status(404).send({ error: "not_found", message: "document not found" });
    }
    return data;
  });

  /* ================= Workflow templates + KB analytics + portal ratings + doc folders + parts purchasing ================= */

  const WORKFLOW_TEMPLATES = [
    { id: "renewal-60d", name: "Renewal in 60 days", field: "renewalDate", op: "within_days", value: "60", actionType: "renewal_quote", reason: "Renewal window is open", entityType: "deal", schedule: "daily" },
    { id: "stale-deal-14d", name: "Stale deal (14d no reply)", field: "daysSinceReply", op: "gte", value: "14", actionType: "follow_up", reason: "No reply in 14+ days", entityType: "deal", schedule: "daily" },
    { id: "churn-high", name: "High churn risk", field: "churnRisk", op: "equals", value: "high", actionType: "churn_save", reason: "High churn risk flagged", entityType: "deal", schedule: "none" },
    { id: "case-due-soon", name: "Case due within 3 days", field: "dueAt", op: "within_days", value: "3", actionType: "follow_up", reason: "Case due soon", entityType: "case", schedule: "daily" },
    { id: "no-champion-proposal", name: "Proposal without champion", field: "hasChampion", op: "missing", value: null, actionType: "multi_thread", reason: "No champion identified at proposal stage", entityType: "deal", schedule: "weekly" },
  ] as const;

  app.get("/api/v1/workflows/templates", async () => {
    return { templates: WORKFLOW_TEMPLATES };
  });

  app.post("/api/v1/workflows/from-template", async (req, reply) => {
    requireAdmin(req.ctx);
    const body = (req.body ?? {}) as { templateId?: unknown; escalationDelayHours?: unknown; escalationUserId?: unknown };
    const template = WORKFLOW_TEMPLATES.find((t) => t.id === body.templateId);
    if (!template) {
      return reply.status(400).send({ error: "bad_request", message: `unknown template: ${String(body.templateId ?? "")}` });
    }
    const delay =
      body.escalationDelayHours === undefined || body.escalationDelayHours === null
        ? null
        : typeof body.escalationDelayHours === "number" && Number.isInteger(body.escalationDelayHours) && body.escalationDelayHours > 0
          ? body.escalationDelayHours
          : undefined;
    if (delay === undefined) {
      return reply.status(400).send({ error: "bad_request", message: "escalationDelayHours must be a positive integer when provided" });
    }
    const tenantId = req.ctx.tenantId;
    const rule = await withTenant(pool, tenantId, async (db) => {
      const res = await db.query<{ id: string }>(
        `INSERT INTO workflow_rules
           (tenant_id, name, field, op, value, action_type, reason, entity_type, schedule, escalation_delay_hours, escalation_user_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
         RETURNING id`,
        [
          tenantId,
          template.name,
          template.field,
          template.op,
          template.value,
          template.actionType,
          template.reason,
          template.entityType,
          template.schedule,
          delay,
          typeof body.escalationUserId === "string" && body.escalationUserId ? body.escalationUserId : null,
        ],
      );
      await db.query("DELETE FROM inbox_suggestions WHERE tenant_id = $1", [tenantId]);
      return {
        id: res.rows[0]?.id ?? null,
        templateId: template.id,
        name: template.name,
        field: template.field,
        op: template.op,
        value: template.value,
        actionType: template.actionType,
        reason: template.reason,
        entityType: template.entityType,
        schedule: template.schedule,
      };
    });
    return reply.status(201).send({ rule });
  });

  app.post("/api/v1/portal/knowledge/:id/ratings", async (req, reply) => {
    const identity = await resolvePortalIdentity(req);
    const tenantId = identity?.tenantId ?? (await resolvePortalTenant(req));
    if (!tenantId) {
      return reply.status(404).send({ error: "not_found", message: "unknown workspace" });
    }
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid article id" });
    }
    const body = (req.body ?? {}) as { helpful?: unknown; email?: unknown };
    if (typeof body.helpful !== "boolean") {
      return reply.status(400).send({ error: "bad_request", message: "helpful (boolean) is required" });
    }
    const email = identity?.email ?? portalEmail(body.email);
    if (!email.includes("@")) {
      return reply.status(400).send({ error: "bad_request", message: "email is required (or sign in)" });
    }
    const summary = await withTenant(pool, tenantId, async (db) => {
      const article = await getArticle(db, tenantId, id);
      if (!article || article.status !== "published") return null;
      let portalUserId: string | null = null;
      if (identity) {
        const row = await findPortalSecurityByEmail(db, tenantId, email);
        portalUserId = row?.id ?? null;
      }
      await rateArticlePortal(db, tenantId, id, {
        portalUserId,
        raterKey: portalUserId ? null : email,
        helpful: body.helpful as boolean,
      });
      return articleRatingSummary(db, tenantId, id);
    });
    if (!summary) {
      return reply.status(404).send({ error: "not_found", message: "article not found" });
    }
    return { summary };
  });

  app.get("/api/v1/knowledge/analytics", async (req) => {
    const tenantId = req.ctx.tenantId;
    const data = await withTenant(pool, tenantId, async (db) => {
      const totals = await db.query<{ articles: string; views: string }>(
        "SELECT count(*)::text AS articles, COALESCE(sum(view_count),0)::text AS views FROM knowledge_articles WHERE tenant_id = $1",
        [tenantId],
      );
      const top = await db.query<{ id: string; title: string; view_count: number; status: string }>(
        `SELECT id, title, view_count, status FROM knowledge_articles
         WHERE tenant_id = $1 ORDER BY view_count DESC LIMIT 5`,
        [tenantId],
      );
      const ratings = await db.query<{ helpful: string; not_helpful: string }>(
        `SELECT
           count(*) FILTER (WHERE helpful)::text AS helpful,
           count(*) FILTER (WHERE NOT helpful)::text AS not_helpful
         FROM kb_ratings WHERE tenant_id = $1`,
        [tenantId],
      );
      return {
        totalArticles: Number(totals.rows[0]?.articles ?? 0),
        totalViews: Number(totals.rows[0]?.views ?? 0),
        topArticles: top.rows.map((r) => ({ id: r.id, title: r.title, viewCount: r.view_count, status: r.status })),
        ratings: {
          helpful: Number(ratings.rows[0]?.helpful ?? 0),
          notHelpful: Number(ratings.rows[0]?.not_helpful ?? 0),
        },
      };
    });
    return data;
  });

  app.post("/api/v1/documents/folders", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as { name?: unknown; parentId?: unknown };
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name) {
      return reply.status(400).send({ error: "bad_request", message: "name is required" });
    }
    const tenantId = req.ctx.tenantId;
    const folder = await withTenant(pool, tenantId, async (db) => {
      let parentId: string | null = null;
      if (typeof body.parentId === "string" && body.parentId) {
        if (!TenantId.safeParse(body.parentId).success) {
          throw Object.assign(new Error("valid parentId is required when provided"), { statusCode: 400 });
        }
        const parent = await getDocumentFolder(db, tenantId, body.parentId);
        if (!parent) throw Object.assign(new Error("parent folder not found"), { statusCode: 400 });
        parentId = body.parentId;
      }
      return createDocumentFolder(db, { tenantId, name, parentId });
    });
    if (!folder) {
      return reply.status(409).send({ error: "conflict", message: `folder already exists: ${name}` });
    }
    return reply.status(201).send({ folder });
  });

  app.get("/api/v1/documents/folders", async (req) => {
    const tenantId = req.ctx.tenantId;
    const folders = await withTenant(pool, tenantId, (db) => listDocumentFolders(db, tenantId));
    return { folders };
  });

  app.delete("/api/v1/documents/folders/:id", async (req, reply) => {
    requireWriter(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid folder id" });
    }
    const tenantId = req.ctx.tenantId;
    const deleted = await withTenant(pool, tenantId, (db) => deleteDocumentFolder(db, tenantId, id));
    if (!deleted) {
      return reply.status(404).send({ error: "not_found", message: "folder not found" });
    }
    return { deleted: true };
  });

  app.post("/api/v1/documents/:id/folder", async (req, reply) => {
    requireWriter(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid document id" });
    }
    const body = (req.body ?? {}) as { folderId?: unknown };
    const tenantId = req.ctx.tenantId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const entity = await getEntity(db, tenantId, id);
      if (!entity || entity.entityType !== "document") return { notFound: true as const };
      const folderId = body.folderId;
      if (folderId !== null && (typeof folderId !== "string" || !TenantId.safeParse(folderId).success)) {
        return { badFolder: true as const };
      }
      if (typeof folderId === "string") {
        const folder = await getDocumentFolder(db, tenantId, folderId);
        if (!folder) return { badFolder: true as const };
      }
      await setField(db, {
        tenantId,
        entityId: id,
        field: "folderId",
        value: folderId,
        sourceId: `ui:${id}`,
        confidence: 1,
        model: "ui/update",
        promptVersion: "v1",
      });
      return { documentId: id, folderId };
    });
    if ("notFound" in outcome && outcome.notFound) {
      return reply.status(404).send({ error: "not_found", message: "document not found" });
    }
    if ("badFolder" in outcome && outcome.badFolder) {
      return reply.status(400).send({ error: "bad_request", message: "folder not found" });
    }
    return outcome;
  });

  app.post("/api/v1/parts/:id/purchase", async (req, reply) => {
    requireAdmin(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid part id" });
    }
    const body = (req.body ?? {}) as { quantity?: unknown; supplierEmail?: unknown };
    const quantity = typeof body.quantity === "number" && Number.isInteger(body.quantity) && body.quantity > 0 ? body.quantity : null;
    if (quantity === null) {
      return reply.status(400).send({ error: "bad_request", message: "quantity must be a positive integer" });
    }
    const tenantId = req.ctx.tenantId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const part = await getPart(db, tenantId, id);
      if (!part) return { notFound: true as const };
      const updated = await adjustPartQuantity(db, tenantId, id, part.quantity + quantity);
      await recordAudit(db, {
        tenantId,
        actorId: req.ctx.userId,
        action: "parts.purchased",
        entityType: "part",
        entityId: id,
        details: {
          sku: part.sku,
          quantity,
          supplierEmail: typeof body.supplierEmail === "string" ? body.supplierEmail : null,
          newQuantity: updated?.quantity ?? null,
        },
        ip: req.ip ?? null,
      });
      return { part: updated };
    });
    if ("notFound" in outcome && outcome.notFound) {
      return reply.status(404).send({ error: "not_found", message: "part not found" });
    }
    return { part: "part" in outcome ? outcome.part : null };
  });

  /* ================= CPQ configurator + inventory ================= */

  app.post("/api/v1/cpq/rules", async (req, reply) => {
    requireAdmin(req.ctx);
    const body = (req.body ?? {}) as { name?: unknown; kind?: unknown; triggerSku?: unknown; targetSku?: unknown; discountPct?: unknown; message?: unknown };
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const triggerSku = typeof body.triggerSku === "string" ? body.triggerSku.trim() : "";
    const targetSku = typeof body.targetSku === "string" ? body.targetSku.trim() : "";
    const kind = body.kind;
    if (!name || !triggerSku || !targetSku || (kind !== "bundle_discount" && kind !== "required_product" && kind !== "incompatible")) {
      return reply.status(400).send({ error: "bad_request", message: "name, kind (bundle_discount|required_product|incompatible), triggerSku, and targetSku are required" });
    }
    const discountPct =
      body.discountPct === undefined || body.discountPct === null ? null : typeof body.discountPct === "number" && Number.isFinite(body.discountPct) && body.discountPct >= 0 && body.discountPct <= 100 ? body.discountPct : undefined;
    if (discountPct === undefined) {
      return reply.status(400).send({ error: "bad_request", message: "discountPct must be a number 0..100 when provided" });
    }
    const tenantId = req.ctx.tenantId;
    const rule = await withTenant(pool, tenantId, (db) =>
      createCpqRule(db, {
        tenantId,
        name,
        kind,
        triggerSku,
        targetSku,
        discountPct,
        message: typeof body.message === "string" && body.message.trim() ? body.message.trim() : null,
      }),
    );
    return reply.status(201).send({ rule });
  });

  app.get("/api/v1/cpq/rules", async (req) => {
    const tenantId = req.ctx.tenantId;
    const rules = await withTenant(pool, tenantId, (db) => listCpqRules(db, tenantId, false));
    return { rules };
  });

  app.delete("/api/v1/cpq/rules/:id", async (req, reply) => {
    requireAdmin(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid rule id" });
    }
    const tenantId = req.ctx.tenantId;
    const deleted = await withTenant(pool, tenantId, (db) => deleteCpqRule(db, tenantId, id));
    if (!deleted) {
      return reply.status(404).send({ error: "not_found", message: "rule not found" });
    }
    return { deleted: true };
  });

  app.post("/api/v1/cpq/configure", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as { lines?: unknown };
    const rawLines = Array.isArray(body.lines) ? body.lines : [];
    if (rawLines.length === 0 || rawLines.length > 50) {
      return reply.status(400).send({ error: "bad_request", message: "lines must contain 1 to 50 items" });
    }
    const tenantId = req.ctx.tenantId;
    const result = await withTenant(pool, tenantId, async (db) => {
      const products = await listProducts(db, tenantId);
      const byId = new Map(products.map((p) => [p.id, p]));
      const bySku = new Map(products.map((p) => [p.sku, p]));
      const priceBySku = new Map(products.map((p) => [p.sku, p.unitPriceUsd]));
      const inputLines: Array<{ sku: string; qty: number }> = [];
      for (const raw of rawLines) {
        const line = (raw ?? {}) as { productId?: unknown; sku?: unknown; qty?: unknown };
        const product =
          (typeof line.productId === "string" ? byId.get(line.productId) : undefined) ??
          (typeof line.sku === "string" ? bySku.get(line.sku) : undefined);
        const qty = typeof line.qty === "number" && Number.isInteger(line.qty) && line.qty > 0 ? line.qty : null;
        if (!product || qty === null) {
          throw Object.assign(new Error("each line needs a catalog product and a positive integer quantity"), { statusCode: 400 });
        }
        inputLines.push({ sku: product.sku, qty });
      }
      const rules = await listCpqRules(db, tenantId, true);
      return evaluateConfiguration(inputLines, rules, priceBySku);
    });
    return result;
  });

  /* ================= Recycle bin, history, forecast categories, price books, duplicates, mass ops ================= */
  async function entityFieldsOf(
    db: Queryable,
    tenantId: string,
    type: string,
    entityId: string,
  ): Promise<Map<string, unknown>> {
    return (await currentFieldsForType(db, tenantId, type)).get(entityId) ?? new Map<string, unknown>();
  }

  app.get("/api/v1/recycle-bin", async (req) => {
    const tenantId = req.ctx.tenantId;
    const records = await withTenant(pool, tenantId, (db) => listTrashedEntities(db, tenantId, 100));
    return { records };
  });

  app.post("/api/v1/recycle-bin/:id/restore", async (req, reply) => {
    requireWriter(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) return reply.status(400).send({ error: "bad_request", message: "invalid record id" });
    const tenantId = req.ctx.tenantId;
    const restored = await withTenant(pool, tenantId, (db) => restoreEntity(db, tenantId, id));
    if (!restored) return reply.status(404).send({ error: "not_found", message: "trashed record not found" });
    return { ok: true };
  });

  app.delete("/api/v1/recycle-bin/:id/permanent", async (req, reply) => {
    requireAdmin(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) return reply.status(400).send({ error: "bad_request", message: "invalid record id" });
    const tenantId = req.ctx.tenantId;
    const deleted = await withTenant(pool, tenantId, (db) => permanentDeleteEntity(db, tenantId, id));
    if (!deleted) return reply.status(404).send({ error: "not_found", message: "trashed record not found" });
    return { ok: true };
  });

  app.get("/api/v1/records/:entityId/history", async (req, reply) => {
    const { entityId } = req.params as { entityId: string };
    if (!TenantId.safeParse(entityId).success) return reply.status(400).send({ error: "bad_request", message: "invalid entity id" });
    const q = req.query as { field?: string };
    const tenantId = req.ctx.tenantId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const entity = await getEntity(db, tenantId, entityId);
      if (!entity) return null;
      return listEntityFieldHistory(db, tenantId, entityId, q.field ? { field: q.field } : {});
    });
    if (!outcome) return reply.status(404).send({ error: "not_found", message: "record not found" });
    return { history: outcome };
  });

  app.get("/api/v1/forecast/categories", async (req) => {
    const tenantId = req.ctx.tenantId;
    const categories = await withTenant(pool, tenantId, async (db) => {
      const deals = await listEntities(db, tenantId, "deal", { limit: 1000 });
      const byEntity = await currentFieldsForType(db, tenantId, "deal");
      const items = deals.map((deal) => {
        const fields = byEntity.get(deal.id) ?? new Map<string, unknown>();
        const { ctx } = dealContextFromFields(deal, fields);
        return {
          stage: ctx.stage,
          amountUsd: ctx.amountUsd ?? null,
          daysSinceReply: ctx.daysSinceReply,
          category: parseForecastCategory(fields.get("forecastCategory")),
        };
      });
      return summarizeByCategory(items);
    });
    return { categories };
  });

  app.put("/api/v1/deals/:id/forecast-category", async (req, reply) => {
    requireWriter(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) return reply.status(400).send({ error: "bad_request", message: "invalid deal id" });
    const body = (req.body ?? {}) as { category?: unknown };
    const category = parseForecastCategory(body.category);
    if (!category) return reply.status(400).send({ error: "bad_request", message: "category must be one of: pipeline, best_case, commit, closed, omitted" });
    const tenantId = req.ctx.tenantId;
    const ok = await withTenant(pool, tenantId, async (db) => {
      const deal = await getEntity(db, tenantId, id);
      if (!deal || deal.entityType !== "deal") return false;
      await setField(db, {
        tenantId,
        entityId: id,
        field: "forecastCategory",
        value: category,
        sourceId: `ui:${id}`,
        confidence: 1,
        model: "forecast/categories",
        promptVersion: "v1",
      });
      return true;
    });
    if (!ok) return reply.status(404).send({ error: "not_found", message: "deal not found" });
    return { category };
  });

  app.post("/api/v1/price-books", async (req, reply) => {
    requireAdmin(req.ctx);
    const body = (req.body ?? {}) as { name?: unknown; currency?: unknown };
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name) return reply.status(400).send({ error: "bad_request", message: "name is required" });
    const tenantId = req.ctx.tenantId;
    const priceBook = await withTenant(pool, tenantId, (db) =>
      createPriceBook(db, {
        tenantId,
        name,
        currency: typeof body.currency === "string" && body.currency.trim() ? body.currency.trim() : undefined,
        createdBy: req.ctx.userId,
      }),
    );
    return reply.status(201).send({ priceBook });
  });

  app.get("/api/v1/price-books", async (req) => {
    const tenantId = req.ctx.tenantId;
    const priceBooks = await withTenant(pool, tenantId, (db) => listPriceBooks(db, tenantId));
    return { priceBooks };
  });

  app.get("/api/v1/price-books/:id", async (req, reply) => {
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) return reply.status(400).send({ error: "bad_request", message: "invalid price book id" });
    const tenantId = req.ctx.tenantId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const priceBook = await getPriceBook(db, tenantId, id);
      if (!priceBook) return null;
      const entries = await listPriceBookEntries(db, tenantId, id);
      return { priceBook, entries };
    });
    if (!outcome) return reply.status(404).send({ error: "not_found", message: "price book not found" });
    return outcome;
  });

  app.delete("/api/v1/price-books/:id", async (req, reply) => {
    requireAdmin(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) return reply.status(400).send({ error: "bad_request", message: "invalid price book id" });
    const tenantId = req.ctx.tenantId;
    const deleted = await withTenant(pool, tenantId, (db) => deletePriceBook(db, tenantId, id));
    if (!deleted) return reply.status(404).send({ error: "not_found", message: "price book not found" });
    return { ok: true };
  });

  app.post("/api/v1/price-books/:id/entries", async (req, reply) => {
    requireAdmin(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) return reply.status(400).send({ error: "bad_request", message: "invalid price book id" });
    const body = (req.body ?? {}) as { productId?: unknown; unitPriceUsd?: unknown };
    const productId = typeof body.productId === "string" ? body.productId : "";
    const unitPriceUsd = typeof body.unitPriceUsd === "number" ? body.unitPriceUsd : NaN;
    if (!TenantId.safeParse(productId).success || !Number.isFinite(unitPriceUsd) || unitPriceUsd < 0) {
      return reply.status(400).send({ error: "bad_request", message: "productId and a non-negative unitPriceUsd are required" });
    }
    const tenantId = req.ctx.tenantId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const priceBook = await getPriceBook(db, tenantId, id);
      if (!priceBook) return { noBook: true as const };
      const product = await getProductById(db, tenantId, productId);
      if (!product) return { noProduct: true as const };
      const entry = await upsertPriceBookEntry(db, { tenantId, priceBookId: id, productId, unitPriceUsd });
      return { entry };
    });
    if ("noBook" in outcome) return reply.status(404).send({ error: "not_found", message: "price book not found" });
    if ("noProduct" in outcome) return reply.status(404).send({ error: "not_found", message: "product not found" });
    return reply.status(201).send({ entry: outcome.entry });
  });

  app.delete("/api/v1/price-books/entries/:entryId", async (req, reply) => {
    requireAdmin(req.ctx);
    const { entryId } = req.params as { entryId: string };
    if (!TenantId.safeParse(entryId).success) return reply.status(400).send({ error: "bad_request", message: "invalid entry id" });
    const tenantId = req.ctx.tenantId;
    const deleted = await withTenant(pool, tenantId, (db) => deletePriceBookEntry(db, tenantId, entryId));
    if (!deleted) return reply.status(404).send({ error: "not_found", message: "price book entry not found" });
    return { ok: true };
  });

  const DUPLICATE_TYPES = ["person", "account", "lead", "deal"];

  app.get("/api/v1/duplicates", async (req, reply) => {
    const q = req.query as { type?: string };
    const type = q.type && DUPLICATE_TYPES.includes(q.type) ? q.type : "person";
    if (q.type && !DUPLICATE_TYPES.includes(q.type)) {
      return reply.status(400).send({ error: "bad_request", message: `type must be one of: ${DUPLICATE_TYPES.join(", ")}` });
    }
    const tenantId = req.ctx.tenantId;
    const clusters = await withTenant(pool, tenantId, async (db) => {
      const entities = await listEntities(db, tenantId, type as EntityType, { limit: 500 });
      const byEntity = await currentFieldsForType(db, tenantId, type);
      const records: DedupeRecord[] = entities.map((e) => ({
        id: e.id,
        entityType: type,
        name: e.name,
        fields: byEntity.get(e.id) ?? new Map<string, unknown>(),
      }));
      const dismissed = await listDismissedPairs(db, tenantId);
      const dismissedSet = new Set(dismissed.map((p) => `${p.entityA}|${p.entityB}`));
      const found = findDuplicateClusters(records, { dismissedPairs: dismissedSet });
      const nameById = new Map(entities.map((e) => [e.id, e.name]));
      return found.map((c) => ({
        ...c,
        records: c.entityIds.map((id) => ({ id, name: nameById.get(id) ?? null })),
      }));
    });
    return { clusters };
  });

  app.post("/api/v1/duplicates/dismiss", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as { entityA?: unknown; entityB?: unknown };
    const entityA = typeof body.entityA === "string" ? body.entityA : "";
    const entityB = typeof body.entityB === "string" ? body.entityB : "";
    if (!TenantId.safeParse(entityA).success || !TenantId.safeParse(entityB).success || entityA === entityB) {
      return reply.status(400).send({ error: "bad_request", message: "entityA and entityB must be two distinct record ids" });
    }
    const tenantId = req.ctx.tenantId;
    await withTenant(pool, tenantId, (db) =>
      dismissDuplicatePair(db, { tenantId, entityA, entityB, dismissedBy: req.ctx.userId }),
    );
    return { ok: true };
  });

  app.post("/api/v1/duplicates/merge", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as { primaryId?: unknown; duplicateIds?: unknown };
    const primaryId = typeof body.primaryId === "string" ? body.primaryId : "";
    const duplicateIds = Array.isArray(body.duplicateIds)
      ? body.duplicateIds.filter((v): v is string => typeof v === "string" && TenantId.safeParse(v).success)
      : [];
    if (!TenantId.safeParse(primaryId).success || duplicateIds.length === 0 || duplicateIds.length > 20 || duplicateIds.includes(primaryId)) {
      return reply.status(400).send({ error: "bad_request", message: "primaryId and 1..20 duplicateIds (excluding primary) are required" });
    }
    const tenantId = req.ctx.tenantId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const primary = await getEntity(db, tenantId, primaryId);
      if (!primary) return { notFound: true as const };
      const primaryFields = await entityFieldsOf(db, tenantId, primary.entityType, primaryId);
      for (const dupId of duplicateIds) {
        const dup = await getEntity(db, tenantId, dupId);
        if (!dup || dup.entityType !== primary.entityType) return { badType: true as const };
        const dupFields = await entityFieldsOf(db, tenantId, primary.entityType, dupId);
        for (const [k, v] of dupFields) {
          if (!primaryFields.has(k)) {
            await setField(db, {
              tenantId,
              entityId: primaryId,
              field: k,
              value: v,
              sourceId: `merge:${dupId}`,
              confidence: 1,
              model: "dedupe/merge",
              promptVersion: "v1",
            });
            primaryFields.set(k, v);
          }
        }
        await db.query(
          `UPDATE actions SET target_entity_id = $3 WHERE tenant_id = $1 AND target_entity_id = $2`,
          [tenantId, dupId, primaryId],
        );
        await softDeleteEntity(db, tenantId, dupId);
      }
      return { merged: duplicateIds.length };
    });
    if ("notFound" in outcome) return reply.status(404).send({ error: "not_found", message: "primary record not found" });
    if ("badType" in outcome) return reply.status(400).send({ error: "bad_request", message: "all duplicates must exist and share the primary record type" });
    return { merged: outcome.merged };
  });

  async function resolveMassTargetIds(
    db: Queryable,
    tenantId: string,
    key: string,
    body: { entityIds?: unknown; segmentId?: unknown },
  ): Promise<{ ids: string[] } | { status: number; error: string; message: string }> {
    const resolved = await resolveModuleKey(db, tenantId, key);
    if (!resolved) return { status: 404, error: "not_found", message: `unknown module: ${key}` };
    let ids: string[] = [];
    if (typeof body.segmentId === "string" && body.segmentId) {
      const segment = await getSegment(db, tenantId, body.segmentId);
      if (!segment) return { status: 404, error: "not_found", message: "segment not found" };
      if (segment.entityType !== key) return { status: 400, error: "bad_request", message: "segment entity type does not match entityType" };
      ids = await evaluateSegmentIds(db, tenantId, segment);
    } else if (Array.isArray(body.entityIds)) {
      if (!body.entityIds.every((v) => typeof v === "string" && TenantId.safeParse(v).success)) {
        return { status: 400, error: "bad_request", message: "entityIds must be record ids" };
      }
      ids = body.entityIds as string[];
    } else {
      return { status: 400, error: "bad_request", message: "entityIds[] or segmentId is required" };
    }
    if (ids.length > 500) return { status: 400, error: "bad_request", message: "at most 500 records per mass operation" };
    return { ids };
  }

  app.post("/api/v1/mass-update", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as { entityType?: unknown; entityIds?: unknown; segmentId?: unknown; field?: unknown; value?: unknown };
    const key = typeof body.entityType === "string" ? body.entityType : "";
    const field = typeof body.field === "string" ? body.field.trim() : "";
    if (!key || !field || body.value === undefined) {
      return reply.status(400).send({ error: "bad_request", message: "entityType, field and value are required" });
    }
    const tenantId = req.ctx.tenantId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const resolved = await resolveMassTargetIds(db, tenantId, key, body);
      if ("status" in resolved) return resolved;
      const defs = await db.query<StudioDefRow>(
        `SELECT key, type, validation, required FROM custom_field_defs WHERE tenant_id = $1 AND entity_type = $2`,
        [tenantId, key],
      );
      const bare = field.startsWith("custom.") ? field.slice("custom.".length) : field;
      const def = defs.rows.find((d) => d.key === bare);
      if (def) {
        const err = validateValueAgainstDef(def, body.value);
        if (err) return { status: 400, error: "bad_request", message: err };
      }
      const storedKey = def ? `custom.${bare}` : field;
      let updated = 0;
      for (const id of resolved.ids) {
        const entity = await getEntity(db, tenantId, id);
        if (!entity || entity.entityType !== key) continue;
        await setField(db, {
          tenantId,
          entityId: id,
          field: storedKey,
          value: body.value,
          sourceId: `mass:${key}`,
          confidence: 1,
          model: "mass/update",
          promptVersion: "v1",
        });
        updated++;
      }
      return { updated };
    });
    if ("status" in outcome) return reply.status(outcome.status).send({ error: outcome.error, message: outcome.message });
    return { updated: outcome.updated };
  });

  app.post("/api/v1/mass-delete", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as { entityType?: unknown; entityIds?: unknown; segmentId?: unknown };
    const key = typeof body.entityType === "string" ? body.entityType : "";
    if (!key) return reply.status(400).send({ error: "bad_request", message: "entityType is required" });
    const tenantId = req.ctx.tenantId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const resolved = await resolveMassTargetIds(db, tenantId, key, body);
      if ("status" in resolved) return resolved;
      let deleted = 0;
      for (const id of resolved.ids) {
        const entity = await getEntity(db, tenantId, id);
        if (!entity || entity.entityType !== key) continue;
        if (await softDeleteEntity(db, tenantId, id)) deleted++;
      }
      return { deleted };
    });
    if ("status" in outcome) return reply.status(outcome.status).send({ error: outcome.error, message: outcome.message });
    return { deleted: outcome.deleted };
  });

  app.post("/api/v1/mass-transfer", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as { entityType?: unknown; entityIds?: unknown; segmentId?: unknown; toUserId?: unknown };
    const key = typeof body.entityType === "string" ? body.entityType : "";
    const toUserId = typeof body.toUserId === "string" ? body.toUserId : "";
    if (!key || !TenantId.safeParse(toUserId).success) {
      return reply.status(400).send({ error: "bad_request", message: "entityType and a valid toUserId are required" });
    }
    const tenantId = req.ctx.tenantId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const userRes = await db.query<{ id: string }>(
        `SELECT id FROM users WHERE tenant_id = $1 AND id = $2`,
        [tenantId, toUserId],
      );
      if (!userRes.rows[0]) return { status: 400, error: "bad_request", message: "target user not found in this workspace" };
      const resolved = await resolveMassTargetIds(db, tenantId, key, body);
      if ("status" in resolved) return resolved;
      let transferred = 0;
      for (const id of resolved.ids) {
        const entity = await getEntity(db, tenantId, id);
        if (!entity || entity.entityType !== key) continue;
        await setField(db, {
          tenantId,
          entityId: id,
          field: "ownerId",
          value: toUserId,
          sourceId: `mass-transfer:${key}`,
          confidence: 1,
          model: "mass/transfer",
          promptVersion: "v1",
        });
        transferred++;
      }
      return { transferred };
    });
    if ("status" in outcome) return reply.status(outcome.status).send({ error: outcome.error, message: outcome.message });
    return { transferred: outcome.transferred };
  });

  /* ================= Segments & cadences ================= */
  const SEGMENT_ENTITY_TYPES = ["lead", "deal", "person", "account", "case", "order", "contract", "activity"];

  function fieldStr(fields: Map<string, unknown>, key: string): string {
    const v = fields.get(key);
    return typeof v === "string" ? v : v === null || v === undefined ? "" : String(v);
  }

  async function evaluateSegmentIds(
    db: Queryable,
    tenantId: string,
    segment: { entityType: string; conditions: unknown },
  ): Promise<string[]> {
    const conditions = segment.conditions as Array<{ field: string; op: "equals" | "contains" | "gte" | "lte"; value: string }>;
    const entities = await listEntities(db, tenantId, segment.entityType as EntityType, { limit: 500 });
    const byEntity = await currentFieldsForType(db, tenantId, segment.entityType);
    const ids: string[] = [];
    for (const e of entities) {
      if (matchesSegment(byEntity.get(e.id) ?? new Map(), conditions)) ids.push(e.id);
    }
    return ids;
  }

  async function processCadences(onlyTenantId?: string): Promise<{ processed: number; completed: number; skipped: number }> {
    const due = await listDueEnrollments(adminPool, onlyTenantId ?? null, new Date().toISOString(), 200);
    let processed = 0;
    let completed = 0;
    let skipped = 0;
    const byTenant = new Map<string, typeof due>();
    for (const d of due) {
      const arr = byTenant.get(d.tenantId) ?? [];
      arr.push(d);
      byTenant.set(d.tenantId, arr);
    }
    for (const [tenantId, rows] of byTenant) {
      await withTenant(pool, tenantId, async (db) => {
        for (const row of rows) {
          const entity = await getEntity(db, tenantId, row.entityId);
          const step = row.steps[row.currentStep];
          if (!entity || !step) {
            await advanceEnrollment(db, { tenantId, id: row.id, currentStep: row.currentStep, nextDueAt: new Date().toISOString(), status: "completed" });
            completed++;
            continue;
          }
          const fields = (await currentFieldsForType(db, tenantId, row.entityType)).get(row.entityId) ?? new Map<string, unknown>();
          if (step.channel === "email") {
            const to = fieldStr(fields, "email") || fieldStr(fields, "contactEmail") || fieldStr(fields, "contact_email");
            if (!to) {
              skipped++;
            } else {
              const bodyText = (typeof step.body === "string" && step.body ? step.body : `Hello ${entity.name ?? ""}, following up.`)
                .replaceAll("{{name}}", entity.name ?? to);
              await createAction(db, {
                tenantId,
                type: "send_email",
                targetEntityId: row.entityId,
                payload: { to, subject: typeof step.subject === "string" && step.subject ? step.subject : row.cadenceName, bodyText, cadenceId: row.cadenceId, step: row.currentStep },
              });
            }
          } else if (step.channel === "task") {
            await createAction(db, {
              tenantId,
              type: "follow_up",
              targetEntityId: row.entityId,
              payload: { cadenceId: row.cadenceId, step: row.currentStep, channel: "task", note: typeof step.body === "string" && step.body ? step.body : `Cadence step ${row.currentStep + 1} task` },
            });
          } else {
            const t = typeof step.actionType === "string" && ["follow_up", "book_meeting", "send_email", "send_message"].includes(step.actionType) ? step.actionType : "follow_up";
            await createAction(db, {
              tenantId,
              type: t,
              targetEntityId: row.entityId,
              payload: { cadenceId: row.cadenceId, step: row.currentStep, channel: "call", note: typeof step.body === "string" && step.body ? step.body : "Cadence call step" },
            });
          }
          const next = row.currentStep + 1;
          const done = next >= row.steps.length;
          await advanceEnrollment(db, {
            tenantId,
            id: row.id,
            currentStep: next,
            nextDueAt: done ? new Date().toISOString() : nextDueAt(new Date(), row.steps[next]?.delayDays ?? 0).toISOString(),
            status: done ? "completed" : "active",
          });
          processed++;
          if (done) completed++;
        }
      });
    }
    return { processed, completed, skipped };
  }

  app.post("/api/v1/segments", async (req, reply) => {
    requireWriter(req.ctx);
    const body = (req.body ?? {}) as { name?: unknown; entityType?: unknown; conditions?: unknown };
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const entityType = typeof body.entityType === "string" ? body.entityType : "";
    const conditions = parseSegmentConditions(body.conditions);
    if (!name || !SEGMENT_ENTITY_TYPES.includes(entityType) || !conditions) {
      return reply.status(400).send({ error: "bad_request", message: `name, entityType (${SEGMENT_ENTITY_TYPES.join(", ")}) and valid conditions are required` });
    }
    const tenantId = req.ctx.tenantId;
    const segment = await withTenant(pool, tenantId, (db) =>
      createSegment(db, { tenantId, name, entityType, conditions, createdBy: req.ctx.userId }),
    );
    return reply.status(201).send({ segment });
  });

  app.get("/api/v1/segments", async (req) => {
    const tenantId = req.ctx.tenantId;
    const segments = await withTenant(pool, tenantId, (db) => listSegments(db, tenantId));
    return { segments };
  });

  app.delete("/api/v1/segments/:id", async (req, reply) => {
    requireAdmin(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) return reply.status(400).send({ error: "bad_request", message: "invalid segment id" });
    const tenantId = req.ctx.tenantId;
    const deleted = await withTenant(pool, tenantId, (db) => deleteSegment(db, tenantId, id));
    if (!deleted) return reply.status(404).send({ error: "not_found", message: "segment not found" });
    return { ok: true };
  });

  app.post("/api/v1/segments/:id/evaluate", async (req, reply) => {
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) return reply.status(400).send({ error: "bad_request", message: "invalid segment id" });
    const tenantId = req.ctx.tenantId;
    const entityIds = await withTenant(pool, tenantId, async (db) => {
      const segment = await getSegment(db, tenantId, id);
      if (!segment) return null;
      return evaluateSegmentIds(db, tenantId, segment);
    });
    if (!entityIds) return reply.status(404).send({ error: "not_found", message: "segment not found" });
    return { count: entityIds.length, entityIds: entityIds.slice(0, 500) };
  });

  app.post("/api/v1/cadences", async (req, reply) => {
    requireAdmin(req.ctx);
    const body = (req.body ?? {}) as { name?: unknown; entityType?: unknown; steps?: unknown };
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const entityType = typeof body.entityType === "string" ? body.entityType : "";
    const parsed = parseCadenceSteps(body.steps);
    if (!name || !SEGMENT_ENTITY_TYPES.includes(entityType) || !parsed) {
      return reply.status(400).send({ error: "bad_request", message: `name, entityType (${SEGMENT_ENTITY_TYPES.join(", ")}) and valid steps [{delayDays,channel:"email"|"task"|"call"}] are required` });
    }
    const steps = parsed.map((s) => ({
      delayDays: s.delayDays,
      channel: s.channel as "email" | "task" | "call",
      ...(typeof s.subject === "string" && s.subject ? { subject: s.subject } : {}),
      ...(typeof s.body === "string" && s.body ? { body: s.body } : {}),
      ...(typeof s.actionType === "string" && s.actionType ? { actionType: s.actionType } : {}),
    }));
    const tenantId = req.ctx.tenantId;
    const cadence = await withTenant(pool, tenantId, (db) =>
      createCadence(db, { tenantId, name, entityType, steps, createdBy: req.ctx.userId }),
    );
    return reply.status(201).send({ cadence });
  });

  app.get("/api/v1/cadences", async (req) => {
    const tenantId = req.ctx.tenantId;
    const cadences = await withTenant(pool, tenantId, (db) => listCadences(db, tenantId));
    return { cadences };
  });

  app.get("/api/v1/cadences/:id/enrollments", async (req, reply) => {
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) return reply.status(400).send({ error: "bad_request", message: "invalid cadence id" });
    const tenantId = req.ctx.tenantId;
    const enrollments = await withTenant(pool, tenantId, async (db) => {
      const cadence = await getCadence(db, tenantId, id);
      if (!cadence) return null;
      return listCadenceEnrollments(db, tenantId, id);
    });
    if (!enrollments) return reply.status(404).send({ error: "not_found", message: "cadence not found" });
    return { enrollments };
  });

  app.post("/api/v1/cadences/:id/enroll", async (req, reply) => {
    requireWriter(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) return reply.status(400).send({ error: "bad_request", message: "invalid cadence id" });
    const body = (req.body ?? {}) as { entityIds?: unknown; segmentId?: unknown };
    const tenantId = req.ctx.tenantId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const cadence = await getCadence(db, tenantId, id);
      if (!cadence) return { notFound: true as const };
      let ids: string[] = [];
      if (Array.isArray(body.entityIds)) {
        ids = body.entityIds.filter((v): v is string => typeof v === "string" && TenantId.safeParse(v).success);
      } else if (typeof body.segmentId === "string") {
        const segment = await getSegment(db, tenantId, body.segmentId);
        if (!segment) return { badSegment: true as const };
        if (segment.entityType !== cadence.entityType) return { typeMismatch: true as const };
        ids = await evaluateSegmentIds(db, tenantId, segment);
      } else {
        return { badInput: true as const };
      }
      if (ids.length > 500) return { tooMany: true as const };
      let enrolled = 0;
      let duplicates = 0;
      let skippedCount = 0;
      for (const entityId of ids) {
        const entity = await getEntity(db, tenantId, entityId);
        if (!entity || entity.entityType !== cadence.entityType) {
          skippedCount++;
          continue;
        }
        const res = await enrollInCadence(db, {
          tenantId,
          cadenceId: id,
          entityId,
          enrolledBy: req.ctx.userId,
          firstStepDelayDays: cadence.steps[0]?.delayDays ?? 0,
        });
        if (res.created) enrolled++;
        else duplicates++;
      }
      return { enrolled, duplicates, skipped: skippedCount };
    });
    if ("notFound" in outcome) return reply.status(404).send({ error: "not_found", message: "cadence not found" });
    if ("badSegment" in outcome) return reply.status(404).send({ error: "not_found", message: "segment not found" });
    if ("typeMismatch" in outcome) return reply.status(400).send({ error: "bad_request", message: "segment entity type does not match cadence entity type" });
    if ("badInput" in outcome) return reply.status(400).send({ error: "bad_request", message: "entityIds[] or segmentId is required" });
    if ("tooMany" in outcome) return reply.status(400).send({ error: "bad_request", message: "at most 500 entities per enroll call" });
    return { enrolled: outcome.enrolled, duplicates: outcome.duplicates, skipped: outcome.skipped };
  });

  app.post("/api/v1/cadences/process", async (req) => {
    requireAdmin(req.ctx);
    return processCadences(req.ctx.tenantId);
  });

  /* ================= Custom modules ================= */
  const BUILTIN_MODULE_KEYS = ["person", "account", "deal", "activity", "document", "case", "order", "lead", "contract", "target", "quote", "project", "task"];

  function plainFields(fields: Map<string, unknown>): Record<string, unknown> {
    const out: Record<string, unknown> = {};
    for (const [k, v] of fields) out[k.startsWith("custom.") ? k.slice("custom.".length) : k] = v;
    return out;
  }

  function moduleRecordView(
    entity: { id: string; name: string | null; createdAt: string; updatedAt: string },
    fields: Map<string, unknown>,
  ) {
    const plain = plainFields(fields);
    return {
      id: entity.id,
      name: entity.name ?? (typeof plain.name === "string" ? plain.name : ""),
      fields: { ...plain, name: entity.name ?? plain.name },
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }

  interface StudioDefRow {
    key: string;
    type: string;
    validation: unknown;
    required: boolean;
  }

  function validateValueAgainstDef(def: StudioDefRow, value: unknown): string | null {
    if (value === null || value === undefined || value === "") {
      return def.required ? `field ${def.key} is required` : null;
    }
    switch (def.type) {
      case "number":
      case "currency":
        if (typeof value === "number" && Number.isFinite(value)) return null;
        if (typeof value === "string" && value.trim() !== "" && Number.isFinite(Number(value))) return null;
        return `field ${def.key} must be a number`;
      case "date":
        return typeof value === "string" && Number.isFinite(Date.parse(value)) ? null : `field ${def.key} must be a valid date`;
      case "bool":
        return typeof value === "boolean" ? null : `field ${def.key} must be true or false`;
      case "enum": {
        const options = (def.validation as { options?: unknown } | null)?.options;
        const opts = Array.isArray(options) ? options.filter((o): o is string => typeof o === "string") : [];
        if (opts.length === 0) return typeof value === "string" ? null : `field ${def.key} must be one of the configured options`;
        return typeof value === "string" && opts.includes(value) ? null : `field ${def.key} must be one of: ${opts.join(", ")}`;
      }
      default:
        return typeof value === "string" ? null : `field ${def.key} must be text`;
    }
  }

  async function validatedModuleWrites(
    db: Queryable,
    tenantId: string,
    key: string,
    raw: Record<string, unknown>,
    opts?: { requireRequired?: boolean },
  ): Promise<
    Array<{ storedKey: string; value: unknown }> | { unknownField: string } | { invalidField: string; message: string }
  > {
    const defs = await db.query<StudioDefRow>(
      `SELECT key, type, validation, required FROM custom_field_defs WHERE tenant_id = $1 AND entity_type = $2`,
      [tenantId, key],
    );
    const defByKey = new Map(defs.rows.map((d) => [d.key, d]));
    const writes: Array<{ storedKey: string; value: unknown }> = [];
    for (const [k, v] of Object.entries(raw)) {
      const bare = k.startsWith("custom.") ? k.slice("custom.".length) : k;
      const def = defByKey.get(bare);
      if (defByKey.size > 0 && !def) return { unknownField: bare };
      if (def) {
        const err = validateValueAgainstDef(def, v);
        if (err) return { invalidField: bare, message: err };
      }
      writes.push({ storedKey: defByKey.size > 0 ? `custom.${bare}` : k, value: v });
    }
    if (opts?.requireRequired) {
      for (const def of defs.rows) {
        if (!def.required) continue;
        if (!writes.some((w) => w.storedKey === `custom.${def.key}`)) {
          return { invalidField: def.key, message: `field ${def.key} is required` };
        }
      }
    }
    return writes;
  }

  async function resolveModuleKey(db: Queryable, tenantId: string, key: string) {
    const custom = await getCustomModuleByKey(db, tenantId, key);
    if (custom) return { kind: "custom" as const, module: custom };
    if (BUILTIN_MODULE_KEYS.includes(key)) return { kind: "builtin" as const, module: null };
    return null;
  }

  app.get("/api/v1/modules", async (req) => {
    const tenantId = req.ctx.tenantId;
    const custom = await withTenant(pool, tenantId, (db) => listCustomModules(db, tenantId));
    return { builtin: BUILTIN_MODULE_KEYS, custom };
  });

  app.post("/api/v1/modules", async (req, reply) => {
    requireAdmin(req.ctx);
    const body = (req.body ?? {}) as { key?: unknown; label?: unknown; pluralLabel?: unknown; layout?: unknown };
    const key = typeof body.key === "string" ? body.key.trim() : "";
    const label = typeof body.label === "string" ? body.label.trim() : "";
    if (!/^[a-z][a-z0-9_]*$/.test(key) || !label) {
      return reply.status(400).send({ error: "bad_request", message: "key must match ^[a-z][a-z0-9_]*$ and label is required" });
    }
    if (BUILTIN_MODULE_KEYS.includes(key)) {
      return reply.status(409).send({ error: "conflict", message: `key ${key} is a built-in module` });
    }
    const tenantId = req.ctx.tenantId;
    const mod = await withTenant(pool, tenantId, (db) =>
      createCustomModule(db, {
        tenantId,
        key,
        label,
        pluralLabel: typeof body.pluralLabel === "string" && body.pluralLabel.trim() ? body.pluralLabel.trim() : null,
        layout: body.layout ?? {},
      }),
    );
    if (!mod) return reply.status(409).send({ error: "conflict", message: `module key already exists: ${key}` });
    return reply.status(201).send({ module: mod });
  });

  app.patch("/api/v1/modules/:key", async (req, reply) => {
    requireAdmin(req.ctx);
    const { key } = req.params as { key: string };
    const body = (req.body ?? {}) as { label?: unknown; pluralLabel?: unknown; layout?: unknown };
    const tenantId = req.ctx.tenantId;
    const updated = await withTenant(pool, tenantId, async (db) => {
      const mod = await getCustomModuleByKey(db, tenantId, key);
      if (!mod) return null;
      return updateCustomModule(db, tenantId, mod.id, {
        label: typeof body.label === "string" && body.label.trim() ? body.label.trim() : undefined,
        pluralLabel: typeof body.pluralLabel === "string" ? body.pluralLabel : undefined,
        layout: body.layout !== undefined ? body.layout : undefined,
      });
    });
    if (!updated) return reply.status(404).send({ error: "not_found", message: "custom module not found" });
    return { module: updated };
  });

  app.delete("/api/v1/modules/:key", async (req, reply) => {
    requireAdmin(req.ctx);
    const { key } = req.params as { key: string };
    const tenantId = req.ctx.tenantId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const mod = await getCustomModuleByKey(db, tenantId, key);
      if (!mod) return null;
      const countRes = await db.query<{ n: string }>(
        `SELECT count(*)::text AS n FROM entities WHERE tenant_id = $1 AND entity_type = $2`,
        [tenantId, key],
      );
      const deletedRecords = Number(countRes.rows[0]?.n ?? 0);
      await db.query(
        `UPDATE actions SET target_entity_id = NULL WHERE tenant_id = $1 AND target_entity_id IN (SELECT id FROM entities WHERE tenant_id = $1 AND entity_type = $2)`,
        [tenantId, key],
      );
      await db.query(`DELETE FROM entities WHERE tenant_id = $1 AND entity_type = $2`, [tenantId, key]);
      await deleteCustomModule(db, tenantId, mod.id);
      return { deletedRecords };
    });
    if (!outcome) return reply.status(404).send({ error: "not_found", message: "custom module not found" });
    return { ok: true, deletedRecords: outcome.deletedRecords };
  });

  function parseModuleFieldsArg(body: { fields?: unknown }): Record<string, unknown> | null {
    if (body.fields === undefined || body.fields === null) return {};
    if (typeof body.fields !== "object" || Array.isArray(body.fields)) return null;
    return body.fields as Record<string, unknown>;
  }

  app.get("/api/v1/modules/:key/records", async (req, reply) => {
    const { key } = req.params as { key: string };
    const q = req.query as { q?: string; limit?: string };
    const limit = Math.min(200, Math.max(1, Number(q.limit ?? 100) || 100));
    const tenantId = req.ctx.tenantId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const resolved = await resolveModuleKey(db, tenantId, key);
      if (!resolved) return null;
      const entities = await listEntities(db, tenantId, key as EntityType, { limit, search: q.q });
      const byEntity = await currentFieldsForType(db, tenantId, key);
      return entities.map((e) => moduleRecordView(e, byEntity.get(e.id) ?? new Map()));
    });
    if (!outcome) return reply.status(404).send({ error: "not_found", message: `unknown module: ${key}` });
    return { records: outcome };
  });

  app.post("/api/v1/modules/:key/records", async (req, reply) => {
    requireWriter(req.ctx);
    const { key } = req.params as { key: string };
    const body = (req.body ?? {}) as { name?: unknown; fields?: unknown };
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const rawFields = parseModuleFieldsArg(body);
    if (!name || !rawFields) {
      return reply.status(400).send({ error: "bad_request", message: "name and a fields object are required" });
    }
    const tenantId = req.ctx.tenantId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const resolved = await resolveModuleKey(db, tenantId, key);
      if (!resolved) return { notFound: true as const };
      const writes = await validatedModuleWrites(db, tenantId, key, rawFields, { requireRequired: true });
      if ("unknownField" in writes) return { unknownField: writes.unknownField };
      if ("invalidField" in writes) return { invalidField: writes.invalidField, message: writes.message };
      const entity = await createEntity(db, { tenantId, entityType: key as EntityType, name });
      await setField(db, { tenantId, entityId: entity.id, field: "name", value: name, sourceId: `modules:${key}`, confidence: 1, model: "modules/api", promptVersion: "v1" });
      for (const w of writes) {
        await setField(db, { tenantId, entityId: entity.id, field: w.storedKey, value: w.value, sourceId: `modules:${key}`, confidence: 1, model: "modules/api", promptVersion: "v1" });
      }
      const fields = (await currentFieldsForType(db, tenantId, key)).get(entity.id) ?? new Map<string, unknown>();
      return { record: moduleRecordView(entity, fields) };
    });
    if ("notFound" in outcome) return reply.status(404).send({ error: "not_found", message: `unknown module: ${key}` });
    if ("unknownField" in outcome) return reply.status(400).send({ error: "bad_request", message: `unknown field for module ${key}: ${outcome.unknownField}` });
    if ("invalidField" in outcome) return reply.status(400).send({ error: "bad_request", message: outcome.message });
    return reply.status(201).send({ record: outcome.record });
  });

  app.get("/api/v1/modules/:key/records/:id", async (req, reply) => {
    const { key, id } = req.params as { key: string; id: string };
    if (!TenantId.safeParse(id).success) return reply.status(400).send({ error: "bad_request", message: "invalid record id" });
    const tenantId = req.ctx.tenantId;
    const record = await withTenant(pool, tenantId, async (db) => {
      const resolved = await resolveModuleKey(db, tenantId, key);
      if (!resolved) return null;
      const entity = await getEntity(db, tenantId, id);
      if (!entity || entity.entityType !== key) return null;
      const fields = (await currentFieldsForType(db, tenantId, key)).get(id) ?? new Map<string, unknown>();
      return moduleRecordView(entity, fields);
    });
    if (!record) return reply.status(404).send({ error: "not_found", message: "record not found" });
    return { record };
  });

  app.patch("/api/v1/modules/:key/records/:id", async (req, reply) => {
    requireWriter(req.ctx);
    const { key, id } = req.params as { key: string; id: string };
    if (!TenantId.safeParse(id).success) return reply.status(400).send({ error: "bad_request", message: "invalid record id" });
    const body = (req.body ?? {}) as { name?: unknown; fields?: unknown };
    const rawFields = parseModuleFieldsArg(body);
    if (!rawFields) return reply.status(400).send({ error: "bad_request", message: "fields must be an object" });
    const newName = typeof body.name === "string" && body.name.trim() ? body.name.trim() : null;
    const tenantId = req.ctx.tenantId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const resolved = await resolveModuleKey(db, tenantId, key);
      if (!resolved) return { notFound: true as const };
      const entity = await getEntity(db, tenantId, id);
      if (!entity || entity.entityType !== key) return { notFound: true as const };
      const writes = await validatedModuleWrites(db, tenantId, key, rawFields);
      if ("unknownField" in writes) return { unknownField: writes.unknownField };
      if ("invalidField" in writes) return { invalidField: writes.invalidField, message: writes.message };
      if (newName) {
        await db.query(`UPDATE entities SET name = $3 WHERE tenant_id = $1 AND id = $2`, [tenantId, id, newName]);
        await setField(db, { tenantId, entityId: id, field: "name", value: newName, sourceId: `modules:${key}`, confidence: 1, model: "modules/api", promptVersion: "v1" });
      }
      for (const w of writes) {
        await setField(db, { tenantId, entityId: id, field: w.storedKey, value: w.value, sourceId: `modules:${key}`, confidence: 1, model: "modules/api", promptVersion: "v1" });
      }
      const updated = await getEntity(db, tenantId, id);
      const fields = (await currentFieldsForType(db, tenantId, key)).get(id) ?? new Map<string, unknown>();
      return { record: moduleRecordView(updated ?? entity, fields) };
    });
    if ("notFound" in outcome) return reply.status(404).send({ error: "not_found", message: "record not found" });
    if ("unknownField" in outcome) return reply.status(400).send({ error: "bad_request", message: `unknown field for module ${key}: ${outcome.unknownField}` });
    if ("invalidField" in outcome) return reply.status(400).send({ error: "bad_request", message: outcome.message });
    return { record: outcome.record };
  });

  app.delete("/api/v1/modules/:key/records/:id", async (req, reply) => {
    requireWriter(req.ctx);
    const { key, id } = req.params as { key: string; id: string };
    if (!TenantId.safeParse(id).success) return reply.status(400).send({ error: "bad_request", message: "invalid record id" });
    const tenantId = req.ctx.tenantId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const resolved = await resolveModuleKey(db, tenantId, key);
      if (!resolved) return { notFound: true as const };
      const entity = await getEntity(db, tenantId, id);
      if (!entity || entity.entityType !== key) return { notFound: true as const };
      await softDeleteEntity(db, tenantId, id);
      return { ok: true as const };
    });
    if ("notFound" in outcome) return reply.status(404).send({ error: "not_found", message: "record not found" });
    return { ok: true };
  });

  /* ================= Omnichannel inbound ================= */
  async function resolveOmniTenant(req: FastifyRequest, bodyTenant?: unknown): Promise<string | null> {
    const fromReq = await resolvePortalTenant(req);
    if (fromReq) return fromReq;
    const needle = typeof bodyTenant === "string" ? bodyTenant.trim() : "";
    if (!needle) return null;
    const tenant = await findTenantByName(adminPool, needle);
    return tenant?.id ?? null;
  }

  app.post("/api/v1/omnichannel/inbound/whatsapp", async (req, reply) => {
    const expectedKey = process.env.OMNI_WEBHOOK_KEY ?? "";
    if (!expectedKey) {
      return reply.status(503).send({ error: "not_configured", message: "omnichannel inbound is not configured (set OMNI_WEBHOOK_KEY)" });
    }
    if (req.headers["x-omni-key"] !== expectedKey) {
      return reply.status(401).send({ error: "unauthorized", message: "invalid omnichannel webhook key" });
    }
    const body = (req.body ?? {}) as { from?: unknown; name?: unknown; email?: unknown; text?: unknown; tenantId?: unknown; tenant?: unknown };
    const tenantId = await resolveOmniTenant(req, body.tenantId ?? body.tenant);
    if (!tenantId) return reply.status(400).send({ error: "bad_request", message: "?tenant= query parameter, x-portal-tenant header, or body tenantId is required" });
    const from = typeof body.from === "string" ? body.from.trim() : "";
    const text = typeof body.text === "string" ? body.text.trim() : "";
    if (!from || !text) return reply.status(400).send({ error: "bad_request", message: "from and text are required" });
    const contactName = typeof body.name === "string" && body.name.trim() ? body.name.trim() : null;
    const contactEmail = typeof body.email === "string" && body.email.trim() ? body.email.trim().toLowerCase() : null;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const { conversation } = await findOrCreateConversation(db, {
        tenantId,
        channel: "whatsapp",
        externalId: from,
        contactEmail,
        contactName,
      });
      const message = await addOmniMessage(db, {
        tenantId,
        conversationId: conversation.id,
        direction: "in",
        body: text,
        senderLabel: contactName ?? from,
      });
      let linkedEntityId: string | null = null;
      if (contactEmail) {
        linkedEntityId =
          (await findEntityIdByFieldValue(db, tenantId, "person", "email", contactEmail)) ??
          (await findEntityIdByFieldValue(db, tenantId, "person", "contactEmail", contactEmail));
      }
      if (linkedEntityId) {
        try {
          const authorRes = await db.query<{ id: string }>(
            `SELECT id FROM users WHERE tenant_id = $1 ORDER BY (CASE WHEN 'admin' = ANY(roles) THEN 0 ELSE 1 END), created_at ASC LIMIT 1`,
            [tenantId],
          );
          const authorId = authorRes.rows[0]?.id;
          if (authorId) {
            await createChatterPost(db, {
              tenantId,
              authorId,
              recordType: "person",
              recordId: linkedEntityId,
              content: `[WhatsApp] ${text}`,
            });
          }
        } catch {
          // Chatter linking is best-effort; the conversation/message are already stored.
        }
      }
      return { conversationId: conversation.id, messageId: message.id, linkedEntityId };
    });
    return reply.status(201).send(outcome);
  });

  app.post("/api/v1/omnichannel/livechat/session", async (req, reply) => {
    const body = (req.body ?? {}) as { tenant?: unknown; tenantId?: unknown; name?: unknown; email?: unknown };
    const tenantId = await resolveOmniTenant(req, body.tenant ?? body.tenantId);
    if (!tenantId) return reply.status(400).send({ error: "bad_request", message: "tenant is required" });
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const { conversation } = await findOrCreateConversation(db, {
        tenantId,
        channel: "livechat",
        externalId: crypto.randomUUID(),
        contactName: typeof body.name === "string" && body.name.trim() ? body.name.trim() : null,
        contactEmail: typeof body.email === "string" && body.email.trim() ? body.email.trim().toLowerCase() : null,
      });
      return { conversationId: conversation.id };
    });
    return reply.status(201).send(outcome);
  });

  app.post("/api/v1/omnichannel/livechat/:id/messages", async (req, reply) => {
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) return reply.status(400).send({ error: "bad_request", message: "invalid conversation id" });
    const body = (req.body ?? {}) as { tenant?: unknown; tenantId?: unknown; body?: unknown; text?: unknown; name?: unknown };
    const text = typeof body.body === "string" ? body.body.trim() : typeof body.text === "string" ? body.text.trim() : "";
    if (!text) return reply.status(400).send({ error: "bad_request", message: "body is required" });
    const tenantId = await resolveOmniTenant(req, body.tenant ?? body.tenantId);
    if (!tenantId) return reply.status(400).send({ error: "bad_request", message: "tenant is required" });
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const conversation = await getOmniConversation(db, tenantId, id);
      if (!conversation || conversation.channel !== "livechat") return null;
      return addOmniMessage(db, {
        tenantId,
        conversationId: id,
        direction: "in",
        body: text,
        senderLabel: typeof body.name === "string" && body.name.trim() ? body.name.trim() : "visitor",
      });
    });
    if (!outcome) return reply.status(404).send({ error: "not_found", message: "conversation not found" });
    return reply.status(201).send({ message: outcome });
  });

  app.get("/api/v1/omnichannel/livechat/:id/messages", async (req, reply) => {
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) return reply.status(400).send({ error: "bad_request", message: "invalid conversation id" });
    const tenantId = await resolveOmniTenant(req);
    if (!tenantId) return reply.status(400).send({ error: "bad_request", message: "tenant is required (?tenant=)" });
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const conversation = await getOmniConversation(db, tenantId, id);
      if (!conversation || conversation.channel !== "livechat") return null;
      return listOmniMessages(db, tenantId, id, 100);
    });
    if (!outcome) return reply.status(404).send({ error: "not_found", message: "conversation not found" });
    return { messages: outcome };
  });

  app.get("/api/v1/omnichannel/conversations", async (req) => {
    const tenantId = req.ctx.tenantId;
    const conversations = await withTenant(pool, tenantId, (db) => listOmniConversations(db, tenantId, 100));
    return { conversations };
  });

  app.get("/api/v1/omnichannel/conversations/:id", async (req, reply) => {
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) return reply.status(400).send({ error: "bad_request", message: "invalid conversation id" });
    const tenantId = req.ctx.tenantId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const conversation = await getOmniConversation(db, tenantId, id);
      if (!conversation) return null;
      const messages = await listOmniMessages(db, tenantId, id, 100);
      return { conversation, messages };
    });
    if (!outcome) return reply.status(404).send({ error: "not_found", message: "conversation not found" });
    return outcome;
  });

  app.post("/api/v1/omnichannel/conversations/:id/reply", async (req, reply) => {
    requireWriter(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) return reply.status(400).send({ error: "bad_request", message: "invalid conversation id" });
    const body = (req.body ?? {}) as { body?: unknown; text?: unknown };
    const text = typeof body.body === "string" ? body.body.trim() : typeof body.text === "string" ? body.text.trim() : "";
    if (!text) return reply.status(400).send({ error: "bad_request", message: "body is required" });
    const tenantId = req.ctx.tenantId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const conversation = await getOmniConversation(db, tenantId, id);
      if (!conversation) return null;
      return addOmniMessage(db, { tenantId, conversationId: id, direction: "out", body: text, senderLabel: req.ctx.userId });
    });
    if (!outcome) return reply.status(404).send({ error: "not_found", message: "conversation not found" });
    return reply.status(201).send({ message: outcome });
  });

  app.get("/api/v1/omnichannel/inbox", async (req) => {
    const tenantId = req.ctx.tenantId;
    const items = await withTenant(pool, tenantId, async (db) => {
      const res = await db.query<{ at: string; channel: string; text: string; entityType: string; entityId: string; label: string }>(
        `(SELECT created_at::text AS at, 'chatter' AS channel, content AS text, record_type AS "entityType", record_id::text AS "entityId", 'Chatter' AS label
          FROM chatter_posts WHERE tenant_id = $1 ORDER BY created_at DESC LIMIT 15)
         UNION ALL
         (SELECT m.created_at::text AS at, c.channel AS channel, m.body AS text, 'conversation' AS "entityType", c.id::text AS "entityId",
                 COALESCE(c.contact_name, c.contact_email, c.external_id) AS label
          FROM omnichannel_messages m
          JOIN omnichannel_conversations c ON c.id = m.conversation_id
          WHERE m.tenant_id = $1 ORDER BY m.created_at DESC LIMIT 15)
         ORDER BY at DESC LIMIT 30`,
        [tenantId],
      );
      return res.rows;
    });
    return { items };
  });

  /* ================= ML scoring (logistic regression) ================= */
  function clamp01(n: number): number {
    return Math.min(1, Math.max(0, Number.isFinite(n) ? n : 0));
  }

  function truthyField(fields: Map<string, unknown>, key: string): boolean {
    const v = fields.get(key);
    if (v === true) return true;
    if (typeof v === "string") return ["yes", "true", "1", "y"].includes(v.trim().toLowerCase());
    return false;
  }

  const DEAL_STAGE_ORDINAL: Record<string, number> = {
    discovery: 0, qualification: 0.2, evaluation: 0.4, proposal: 0.6, negotiation: 0.8,
    closed: 1, won: 1, closed_won: 1, lost: 0, closed_lost: 0,
  };

  function dealLabel(stage: string): 0 | 1 | null {
    const s = stage.trim().toLowerCase();
    if (["closed", "won", "closed_won"].includes(s)) return 1;
    if (["lost", "closed_lost"].includes(s)) return 0;
    return null;
  }

  function dealFeatureVector(
    stage: string,
    amountUsd: number | null,
    daysSinceReply: number,
    activitiesLast14d: number,
    hasChampion: boolean,
    competitorMentioned: boolean,
  ): number[] {
    return [
      clamp01(Math.log10(Math.max(0, amountUsd ?? 0) + 1) / 5),
      hasChampion ? 1 : 0,
      competitorMentioned ? 1 : 0,
      clamp01(daysSinceReply / 60),
      clamp01(activitiesLast14d / 10),
      DEAL_STAGE_ORDINAL[stage.trim().toLowerCase()] ?? 0.3,
    ];
  }

  async function dealModelVector(
    db: Queryable,
    tenantId: string,
    dealId: string,
  ): Promise<{ x: number[]; label: 0 | 1 | null } | null> {
    const loaded = await dealEinsteinContext(db, tenantId, dealId);
    if (!loaded) return null;
    const { ctx } = dealContextFromFields(loaded.deal, loaded.fields);
    return {
      x: dealFeatureVector(ctx.stage, ctx.amountUsd ?? null, ctx.daysSinceReply, loaded.activitiesLast14d, ctx.hasChampion, ctx.competitorMentioned),
      label: dealLabel(ctx.stage),
    };
  }

  function leadLabel(fields: Map<string, unknown>): 0 | 1 | null {
    const s = (fieldStr(fields, "status") || fieldStr(fields, "stage") || fieldStr(fields, "leadStatus")).trim().toLowerCase();
    if (["converted", "won", "closed"].includes(s)) return 1;
    if (["dead", "recycled", "disqualified", "lost"].includes(s)) return 0;
    return null;
  }

  function leadFeatureVector(fields: Map<string, unknown>): number[] {
    const email = (fieldStr(fields, "email") || fieldStr(fields, "contactEmail")).toLowerCase();
    const domain = email.includes("@") ? email.split("@")[1] ?? "" : "";
    const freeDomains = ["gmail.com", "yahoo.com", "hotmail.com", "outlook.com", "icloud.com"];
    const source = (fieldStr(fields, "source") || fieldStr(fields, "leadSource")).trim().toLowerCase();
    return [
      clamp01(Math.log1p(Math.max(0, fieldNum(fields, "companySize") ?? 0)) / 10),
      domain && !freeDomains.includes(domain) ? 1 : 0,
      ["website", "referral", "inbound", "demo", "webinar"].includes(source) ? 1 : 0,
      clamp01((fieldNum(fields, "daysSinceReply") ?? 0) / 60),
      clamp01((fieldNum(fields, "activitiesLast14d") ?? 0) / 10),
      truthyField(fields, "hasChampion") || truthyField(fields, "champion") ? 1 : 0,
    ];
  }

  app.post("/api/v1/einstein/models/train", async (req, reply) => {
    requireAdmin(req.ctx);
    const body = (req.body ?? {}) as { entityType?: unknown };
    const entityType = body.entityType === "lead" ? "lead" : body.entityType === "deal" ? "deal" : null;
    if (!entityType) return reply.status(400).send({ error: "bad_request", message: 'entityType must be "deal" or "lead"' });
    const tenantId = req.ctx.tenantId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const rows: TrainRow[] = [];
      let positives = 0;
      let negatives = 0;
      if (entityType === "deal") {
        const deals = await listEntities(db, tenantId, "deal", { limit: 1000 });
        for (const deal of deals) {
          if (rows.length >= 800) break;
          const v = await dealModelVector(db, tenantId, deal.id);
          if (!v || v.label === null) continue;
          rows.push({ x: v.x, y: v.label });
          if (v.label === 1) positives++; else negatives++;
        }
      } else {
        const leads = await listEntities(db, tenantId, "lead", { limit: 1000 });
        const byEntity = await currentFieldsForType(db, tenantId, "lead");
        for (const lead of leads) {
          if (rows.length >= 800) break;
          const fields = byEntity.get(lead.id) ?? new Map<string, unknown>();
          const label = leadLabel(fields);
          if (label === null) continue;
          rows.push({ x: leadFeatureVector(fields), y: label });
          if (label === 1) positives++; else negatives++;
        }
      }
      if (positives < 3 || negatives < 3) return { insufficient: true as const, positives, negatives };
      let trained: ReturnType<typeof trainLogistic>;
      try {
        trained = trainLogistic(rows);
      } catch {
        return { insufficient: true as const, positives, negatives };
      }
      const model = await createAiModel(db, {
        tenantId,
        entityType,
        featureNames: entityType === "deal" ? DEAL_FEATURE_NAMES : LEAD_FEATURE_NAMES,
        weights: { bias: trained.bias, coefficients: trained.coefficients },
        metrics: { accuracy: trained.accuracy, n: rows.length, positives, negatives },
        trainedBy: req.ctx.userId,
      });
      return { model };
    });
    if ("insufficient" in outcome) {
      return reply.status(400).send({
        error: "insufficient_training_data",
        message: "need at least 3 positive and 3 negative labeled records",
        positives: outcome.positives,
        negatives: outcome.negatives,
      });
    }
    return reply.status(201).send({ model: outcome.model });
  });

  app.post("/api/v1/einstein/models/predict", async (req, reply) => {
    const body = (req.body ?? {}) as { entityType?: unknown; entityId?: unknown };
    const entityType = body.entityType === "lead" ? "lead" : body.entityType === "deal" ? "deal" : null;
    const entityId = typeof body.entityId === "string" ? body.entityId : "";
    if (!entityType || !TenantId.safeParse(entityId).success) {
      return reply.status(400).send({ error: "bad_request", message: 'entityType "deal"|"lead" and a valid entityId are required' });
    }
    const tenantId = req.ctx.tenantId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const model = await getLatestAiModel(db, tenantId, entityType);
      if (!model) return { noModel: true as const };
      let x: number[] | null = null;
      if (entityType === "deal") {
        const v = await dealModelVector(db, tenantId, entityId);
        x = v?.x ?? null;
      } else {
        const lead = await getEntity(db, tenantId, entityId);
        if (lead && lead.entityType === "lead") {
          const fields = (await currentFieldsForType(db, tenantId, "lead")).get(entityId) ?? new Map<string, unknown>();
          x = leadFeatureVector(fields);
        }
      }
      if (!x) return { notFound: true as const };
      const weights = model.weights as { bias?: unknown; coefficients?: unknown } | null;
      const bias = typeof weights?.bias === "number" ? weights.bias : 0;
      const coefficients = Array.isArray(weights?.coefficients)
        ? weights.coefficients.map((c) => (typeof c === "number" ? c : 0))
        : [];
      const probability = predictLogistic({ bias, coefficients }, x);
      const names = entityType === "deal" ? DEAL_FEATURE_NAMES : LEAD_FEATURE_NAMES;
      const factors = names
        .map((feature, i) => ({
          feature,
          value: x?.[i] ?? 0,
          weight: coefficients[i] ?? 0,
          contribution: (coefficients[i] ?? 0) * (x?.[i] ?? 0),
        }))
        .sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution));
      const score = await createAiScore(db, {
        tenantId,
        entityType,
        entityId,
        scoreType: entityType === "deal" ? "win_probability" : "lead_score",
        score: Math.round(probability * 100),
        factors: { modelId: model.id, probability, factors },
      });
      return { probability, score };
    });
    if ("noModel" in outcome) return reply.status(404).send({ error: "no_model", message: "no trained model for this entity type; POST /einstein/models/train first" });
    if ("notFound" in outcome) return reply.status(404).send({ error: "not_found", message: "record not found" });
    return { probability: outcome.probability, score: outcome.score };
  });

  app.get("/api/v1/products/:id/stock", async (req, reply) => {
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid product id" });
    }
    const tenantId = req.ctx.tenantId;
    const data = await withTenant(pool, tenantId, async (db) => {
      const product = await getProductById(db, tenantId, id);
      if (!product) return null;
      const movements = await listInventoryMovements(db, tenantId, id, 50);
      return { product, quantity: product.stockQuantity, movements };
    });
    if (!data) {
      return reply.status(404).send({ error: "not_found", message: "product not found" });
    }
    return data;
  });

  app.post("/api/v1/products/:id/stock-adjustments", async (req, reply) => {
    requireAdmin(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid product id" });
    }
    const body = (req.body ?? {}) as { quantity?: unknown; note?: unknown };
    const quantity = typeof body.quantity === "number" && Number.isInteger(body.quantity) && body.quantity !== 0 ? body.quantity : null;
    if (quantity === null) {
      return reply.status(400).send({ error: "bad_request", message: "quantity (non-zero integer delta) is required" });
    }
    const tenantId = req.ctx.tenantId;
    const newQuantity = await withTenant(pool, tenantId, async (db) => {
      const product = await getProductById(db, tenantId, id);
      if (!product) return { notFound: true as const };
      const updated = await recordStockMovement(db, {
        tenantId,
        productId: id,
        delta: quantity,
        reason: "adjustment",
        note: typeof body.note === "string" ? body.note : null,
        createdBy: req.ctx.userId,
      });
      return { quantity: updated };
    });
    if ("notFound" in newQuantity && newQuantity.notFound) {
      return reply.status(404).send({ error: "not_found", message: "product not found" });
    }
    return { quantity: "quantity" in newQuantity ? newQuantity.quantity : null };
  });

  app.post("/api/v1/admin/purchase-orders/:id/receive", async (req, reply) => {
    requireWriter(req.ctx);
    const { id } = req.params as { id: string };
    if (!TenantId.safeParse(id).success) {
      return reply.status(400).send({ error: "bad_request", message: "invalid purchase order id" });
    }
    const tenantId = req.ctx.tenantId;
    const outcome = await withTenant(pool, tenantId, async (db) => {
      const po = await getPurchaseOrder(db, tenantId, id);
      if (!po) return { notFound: true as const };
      const products = await listProducts(db, tenantId);
      const bySku = new Map(products.map((p) => [p.sku, p]));
      const byId = new Map(products.map((p) => [p.id, p]));
      const rawLines = Array.isArray(po.lines) ? (po.lines as Array<Record<string, unknown>>) : [];
      const received: Array<{ sku: string; qty: number }> = [];
      const skipped: string[] = [];
      for (const line of rawLines) {
        const sku = typeof line.sku === "string" ? line.sku : "";
        const productId = typeof line.productId === "string" ? line.productId : "";
        const product = (productId ? byId.get(productId) : undefined) ?? (sku ? bySku.get(sku) : undefined);
        const qty = typeof line.qty === "number" && Number.isInteger(line.qty) && line.qty > 0 ? line.qty : null;
        if (!product || qty === null) {
          skipped.push(sku || productId || "unknown");
          continue;
        }
        await recordStockMovement(db, {
          tenantId,
          productId: product.id,
          delta: qty,
          reason: "purchase",
          referenceType: "purchase_order",
          referenceId: po.id,
          createdBy: req.ctx.userId,
        });
        received.push({ sku: product.sku, qty });
      }
      await recordAudit(db, {
        tenantId,
        actorId: req.ctx.userId,
        action: "purchase_order.received",
        entityType: "purchase_order",
        entityId: id,
        details: { received, skipped },
        ip: req.ip ?? null,
      });
      return { received, skipped };
    });
    if ("notFound" in outcome && outcome.notFound) {
      return reply.status(404).send({ error: "not_found", message: "purchase order not found" });
    }
    return outcome;
  });

  return app;
}

const isMain =
  process.argv[1] !== undefined &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  const app = buildApp();
  const port = Number(process.env.PORT ?? "3000");
  app
    .listen({ port, host: "0.0.0.0" })
    .then(() => {
      console.log(`server listening on :${port}`);
    })
    .catch((err) => {
      console.error(err);
      process.exitCode = 1;
    });
}

export {
  parseCsv,
  accountHealth,
  buyingGroup,
  auditCategory,
  auditSeverity,
  expectedCloseDate,
  totpCode,
  verifyTotp,
  base32Encode,
  base32Decode,
};
