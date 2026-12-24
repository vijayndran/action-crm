import { generateKeyPairSync, createSign } from "node:crypto";
import { describe, expect, it } from "vitest";
import { scoreLead, rankNextBestAction } from "./einstein.js";
import { hashPortalToken, signPortalToken, verifyPortalToken } from "./portalAuth.js";
import { buildAuthorizeUrl, rolesFromClaims, signSsoState, ssoConfigFromEnv, verifyIdTokenRs256, verifySsoState } from "./sso.js";

describe("portal tokens", () => {
  it("sign/verify round-trips and rejects tamper, expiry, wrong kind", () => {
    const now = 1_700_000_000;
    const token = signPortalToken({ sub: "v1", tenantId: "t1", kind: "vendor" }, 3600, now);
    const claims = verifyPortalToken(token, "vendor", now + 10);
    expect(claims?.sub).toBe("v1");
    expect(claims?.tenantId).toBe("t1");
    expect(verifyPortalToken(token, "partner", now + 10)).toBeNull();
    expect(verifyPortalToken(token, "vendor", now + 7200)).toBeNull();
    expect(verifyPortalToken(token.slice(0, -2) + "aa", "vendor", now + 10)).toBeNull();
    expect(hashPortalToken(token)).toHaveLength(64);
    expect(hashPortalToken(token)).not.toBe(token);
  });
});

describe("einstein lead scoring", () => {
  it("strong lead scores high with explainable factors", () => {
    const { score, factors } = scoreLead({
      companySize: 1500,
      industry: "SaaS",
      source: "referral",
      email: "jane@acme.com",
      activitiesLast14d: 4,
      daysSinceReply: 1,
      hasChampion: true,
    });
    expect(score).toBeGreaterThanOrEqual(85);
    expect(score).toBeLessThanOrEqual(100);
    expect(factors.length).toBeGreaterThan(3);
    for (const f of factors) expect(typeof f.points).toBe("number");
  });

  it("weak lead scores low; clamp keeps bounds", () => {
    const { score } = scoreLead({
      companySize: 3,
      source: "purchased list",
      email: "x@gmail.com",
      activitiesLast14d: 0,
      daysSinceReply: 60,
    });
    expect(score).toBeLessThanOrEqual(30);
    expect(score).toBeGreaterThanOrEqual(0);
  });

  it("next best action delegates to the intelligence ranker", () => {
    const result = rankNextBestAction({
      stage: "discovery",
      amountUsd: 20000,
      daysSinceReply: 10,
      competitorMentioned: false,
      hasChampion: false,
      quoteSent: false,
    });
    expect(result).not.toBeNull();
    expect(["follow_up", "book_meeting"]).toContain(result!.actionType);
    expect(result!.score).toBeGreaterThan(0);
    expect(result!.candidates.length).toBeGreaterThan(0);
  });
});

describe("sso helpers", () => {
  it("state sign/verify round-trips and expires", () => {
    const now = 1_700_000_000;
    const state = signSsoState({ tenantId: "t1", nonce: "n-1" }, 600, now);
    expect(verifySsoState(state, now + 10)?.tenantId).toBe("t1");
    expect(verifySsoState(state, now + 601)).toBeNull();
    expect(verifySsoState(state.slice(0, -3) + "aaa", now + 10)).toBeNull();
  });

  it("authorize URL carries client, redirect, state, nonce", () => {
    const url = buildAuthorizeUrl(
      { issuer: "https://idp.example.com", clientId: "crm", clientSecret: "s", jwksUrl: "https://idp.example.com/jwks", redirectUri: "http://localhost:3000/cb", defaultRole: "seller" },
      "STATE",
      "NONCE",
    );
    expect(url.startsWith("https://idp.example.com/authorize?")).toBe(true);
    expect(url).toContain("client_id=crm");
    expect(url).toContain("state=STATE");
    expect(url).toContain("nonce=NONCE");
  });

  it("config is null unless issuer/client/secret set", () => {
    const saved = { ...process.env };
    delete process.env.SSO_ISSUER_URL;
    delete process.env.SSO_CLIENT_ID;
    delete process.env.SSO_CLIENT_SECRET;
    expect(ssoConfigFromEnv("http://localhost:3000")).toBeNull();
    process.env.SSO_ISSUER_URL = "https://idp.example.com/";
    process.env.SSO_CLIENT_ID = "crm";
    process.env.SSO_CLIENT_SECRET = "shh";
    const cfg = ssoConfigFromEnv("http://localhost:3000");
    expect(cfg?.issuer).toBe("https://idp.example.com");
    expect(cfg?.jwksUrl).toBe("https://idp.example.com/.well-known/jwks.json");
    expect(cfg?.redirectUri).toBe("http://localhost:3000/api/v1/auth/sso/callback");
    for (const k of ["SSO_ISSUER_URL", "SSO_CLIENT_ID", "SSO_CLIENT_SECRET"]) {
      if (saved[k] === undefined) delete process.env[k];
      else process.env[k] = saved[k];
    }
  });

  it("verifies RS256 id_tokens and rejects tampered/expired/wrong-aud tokens", () => {
    const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
    const jwk = publicKey.export({ format: "jwk" }) as Record<string, unknown>;
    jwk.kid = "test-key";
    const b64 = (o: unknown) => Buffer.from(JSON.stringify(o)).toString("base64url");
    const sign = (payload: Record<string, unknown>) => {
      const data = `${b64({ alg: "RS256", kid: "test-key", typ: "JWT" })}.${b64(payload)}`;
      const signer = createSign("RSA-SHA256");
      signer.update(data);
      return `${data}.${signer.sign(privateKey).toString("base64url")}`;
    };
    const now = 1_700_000_000;
    const good = sign({
      sub: "user-1",
      email: "jane@example.com",
      iss: "https://idp.example.com",
      aud: "crm",
      nonce: "n-9",
      exp: now + 600,
      iat: now,
    });
    const claims = verifyIdTokenRs256(good, { keys: [jwk] }, { issuer: "https://idp.example.com", audience: "crm", nonce: "n-9", nowSeconds: now });
    expect(claims.email).toBe("jane@example.com");
    expect(() => verifyIdTokenRs256(good, { keys: [jwk] }, { issuer: "https://idp.example.com", audience: "crm", nonce: "other", nowSeconds: now })).toThrow(/nonce/);
    expect(() => verifyIdTokenRs256(good.slice(0, -4) + "AAAA", { keys: [jwk] }, { issuer: "https://idp.example.com", audience: "crm", nowSeconds: now })).toThrow(/signature/);
    const expired = sign({ sub: "u", iss: "https://idp.example.com", aud: "crm", exp: now - 10 });
    expect(() => verifyIdTokenRs256(expired, { keys: [jwk] }, { issuer: "https://idp.example.com", audience: "crm", nowSeconds: now })).toThrow(/expired/);
  });

  it("maps IdP roles claim to known roles with fallback", () => {
    expect(rolesFromClaims({ sub: "u", roles: ["admin", "bogus", "seller"] }, "seller")).toEqual(["admin", "seller"]);
    expect(rolesFromClaims({ sub: "u" }, "approver")).toEqual(["approver"]);
    expect(rolesFromClaims({ sub: "u" }, "superuser")).toEqual(["seller"]);
  });
});
