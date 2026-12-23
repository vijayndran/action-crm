-- UAT seed: two tenants + entities (users are created by the UAT scripts with
-- scrypt hashes; see docs/UAT-PERSONAS.md §4). Idempotent.

INSERT INTO tenants (id, name) VALUES
  ('e1111111-1111-4111-8111-111111111111', 'UAT Tenant'),
  ('e2222222-2222-4222-8222-222222222222', 'Other Tenant UAT')
ON CONFLICT (id) DO NOTHING;

INSERT INTO entities (id, tenant_id, entity_type, name) VALUES
  ('c1111111-1111-4111-8111-111111111111', 'e1111111-1111-4111-8111-111111111111', 'account', 'UAT Co'),
  ('c2222222-2222-4222-8222-222222222222', 'e2222222-2222-4222-8222-222222222222', 'account', 'Other Co'),
  ('c3333333-3333-4333-8333-333333333333', 'e1111111-1111-4111-8111-111111111111', 'person', 'Jane UAT'),
  ('c4444444-4444-4444-8444-444444444444', 'e1111111-1111-4111-8111-111111111111', 'deal', 'UAT Deal')
ON CONFLICT (id) DO NOTHING;

INSERT INTO entity_fields (tenant_id, entity_id, field, value, source_id, confidence, model, prompt_version)
SELECT 'e1111111-1111-4111-8111-111111111111', 'c3333333-3333-4333-8333-333333333333', 'email', '"jane@uat.test"', 'uat-seed', 1, 'seed', 'v1'
WHERE NOT EXISTS (SELECT 1 FROM entity_fields WHERE entity_id = 'c3333333-3333-4333-8333-333333333333' AND field = 'email');

INSERT INTO entity_fields (tenant_id, entity_id, field, value, source_id, confidence, model, prompt_version)
SELECT 'e1111111-1111-4111-8111-111111111111', 'c4444444-4444-4444-8444-444444444444', 'stage', '"discovery"', 'uat-seed', 1, 'seed', 'v1'
WHERE NOT EXISTS (SELECT 1 FROM entity_fields WHERE entity_id = 'c4444444-4444-4444-8444-444444444444' AND field = 'stage');

INSERT INTO entity_fields (tenant_id, entity_id, field, value, source_id, confidence, model, prompt_version)
SELECT 'e1111111-1111-4111-8111-111111111111', 'c4444444-4444-4444-8444-444444444444', 'amountUsd', '75000', 'uat-seed', 1, 'seed', 'v1'
WHERE NOT EXISTS (SELECT 1 FROM entity_fields WHERE entity_id = 'c4444444-4444-4444-8444-444444444444' AND field = 'amountUsd');
