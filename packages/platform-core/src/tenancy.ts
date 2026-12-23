import { z } from "zod";

export interface RequestContext {
  tenantId: string;
  userId: string | null;
  roles: string[];
  /** Token version for revocation checks (see users.token_version). */
  tokenVersion?: number;
}

export class AuthError extends Error {
  readonly statusCode = 401;

  constructor(message: string) {
    super(message);
    this.name = "AuthError";
  }
}

const TenantIdSchema = z.string().uuid();

type HeaderValue = string | string[] | undefined;

function first(value: HeaderValue): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/**
 * Resolve the request context from headers.
 * Dev-mode identity: x-tenant-id (required, uuid), x-user-id, x-user-roles (csv).
 * TODO: replace with JWT verification (claims: tenant_id, sub, roles) once the
 * auth provider is chosen; keep this as the fallback identity source.
 */
export function resolveContext(
  headers: Record<string, HeaderValue>,
): RequestContext {
  const tenantRaw = first(headers["x-tenant-id"]);
  if (!tenantRaw) throw new AuthError("missing x-tenant-id header");

  const parsed = TenantIdSchema.safeParse(tenantRaw);
  if (!parsed.success) throw new AuthError("invalid x-tenant-id header");

  const userId = first(headers["x-user-id"]) ?? null;
  const rolesRaw = first(headers["x-user-roles"]) ?? "";
  const roles = rolesRaw
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  return { tenantId: parsed.data, userId, roles };
}
