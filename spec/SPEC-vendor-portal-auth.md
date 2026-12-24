# Spec: vendor-portal-auth — V1

## Objective
Vendor-facing authentication: vendors can register, log in, and maintain a session. Vendor accounts are tenant-scoped and linked to a vendor record. Authenticated vendors can access vendor portal modules (invoices, POs, catalog). Part of the vendor portal family; depends on portal-shared.

## Tech Stack
- PostgreSQL, TypeScript/Node, Vitest (existing stack)
- JWT-based vendor sessions (separate from internal user sessions)
- Password hashing (bcrypt/argon2 — reuse existing password utilities)
- Vendor registration with email verification placeholder (deferred)

## Commands
```
Build:   pnpm turbo run build
Typecheck: pnpm turbo run typecheck
Test:    pnpm turbo run test
Dev:     pnpm --filter @engine/server dev
```

## Project Structure
```
packages/db/migrations/0037_vendor_portal.sql              # vendor_users, vendor_sessions tables
packages/db/src/repos/vendorAuth.ts                        # vendor user CRUD + session
apps/server/src/vendorAuth.ts                              # POST /api/v1/vendor/auth/* handlers
apps/server/src/pages.ts                                   # vendor login/register HTML pages
apps/server/src/index.ts                                   # wire vendor auth routes + auth middleware
spec/SPEC-vendor-portal-auth.md                            # this file
```

## Code Style
- Vendor user table: id, tenant_id, email (unique per tenant), password_hash, company_name, contact_name, role, status (pending/active/suspended), created_at
- Vendor session table: id, vendor_user_id, token_hash, expires_at, created_at
- Registration: hash password, create vendor_user with status "pending" (or "active" if email verification deferred)
- Login: verify password, create session, return JWT
- Middleware: `verifyVendorToken` checks JWT + session validity + tenant match
- RLS on vendor tables; tenant_id enforced

Example:
```ts
app.post("/api/v1/vendor/auth/register", async (req, reply) => {
  const tenantId = await resolvePortalTenant(req);
  // hash password, create vendor_user, return vendor id (no token yet)
});
app.post("/api/v1/vendor/auth/login", async (req, reply) => {
  // verify password, create session, sign JWT, return token
});
```

## Testing Strategy
- Vitest
- Unit: password hashing/comparison; JWT sign/verify; session expiry
- Integration: register → login → access protected endpoint → logout (session invalid)
- Duplicate email registration → 400; wrong password → 401; expired token → 401
- Tenant isolation: vendor from tenant A cannot access tenant B's data

## Boundaries
- **Always:** Hash passwords (never store plaintext); validate email format; tenant-isolate all vendor queries; check session on protected routes
- **Ask first:** Email verification on registration; SSO/SAML for vendors; MFA
- **Never:** Store plaintext passwords; allow vendor to bypass tenant isolation; reuse internal user session cookies for vendor routes

## Success Criteria
1. Vendor can register (email, password, company name, contact name)
2. Vendor can log in and receive a JWT
3. Vendor can access protected vendor endpoints with JWT
4. Invalid credentials → 401; expired token → 401
5. Tenant isolation enforced
6. All existing tests pass

## Out of Scope (Deferred)
- Email verification on registration
- Password reset flow
- SSO/SAML/OIDC
- MFA

## Open Questions (resolved)
Vendor auth is separate from internal CRM user auth (different tables, different JWT secret).