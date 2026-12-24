import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/** Portal (vendor/partner) token helpers: HS256 JWTs, separate from internal
 * user sessions (different secret namespace + server-side session rows). */

export interface PortalTokenClaims {
  sub: string;
  tenantId: string;
  kind: "vendor" | "partner";
  exp: number;
  iat: number;
}

export function portalTokenSecret(kind: "vendor" | "partner"): string {
  const base = process.env.JWT_SECRET ?? "dev-secret-change-me";
  return `${base}:${kind}-portal`;
}

function b64url(input: Buffer | string): string {
  return Buffer.from(input).toString("base64url");
}

export function signPortalToken(
  claims: { sub: string; tenantId: string; kind: "vendor" | "partner" },
  ttlSeconds = 8 * 3600,
  nowSeconds = Math.floor(Date.now() / 1000),
): string {
  const header = b64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = b64url(
    JSON.stringify({
      sub: claims.sub,
      tenantId: claims.tenantId,
      kind: claims.kind,
      iat: nowSeconds,
      exp: nowSeconds + ttlSeconds,
    }),
  );
  const sig = createHmac("sha256", portalTokenSecret(claims.kind))
    .update(`${header}.${payload}`)
    .digest("base64url");
  return `${header}.${payload}.${sig}`;
}

export function verifyPortalToken(
  token: string,
  kind: "vendor" | "partner",
  nowSeconds = Math.floor(Date.now() / 1000),
): PortalTokenClaims | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [header, payload, sig] = parts as [string, string, string];
  const expected = createHmac("sha256", portalTokenSecret(kind))
    .update(`${header}.${payload}`)
    .digest();
  const given = Buffer.from(sig, "base64url");
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  try {
    const claims = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as PortalTokenClaims;
    if (typeof claims.exp !== "number" || claims.exp <= nowSeconds) return null;
    if (claims.kind !== kind) return null;
    if (typeof claims.sub !== "string" || typeof claims.tenantId !== "string") return null;
    return claims;
  } catch {
    return null;
  }
}

export function hashPortalToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** Short-lived challenge token issued after password auth when TOTP MFA is
 * enabled; exchanged for a full session token via the /mfa endpoint. */
export function signPortalMfaToken(
  claims: { sub: string; tenantId: string; kind: "vendor" | "partner" },
  ttlSeconds = 300,
  nowSeconds = Math.floor(Date.now() / 1000),
): string {
  const header = b64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = b64url(
    JSON.stringify({
      sub: claims.sub,
      tenantId: claims.tenantId,
      kind: `${claims.kind}-mfa`,
      iat: nowSeconds,
      exp: nowSeconds + ttlSeconds,
    }),
  );
  const sig = createHmac("sha256", `${portalTokenSecret(claims.kind)}:mfa`)
    .update(`${header}.${payload}`)
    .digest("base64url");
  return `${header}.${payload}.${sig}`;
}

export function verifyPortalMfaToken(
  token: string,
  kind: "vendor" | "partner",
  nowSeconds = Math.floor(Date.now() / 1000),
): PortalTokenClaims | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [header, payload, sig] = parts as [string, string, string];
  const expected = createHmac("sha256", `${portalTokenSecret(kind)}:mfa`)
    .update(`${header}.${payload}`)
    .digest();
  const given = Buffer.from(sig, "base64url");
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  try {
    const claims = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as PortalTokenClaims;
    if (typeof claims.exp !== "number" || claims.exp <= nowSeconds) return null;
    if ((claims.kind as string) !== `${kind}-mfa`) return null;
    if (typeof claims.sub !== "string" || typeof claims.tenantId !== "string") return null;
    return claims;
  } catch {
    return null;
  }
}
