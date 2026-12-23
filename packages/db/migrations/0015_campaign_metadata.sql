-- 0015_campaign_metadata.sql - campaign channel and creator.

ALTER TABLE campaigns ADD COLUMN channel text;
ALTER TABLE campaigns ADD COLUMN created_by uuid REFERENCES users(id) ON DELETE SET NULL;
