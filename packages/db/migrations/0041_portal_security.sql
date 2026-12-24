-- 0041_portal_security.sql - vendor/partner email verification, password reset, TOTP MFA; catalog price approvals.

ALTER TABLE vendor_users ADD COLUMN email_verified boolean NOT NULL DEFAULT true;
ALTER TABLE vendor_users ADD COLUMN verification_token_hash text;
ALTER TABLE vendor_users ADD COLUMN reset_token_hash text;
ALTER TABLE vendor_users ADD COLUMN reset_expires_at timestamptz;
ALTER TABLE vendor_users ADD COLUMN totp_secret text;
ALTER TABLE vendor_users ADD COLUMN totp_enabled boolean NOT NULL DEFAULT false;
ALTER TABLE vendor_users ADD COLUMN totp_last_step integer;

ALTER TABLE partners ADD COLUMN email_verified boolean NOT NULL DEFAULT true;
ALTER TABLE partners ADD COLUMN verification_token_hash text;
ALTER TABLE partners ADD COLUMN reset_token_hash text;
ALTER TABLE partners ADD COLUMN reset_expires_at timestamptz;
ALTER TABLE partners ADD COLUMN totp_secret text;
ALTER TABLE partners ADD COLUMN totp_enabled boolean NOT NULL DEFAULT false;
ALTER TABLE partners ADD COLUMN totp_last_step integer;

ALTER TABLE vendor_catalog_products ADD COLUMN pending_price_usd numeric(14,2);
ALTER TABLE vendor_catalog_products ADD COLUMN pending_price_by text;
ALTER TABLE vendor_catalog_products ADD COLUMN pending_at timestamptz;
