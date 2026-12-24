-- 0047_kb_views.sql - knowledge article view analytics (portal reads increment).

ALTER TABLE knowledge_articles ADD COLUMN view_count integer NOT NULL DEFAULT 0;
