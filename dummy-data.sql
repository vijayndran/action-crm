-- Dummy data for browser tests (demo tenant + a second tenant for isolation checks).
INSERT INTO tenants (id, name) VALUES
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'Other Tenant')
ON CONFLICT (id) DO NOTHING;

INSERT INTO entities (id, tenant_id, entity_type, name) VALUES
  ('a1111111-1111-4111-8111-111111111111', '9dffe006-7a35-4e08-9ce8-cb78a615fc4d', 'account', 'Northwind Traders'),
  ('a2222222-2222-4222-8222-222222222222', '9dffe006-7a35-4e08-9ce8-cb78a615fc4d', 'account', 'Contoso Retail'),
  ('a3333333-3333-4333-8333-333333333333', '9dffe006-7a35-4e08-9ce8-cb78a615fc4d', 'account', 'Fabrikam Labs'),
  ('a4444444-4444-4444-8444-444444444444', '9dffe006-7a35-4e08-9ce8-cb78a615fc4d', 'person', 'Jane Doe'),
  ('a5555555-5555-4555-8555-555555555555', '9dffe006-7a35-4e08-9ce8-cb78a615fc4d', 'deal', 'Acme expansion'),
  ('a6666666-6666-4666-8666-666666666666', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'account', 'Secret Corp')
ON CONFLICT (id) DO NOTHING;

INSERT INTO entity_fields (tenant_id, entity_id, field, value, source_id, confidence, model, prompt_version)
SELECT '9dffe006-7a35-4e08-9ce8-cb78a615fc4d', 'a4444444-4444-4444-8444-444444444444', 'email', '"jane@acme.com"', 'seed', 1, 'seed', 'v1'
WHERE NOT EXISTS (SELECT 1 FROM entity_fields WHERE entity_id = 'a4444444-4444-4444-8444-444444444444' AND field = 'email');

INSERT INTO entity_fields (tenant_id, entity_id, field, value, source_id, confidence, model, prompt_version)
SELECT '9dffe006-7a35-4e08-9ce8-cb78a615fc4d', 'a5555555-5555-4555-8555-555555555555', 'stage', '"discovery"', 'seed', 1, 'seed', 'v1'
WHERE NOT EXISTS (SELECT 1 FROM entity_fields WHERE entity_id = 'a5555555-5555-4555-8555-555555555555' AND field = 'stage');

INSERT INTO entity_fields (tenant_id, entity_id, field, value, source_id, confidence, model, prompt_version)
SELECT '9dffe006-7a35-4e08-9ce8-cb78a615fc4d', 'a5555555-5555-4555-8555-555555555555', 'amountUsd', '24000', 'seed', 1, 'seed', 'v1'
WHERE NOT EXISTS (SELECT 1 FROM entity_fields WHERE entity_id = 'a5555555-5555-4555-8555-555555555555' AND field = 'amountUsd');

INSERT INTO entity_fields (tenant_id, entity_id, field, value, source_id, confidence, model, prompt_version)
SELECT '9dffe006-7a35-4e08-9ce8-cb78a615fc4d', 'a5555555-5555-4555-8555-555555555555', 'daysSinceReply', '9', 'seed', 1, 'seed', 'v1'
WHERE NOT EXISTS (SELECT 1 FROM entity_fields WHERE entity_id = 'a5555555-5555-4555-8555-555555555555' AND field = 'daysSinceReply');

INSERT INTO entity_fields (tenant_id, entity_id, field, value, source_id, confidence, model, prompt_version)
SELECT '9dffe006-7a35-4e08-9ce8-cb78a615fc4d', 'a5555555-5555-4555-8555-555555555555', 'competitorMentioned', 'true', 'seed', 1, 'seed', 'v1'
WHERE NOT EXISTS (SELECT 1 FROM entity_fields WHERE entity_id = 'a5555555-5555-4555-8555-555555555555' AND field = 'competitorMentioned');

INSERT INTO entity_fields (tenant_id, entity_id, field, value, source_id, confidence, model, prompt_version)
SELECT '9dffe006-7a35-4e08-9ce8-cb78a615fc4d', 'a5555555-5555-4555-8555-555555555555', 'hasChampion', 'false', 'seed', 1, 'seed', 'v1'
WHERE NOT EXISTS (SELECT 1 FROM entity_fields WHERE entity_id = 'a5555555-5555-4555-8555-555555555555' AND field = 'hasChampion');

INSERT INTO entity_fields (tenant_id, entity_id, field, value, source_id, confidence, model, prompt_version)
SELECT '9dffe006-7a35-4e08-9ce8-cb78a615fc4d', 'a5555555-5555-4555-8555-555555555555', 'quoteSent', 'false', 'seed', 1, 'seed', 'v1'
WHERE NOT EXISTS (SELECT 1 FROM entity_fields WHERE entity_id = 'a5555555-5555-4555-8555-555555555555' AND field = 'quoteSent');

INSERT INTO entity_fields (tenant_id, entity_id, field, value, source_id, confidence, model, prompt_version)
SELECT '9dffe006-7a35-4e08-9ce8-cb78a615fc4d', 'a5555555-5555-4555-8555-555555555555', 'contactEmail', '"jane@acme.com"', 'seed', 1, 'seed', 'v1'
WHERE NOT EXISTS (SELECT 1 FROM entity_fields WHERE entity_id = 'a5555555-5555-4555-8555-555555555555' AND field = 'contactEmail');

-- Record linking (accountId fields) + a demo activity for the timeline.
INSERT INTO entity_fields (tenant_id, entity_id, field, value, source_id, confidence, model, prompt_version)
SELECT '9dffe006-7a35-4e08-9ce8-cb78a615fc4d', 'a4444444-4444-4444-8444-444444444444', 'accountId', '"62d0d3cd-5de5-43be-824b-02e924382711"', 'seed', 1, 'seed', 'v1'
WHERE NOT EXISTS (SELECT 1 FROM entity_fields WHERE entity_id = 'a4444444-4444-4444-8444-444444444444' AND field = 'accountId');

INSERT INTO entity_fields (tenant_id, entity_id, field, value, source_id, confidence, model, prompt_version)
SELECT '9dffe006-7a35-4e08-9ce8-cb78a615fc4d', 'a5555555-5555-4555-8555-555555555555', 'accountId', '"62d0d3cd-5de5-43be-824b-02e924382711"', 'seed', 1, 'seed', 'v1'
WHERE NOT EXISTS (SELECT 1 FROM entity_fields WHERE entity_id = 'a5555555-5555-4555-8555-555555555555' AND field = 'accountId');

INSERT INTO entities (id, tenant_id, entity_type, name) VALUES
  ('a7777777-7777-4777-8777-777777777777', '9dffe006-7a35-4e08-9ce8-cb78a615fc4d', 'activity', 'Intro email from Jane Doe')
ON CONFLICT (id) DO NOTHING;

INSERT INTO entity_fields (tenant_id, entity_id, field, value, source_id, confidence, model, prompt_version)
SELECT '9dffe006-7a35-4e08-9ce8-cb78a615fc4d', 'a7777777-7777-4777-8777-777777777777', 'subject', '"Intro email from Jane Doe"', 'seed', 1, 'seed', 'v1'
WHERE NOT EXISTS (SELECT 1 FROM entity_fields WHERE entity_id = 'a7777777-7777-4777-7777-777777777777' AND field = 'subject');

INSERT INTO entity_fields (tenant_id, entity_id, field, value, source_id, confidence, model, prompt_version)
SELECT '9dffe006-7a35-4e08-9ce8-cb78a615fc4d', 'a7777777-7777-4777-7777-777777777777', 'receivedAt', '"2026-01-05T09:00:00.000Z"', 'seed', 1, 'seed', 'v1'
WHERE NOT EXISTS (SELECT 1 FROM entity_fields WHERE entity_id = 'a7777777-7777-4777-7777-777777777777' AND field = 'receivedAt');

INSERT INTO entity_fields (tenant_id, entity_id, field, value, source_id, confidence, model, prompt_version)
SELECT '9dffe006-7a35-4e08-9ce8-cb78a615fc4d', 'a7777777-7777-4777-7777-777777777777', 'accountId', '"62d0d3cd-5de5-43be-824b-02e924382711"', 'seed', 1, 'seed', 'v1'
WHERE NOT EXISTS (SELECT 1 FROM entity_fields WHERE entity_id = 'a7777777-7777-4777-7777-777777777777' AND field = 'accountId');

-- Demo catalog (demo tenant).
INSERT INTO products (tenant_id, sku, name, unit_price_usd) VALUES
  ('9dffe006-7a35-4e08-9ce8-cb78a615fc4d', 'ADRONE-X4', 'AeroSpan X4 Survey Drone', 8999),
  ('9dffe006-7a35-4e08-9ce8-cb78a615fc4d', 'DOCK-01', 'Dock-in-a-Box Station', 45000),
  ('9dffe006-7a35-4e08-9ce8-cb78a615fc4d', 'FLEET-YR', 'Fleet License (year)', 4800)
ON CONFLICT (tenant_id, sku) DO NOTHING;

-- AeroSpan UAV catalog (UAV tenant).
INSERT INTO products (tenant_id, sku, name, unit_price_usd) VALUES
  ('a0a0a0a0-a0a0-4a0a-8a0a-a0a0a0a0a0a0', 'ADRONE-X4', 'AeroSpan X4 Survey Drone', 8999),
  ('a0a0a0a0-a0a0-4a0a-8a0a-a0a0a0a0a0a0', 'ADRONE-MINI', 'AeroSpan Mini Scout', 2499),
  ('a0a0a0a0-a0a0-4a0a-8a0a-a0a0a0a0a0a0', 'DOCK-01', 'Dock-in-a-Box Station', 45000),
  ('a0a0a0a0-a0a0-4a0a-8a0a-a0a0a0a0a0a0', 'THERMAL-1', 'Thermal Payload', 6200),
  ('a0a0a0a0-a0a0-4a0a-8a0a-a0a0a0a0a0a0', 'SPRAY-9', 'Spraying System', 18500),
  ('a0a0a0a0-a0a0-4a0a-8a0a-a0a0a0a0a0a0', 'FLEET-YR', 'Fleet License (year)', 4800)
ON CONFLICT (tenant_id, sku) DO NOTHING;
