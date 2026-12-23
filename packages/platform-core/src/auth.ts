import { SignJWT, jwtVerify } from "jose";
import { AuthError, type RequestContext } from "./tenancy.js";

function jwtSecret(): Uint8Array {
  const isProduction = process.env.NODE_ENV === "production";
  const secret = process.env.JWT_SECRET ?? (isProduction ? "" : "dev-secret-change-me");
  if (!secret || (isProduction && secret === "dev-secret-change-me")) {
    throw new Error("JWT_SECRET must be set to a strong value in production");
  }
  return new TextEncoder().encode(secret);
}

export interface AccessTokenClaims {
  tenantId: string;
  userId: string;
  roles: string[];
  /** Bumped on password change/reset; older tokens stop verifying. */
  tokenVersion?: number;
}

export async function signAccessToken(
  claims: AccessTokenClaims,
  expiresIn = "8h",
): Promise<string> {
  return new SignJWT({ tenantId: claims.tenantId, roles: claims.roles, ver: claims.tokenVersion ?? 0 })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(claims.userId)
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(jwtSecret());
}

/** Verify a bearer token; returns the request context or throws AuthError. */
export async function verifyAccessToken(
  token: string,
): Promise<RequestContext> {
  try {
    const { payload } = await jwtVerify(token, jwtSecret());
    const tenantId = payload.tenantId;
    if (typeof tenantId !== "string" || tenantId.length === 0) {
      throw new AuthError("invalid token");
    }
    return {
      tenantId,
      userId: payload.sub ?? null,
      roles: Array.isArray(payload.roles)
        ? (payload.roles as string[])
        : [],
      tokenVersion: typeof payload.ver === "number" ? payload.ver : 0,
    };
  } catch (err) {
    if (err instanceof AuthError) throw err;
    throw new AuthError("invalid or expired token");
  }
}

/** Extract the token from an Authorization header value, if present. */
export function bearerToken(
  header: string | string[] | undefined,
): string | null {
  const value = Array.isArray(header) ? header[0] : header;
  if (!value || !value.startsWith("Bearer ")) return null;
  const token = value.slice("Bearer ".length).trim();
  return token.length > 0 ? token : null;
}
