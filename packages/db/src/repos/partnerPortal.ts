import type { Queryable } from "../client.js";

export type PartnerStatus = "pending" | "active" | "suspended";
export type PartnerTier = "gold" | "silver" | "bronze";
export type PartnerDealStatus = "registered" | "approved" | "rejected";
export type PartnerMdfStatus = "pending" | "approved" | "paid" | "rejected";

export interface PartnerRecord {
  id: string;
  tenantId: string;
  companyName: string;
  contactName: string | null;
  email: string;
  tier: PartnerTier;
  status: PartnerStatus;
  emailVerified: boolean;
  totpEnabled: boolean;
  createdAt: string;
}

export interface PartnerSecurityRow extends PartnerRecord {
  passwordHash: string;
  totpSecret: string | null;
  totpLastStep: number | null;
  resetExpiresAt: string | null;
}

interface PartnerRow {
  id: string;
  tenant_id: string;
  company_name: string;
  contact_name: string | null;
  email: string;
  password_hash: string;
  tier: PartnerTier;
  status: PartnerStatus;
  email_verified: boolean;
  totp_secret: string | null;
  totp_enabled: boolean;
  totp_last_step: number | null;
  reset_expires_at: Date | null;
  created_at: Date;
}

function mapPartner(row: PartnerRow): PartnerRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    companyName: row.company_name,
    contactName: row.contact_name,
    email: row.email,
    tier: row.tier,
    status: row.status,
    emailVerified: row.email_verified,
    totpEnabled: row.totp_enabled,
    createdAt: row.created_at.toISOString(),
  };
}

function mapPartnerSecurity(row: PartnerRow): PartnerSecurityRow {
  return {
    ...mapPartner(row),
    passwordHash: row.password_hash,
    totpSecret: row.totp_secret,
    totpLastStep: row.totp_last_step,
    resetExpiresAt: row.reset_expires_at ? row.reset_expires_at.toISOString() : null,
  };
}

const PARTNER_COLUMNS =
  "id, tenant_id, company_name, contact_name, email, password_hash, tier, status, email_verified, totp_secret, totp_enabled, totp_last_step, reset_expires_at, created_at";

export async function createPartner(
  db: Queryable,
  input: {
    tenantId: string; companyName: string; contactName?: string | null;
    email: string; passwordHash: string; tier?: PartnerTier;
    verificationTokenHash?: string | null;
  },
): Promise<PartnerRecord | null> {
  const res = await db.query<PartnerRow>(
    `INSERT INTO partners
       (tenant_id, company_name, contact_name, email, password_hash, tier, email_verified, verification_token_hash)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     ON CONFLICT (tenant_id, email) DO NOTHING
     RETURNING ${PARTNER_COLUMNS}`,
    [
      input.tenantId, input.companyName, input.contactName ?? null,
      input.email, input.passwordHash, input.tier ?? "bronze",
      !input.verificationTokenHash, input.verificationTokenHash ?? null,
    ],
  );
  const row = res.rows[0];
  return row ? mapPartner(row) : null;
}

export async function findPartnerSecurityByEmail(
  db: Queryable,
  tenantId: string,
  email: string,
): Promise<PartnerSecurityRow | null> {
  const res = await db.query<PartnerRow>(
    `SELECT ${PARTNER_COLUMNS} FROM partners
     WHERE tenant_id = $1 AND lower(email) = lower($2)`,
    [tenantId, email],
  );
  const row = res.rows[0];
  return row ? mapPartnerSecurity(row) : null;
}

export async function findPartnerByTokenHash(
  db: Queryable,
  column: "reset_token_hash" | "verification_token_hash",
  tokenHash: string,
): Promise<PartnerSecurityRow | null> {
  const res = await db.query<PartnerRow>(
    `SELECT ${PARTNER_COLUMNS} FROM partners WHERE ${column} = $1 LIMIT 1`,
    [tokenHash],
  );
  const row = res.rows[0];
  return row ? mapPartnerSecurity(row) : null;
}

export async function updatePartnerSecurity(
  db: Queryable,
  tenantId: string,
  id: string,
  patch: {
    passwordHash?: string;
    emailVerified?: boolean;
    verificationTokenHash?: string | null;
    resetTokenHash?: string | null;
    resetExpiresAt?: Date | null;
    totpSecret?: string | null;
    totpEnabled?: boolean;
    totpLastStep?: number | null;
  },
): Promise<PartnerRecord | null> {
  const res = await db.query<PartnerRow>(
    `UPDATE partners SET
       password_hash = COALESCE($3, password_hash),
       email_verified = COALESCE($4, email_verified),
       verification_token_hash = CASE WHEN $5 THEN $6 ELSE verification_token_hash END,
       reset_token_hash = CASE WHEN $7 THEN $8 ELSE reset_token_hash END,
       reset_expires_at = CASE WHEN $9 THEN $10::timestamptz ELSE reset_expires_at END,
       totp_secret = CASE WHEN $11 THEN $12 ELSE totp_secret END,
       totp_enabled = COALESCE($13, totp_enabled),
       totp_last_step = CASE WHEN $14 THEN $15 ELSE totp_last_step END
     WHERE tenant_id = $1 AND id = $2
     RETURNING ${PARTNER_COLUMNS}`,
    [
      tenantId,
      id,
      patch.passwordHash ?? null,
      patch.emailVerified ?? null,
      patch.verificationTokenHash !== undefined,
      patch.verificationTokenHash ?? null,
      patch.resetTokenHash !== undefined,
      patch.resetTokenHash ?? null,
      patch.resetExpiresAt !== undefined,
      patch.resetExpiresAt ? patch.resetExpiresAt.toISOString() : null,
      patch.totpSecret !== undefined,
      patch.totpSecret ?? null,
      patch.totpEnabled ?? null,
      patch.totpLastStep !== undefined,
      patch.totpLastStep ?? null,
    ],
  );
  const row = res.rows[0];
  return row ? mapPartner(row) : null;
}

export async function findPartnerByEmail(
  db: Queryable,
  tenantId: string,
  email: string,
): Promise<(PartnerRecord & { passwordHash: string }) | null> {
  const res = await db.query<PartnerRow>(
    `SELECT ${PARTNER_COLUMNS} FROM partners
     WHERE tenant_id = $1 AND lower(email) = lower($2)`,
    [tenantId, email],
  );
  const row = res.rows[0];
  return row ? { ...mapPartner(row), passwordHash: row.password_hash } : null;
}

export async function getPartner(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<PartnerRecord | null> {
  const res = await db.query<PartnerRow>(
    `SELECT ${PARTNER_COLUMNS} FROM partners WHERE tenant_id = $1 AND id = $2`,
    [tenantId, id],
  );
  const row = res.rows[0];
  return row ? mapPartner(row) : null;
}

export async function createPartnerSession(
  db: Queryable,
  input: { tenantId: string; partnerId: string; tokenHash: string; expiresAt: Date },
): Promise<void> {
  await db.query(
    `INSERT INTO partner_sessions (tenant_id, partner_id, token_hash, expires_at)
     VALUES ($1, $2, $3, $4::timestamptz)`,
    [input.tenantId, input.partnerId, input.tokenHash, input.expiresAt.toISOString()],
  );
}

export async function findPartnerSession(
  db: Queryable,
  tenantId: string,
  tokenHash: string,
): Promise<{ partnerId: string; expiresAt: string } | null> {
  const res = await db.query<{ partner_id: string; expires_at: Date }>(
    `SELECT partner_id, expires_at FROM partner_sessions
     WHERE tenant_id = $1 AND token_hash = $2`,
    [tenantId, tokenHash],
  );
  const row = res.rows[0];
  return row ? { partnerId: row.partner_id, expiresAt: row.expires_at.toISOString() } : null;
}

export async function deletePartnerSession(
  db: Queryable,
  tenantId: string,
  tokenHash: string,
): Promise<void> {
  await db.query("DELETE FROM partner_sessions WHERE tenant_id = $1 AND token_hash = $2", [
    tenantId,
    tokenHash,
  ]);
}

export interface PartnerDealRecord {
  id: string;
  tenantId: string;
  partnerId: string;
  dealName: string;
  accountName: string | null;
  expectedAmountUsd: number;
  stage: string | null;
  status: PartnerDealStatus;
  crmDealId: string | null;
  registeredAt: string;
}

interface PartnerDealRow {
  id: string;
  tenant_id: string;
  partner_id: string;
  deal_name: string;
  account_name: string | null;
  expected_amount_usd: string | number;
  stage: string | null;
  status: PartnerDealStatus;
  crm_deal_id: string | null;
  registered_at: Date;
}

function mapPartnerDeal(row: PartnerDealRow): PartnerDealRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    partnerId: row.partner_id,
    dealName: row.deal_name,
    accountName: row.account_name,
    expectedAmountUsd: Number(row.expected_amount_usd),
    stage: row.stage,
    status: row.status,
    crmDealId: row.crm_deal_id,
    registeredAt: row.registered_at.toISOString(),
  };
}

const PARTNER_DEAL_COLUMNS =
  "id, tenant_id, partner_id, deal_name, account_name, expected_amount_usd, stage, status, crm_deal_id, registered_at";

export async function createPartnerDeal(
  db: Queryable,
  input: {
    tenantId: string; partnerId: string; dealName: string;
    accountName?: string | null; expectedAmountUsd: number; stage?: string | null;
  },
): Promise<PartnerDealRecord> {
  const res = await db.query<PartnerDealRow>(
    `INSERT INTO partner_deals
       (tenant_id, partner_id, deal_name, account_name, expected_amount_usd, stage)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING ${PARTNER_DEAL_COLUMNS}`,
    [
      input.tenantId, input.partnerId, input.dealName,
      input.accountName ?? null, input.expectedAmountUsd, input.stage ?? null,
    ],
  );
  const row = res.rows[0];
  if (!row) throw new Error("createPartnerDeal: no row returned");
  return mapPartnerDeal(row);
}

export async function listPartnerDeals(
  db: Queryable,
  tenantId: string,
  partnerId?: string | null,
): Promise<PartnerDealRecord[]> {
  const res = partnerId
    ? await db.query<PartnerDealRow>(
        `SELECT ${PARTNER_DEAL_COLUMNS} FROM partner_deals
         WHERE tenant_id = $1 AND partner_id = $2 ORDER BY registered_at DESC`,
        [tenantId, partnerId],
      )
    : await db.query<PartnerDealRow>(
        `SELECT ${PARTNER_DEAL_COLUMNS} FROM partner_deals
         WHERE tenant_id = $1 ORDER BY registered_at DESC`,
        [tenantId],
      );
  return res.rows.map(mapPartnerDeal);
}

export async function getPartnerDeal(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<PartnerDealRecord | null> {
  const res = await db.query<PartnerDealRow>(
    `SELECT ${PARTNER_DEAL_COLUMNS} FROM partner_deals WHERE tenant_id = $1 AND id = $2`,
    [tenantId, id],
  );
  const row = res.rows[0];
  return row ? mapPartnerDeal(row) : null;
}

export async function decidePartnerDeal(
  db: Queryable,
  tenantId: string,
  id: string,
  patch: { status: "approved" | "rejected"; crmDealId?: string | null },
): Promise<PartnerDealRecord | null> {
  const res = await db.query<PartnerDealRow>(
    `UPDATE partner_deals SET
       status = $3,
       crm_deal_id = COALESCE($4, crm_deal_id),
       decided_at = now()
     WHERE tenant_id = $1 AND id = $2 AND status = 'registered'
     RETURNING ${PARTNER_DEAL_COLUMNS}`,
    [tenantId, id, patch.status, patch.crmDealId ?? null],
  );
  const row = res.rows[0];
  return row ? mapPartnerDeal(row) : null;
}

export interface PartnerMdfRecord {
  id: string;
  tenantId: string;
  partnerId: string;
  amountUsd: number;
  purpose: string;
  status: PartnerMdfStatus;
  createdAt: string;
}

interface PartnerMdfRow {
  id: string;
  tenant_id: string;
  partner_id: string;
  amount_usd: string | number;
  purpose: string;
  status: PartnerMdfStatus;
  created_at: Date;
}

function mapMdf(row: PartnerMdfRow): PartnerMdfRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    partnerId: row.partner_id,
    amountUsd: Number(row.amount_usd),
    purpose: row.purpose,
    status: row.status,
    createdAt: row.created_at.toISOString(),
  };
}

const MDF_COLUMNS = "id, tenant_id, partner_id, amount_usd, purpose, status, created_at";

export async function createPartnerMdf(
  db: Queryable,
  input: { tenantId: string; partnerId: string; amountUsd: number; purpose: string },
): Promise<PartnerMdfRecord> {
  const res = await db.query<PartnerMdfRow>(
    `INSERT INTO partner_mdf (tenant_id, partner_id, amount_usd, purpose)
     VALUES ($1, $2, $3, $4)
     RETURNING ${MDF_COLUMNS}`,
    [input.tenantId, input.partnerId, input.amountUsd, input.purpose],
  );
  const row = res.rows[0];
  if (!row) throw new Error("createPartnerMdf: no row returned");
  return mapMdf(row);
}

export async function listPartnerMdf(
  db: Queryable,
  tenantId: string,
  partnerId?: string | null,
): Promise<PartnerMdfRecord[]> {
  const res = partnerId
    ? await db.query<PartnerMdfRow>(
        `SELECT ${MDF_COLUMNS} FROM partner_mdf
         WHERE tenant_id = $1 AND partner_id = $2 ORDER BY created_at DESC`,
        [tenantId, partnerId],
      )
    : await db.query<PartnerMdfRow>(
        `SELECT ${MDF_COLUMNS} FROM partner_mdf
         WHERE tenant_id = $1 ORDER BY created_at DESC`,
        [tenantId],
      );
  return res.rows.map(mapMdf);
}

export async function getPartnerMdf(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<PartnerMdfRecord | null> {
  const res = await db.query<PartnerMdfRow>(
    `SELECT ${MDF_COLUMNS} FROM partner_mdf WHERE tenant_id = $1 AND id = $2`,
    [tenantId, id],
  );
  const row = res.rows[0];
  return row ? mapMdf(row) : null;
}

export async function setPartnerMdfStatus(
  db: Queryable,
  tenantId: string,
  id: string,
  status: PartnerMdfStatus,
): Promise<PartnerMdfRecord | null> {
  const res = await db.query<PartnerMdfRow>(
    `UPDATE partner_mdf SET status = $3, decided_at = now()
     WHERE tenant_id = $1 AND id = $2
     RETURNING ${MDF_COLUMNS}`,
    [tenantId, id, status],
  );
  const row = res.rows[0];
  return row ? mapMdf(row) : null;
}
