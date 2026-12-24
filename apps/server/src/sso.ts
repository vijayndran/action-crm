import { createHmac, createPublicKey, createVerify, timingSafeEqual } from "node:crypto";

/** OIDC SSO helpers: authorize URL, signed state, RS256 id_token verification.
 * Config via env: SSO_ISSUER_URL, SSO_CLIENT_ID, SSO_CLIENT_SECRET,
 * SSO_JWKS_URL (default {issuer}/.well-known/jwks.json),
 * SSO_REDIRECT_URI, SSO_DEFAULT_ROLE (default seller). */

export interface SsoConfig {
  issuer: string;
  clientId: string;
  clientSecret: string;
  jwksUrl: string;
  redirectUri: string;
  defaultRole: string;
}

export function ssoConfigFromEnv(baseUrl: string): SsoConfig | null {
  const issuer = (process.env.SSO_ISSUER_URL ?? "").trim().replace(/\/+$/, "");
  const clientId = (process.env.SSO_CLIENT_ID ?? "").trim();
  const clientSecret = process.env.SSO_CLIENT_SECRET ?? "";
  if (!issuer || !clientId || !clientSecret) return null;
  return {
    issuer,
    clientId,
    clientSecret,
    jwksUrl: (process.env.SSO_JWKS_URL ?? "").trim() || `${issuer}/.well-known/jwks.json`,
    redirectUri: (process.env.SSO_REDIRECT_URI ?? "").trim() || `${baseUrl}/api/v1/auth/sso/callback`,
    defaultRole: (process.env.SSO_DEFAULT_ROLE ?? "seller").trim() || "seller",
  };
}

function ssoStateSecret(): string {
  return `${process.env.JWT_SECRET ?? "dev-secret-change-me"}:sso-state`;
}

export interface SsoStatePayload {
  tenantId: string;
  nonce: string;
  exp: number;
}

export function signSsoState(payload: Omit<SsoStatePayload, "exp">, ttlSeconds = 600, nowSeconds = Math.floor(Date.now() / 1000)): string {
  const body = Buffer.from(JSON.stringify({ ...payload, exp: nowSeconds + ttlSeconds })).toString("base64url");
  const sig = createHmac("sha256", ssoStateSecret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function verifySsoState(state: string, nowSeconds = Math.floor(Date.now() / 1000)): SsoStatePayload | null {
  const [body, sig] = state.split(".");
  if (!body || !sig) return null;
  const expected = createHmac("sha256", ssoStateSecret()).update(body).digest();
  const given = Buffer.from(sig, "base64url");
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as SsoStatePayload;
    if (typeof payload.exp !== "number" || payload.exp <= nowSeconds) return null;
    if (typeof payload.tenantId !== "string" || typeof payload.nonce !== "string") return null;
    return payload;
  } catch {
    return null;
  }
}

export function buildAuthorizeUrl(config: SsoConfig, state: string, nonce: string): string {
  const params = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state,
    nonce,
  });
  return `${config.issuer}/authorize?${params.toString()}`;
}

export interface IdTokenClaims {
  sub: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
  nonce?: string;
  iss?: string;
  aud?: string | string[];
  exp?: number;
  iat?: number;
  roles?: unknown;
  [key: string]: unknown;
}

function decodePart(part: string): Record<string, unknown> {
  return JSON.parse(Buffer.from(part, "base64url").toString("utf8")) as Record<string, unknown>;
}

/**
 * Verify an RS256 id_token against a JWKS. Throws Error with a stable
 * message on any failure (bad signature, expired, wrong iss/aud/nonce).
 */
export function verifyIdTokenRs256(
  token: string,
  jwks: { keys?: Array<Record<string, unknown>> },
  opts: { issuer: string; audience: string; nonce?: string; nowSeconds?: number },
): IdTokenClaims {
  const parts = token.split(".");
  if (parts.length !== 3) throw new Error("malformed id_token");
  const [headerPart, payloadPart, sigPart] = parts as [string, string, string];
  const header = decodePart(headerPart);
  if (header.alg !== "RS256") throw new Error("unsupported id_token alg");
  const kid = typeof header.kid === "string" ? header.kid : null;
  const keys = jwks.keys ?? [];
  const jwk = kid ? keys.find((k) => k.kid === kid) : keys[0];
  if (!jwk) throw new Error("signing key not found in JWKS");
  const publicKey = createPublicKey({ key: jwk as never, format: "jwk" });
  const verifier = createVerify("RSA-SHA256");
  verifier.update(`${headerPart}.${payloadPart}`);
  if (!verifier.verify(publicKey, Buffer.from(sigPart, "base64url"))) {
    throw new Error("id_token signature verification failed");
  }
  const claims = decodePart(payloadPart) as IdTokenClaims;
  const now = opts.nowSeconds ?? Math.floor(Date.now() / 1000);
  if (typeof claims.exp !== "number" || claims.exp <= now) throw new Error("id_token expired");
  if (claims.iss !== opts.issuer) throw new Error("id_token issuer mismatch");
  const audOk = Array.isArray(claims.aud) ? claims.aud.includes(opts.audience) : claims.aud === opts.audience;
  if (!audOk) throw new Error("id_token audience mismatch");
  if (opts.nonce && claims.nonce !== opts.nonce) throw new Error("id_token nonce mismatch");
  if (typeof claims.sub !== "string" || !claims.sub) throw new Error("id_token missing sub");
  return claims;
}

const VALID_ROLES = ["admin", "approver", "seller", "viewer"];

/** Role mapping: IdP `roles` claim filtered to known roles, else default. */
export function rolesFromClaims(claims: IdTokenClaims, defaultRole: string): string[] {
  if (Array.isArray(claims.roles)) {
    const mapped = claims.roles.filter(
      (r): r is string => typeof r === "string" && VALID_ROLES.includes(r),
    );
    if (mapped.length > 0) return [...new Set(mapped)];
  }
  return [VALID_ROLES.includes(defaultRole) ? defaultRole : "seller"];
}
