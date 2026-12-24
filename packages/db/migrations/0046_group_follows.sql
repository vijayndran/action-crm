-- 0046_group_follows.sql - chatter follows may point at groups as well as entities.

ALTER TABLE chatter_follows DROP CONSTRAINT IF EXISTS chatter_follows_record_id_fkey;
