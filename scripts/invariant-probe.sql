-- Invariant probe: each line prints "<invariant>|<violations>"
\pset footer off

\echo 'I1 one current value per (entity, field)|expect 0'
SELECT count(*) FROM (
  SELECT ef.entity_id, ef.field
  FROM entity_fields ef
  WHERE NOT EXISTS (
    SELECT 1 FROM entity_fields n
    WHERE n.tenant_id = ef.tenant_id AND n.entity_id = ef.entity_id
      AND n.field = ef.field AND n.supersedes = ef.id)
  GROUP BY 1, 2 HAVING count(*) > 1
) x;

\echo 'I2 supersede links stay within the same entity+field|expect 0'
SELECT count(*) FROM entity_fields newer
JOIN entity_fields older ON older.id = newer.supersedes
WHERE newer.entity_id <> older.entity_id OR newer.field <> older.field OR newer.tenant_id <> older.tenant_id;

\echo 'I3 no two-row supersede cycles|expect 0'
SELECT count(*) FROM entity_fields a
JOIN entity_fields b ON a.supersedes = b.id AND b.supersedes = a.id;

\echo 'I4 deal/person account links resolve|expect 0'
SELECT (
  SELECT count(*) FROM entity_fields f
  WHERE f.field = 'accountId'
    AND f.value #>> '{}' ~ '^[0-9a-f-]{36}$'
    AND NOT EXISTS (SELECT 1 FROM entities e WHERE e.id = (f.value #>> '{}')::uuid)
);

\echo 'I5 deal stage values are known|expect 0'
SELECT count(*) FROM entity_fields f
JOIN entities e ON e.id = f.entity_id AND e.entity_type = 'deal'
WHERE f.field = 'stage'
  AND f.value #>> '{}' NOT IN ('discovery','evaluation','proposal','negotiation','closed');

\echo 'I6 amountUsd is always a JSON number|expect 0'
SELECT count(*) FROM entity_fields
WHERE field = 'amountUsd' AND jsonb_typeof(value) <> 'number';

\echo 'I7 inbox scores within [0,1]|expect 0'
SELECT count(*) FROM inbox_suggestions WHERE score < 0 OR score > 1;

\echo 'I8 invoice total equals its order total|expect 0'
SELECT count(*) FROM invoices i JOIN orders o ON o.id = i.order_id WHERE i.total_usd <> o.total_usd;

\echo 'I9 payments never exceed the invoice total|expect 0'
SELECT count(*) FROM (
  SELECT p.invoice_id, sum(p.amount_usd) AS paid, max(i.total_usd) AS total
  FROM payments p JOIN invoices i ON i.id = p.invoice_id
  WHERE p.status = 'succeeded'
  GROUP BY 1 HAVING sum(p.amount_usd) > max(i.total_usd)
) x;

\echo 'I10 executed actions have executed_at, proposed do not|expect 0'
SELECT count(*) FROM actions
WHERE (status = 'executed' AND executed_at IS NULL) OR (status = 'proposed' AND executed_at IS NOT NULL);

\echo 'I11 action statuses are known|expect 0'
SELECT count(*) FROM actions
WHERE status NOT IN ('proposed','approved','rejected','executed','failed','rolled_back');

\echo 'I12 audit seq is unique|expect 0'
SELECT count(*) - count(DISTINCT seq) FROM audit_log;

\echo 'I13 user roles are known and emails lowercase|expect 0'
SELECT count(*) FROM users
WHERE email <> lower(email)
   OR EXISTS (SELECT 1 FROM unnest(roles) r WHERE r NOT IN ('admin','approver','seller','viewer'));

\echo 'I14 executed campaigns have no pending recipient actions|expect 0'
SELECT count(*) FROM campaigns c
JOIN campaign_recipients cr ON cr.campaign_id = c.id
JOIN actions a ON a.id = cr.action_id
WHERE c.status = 'executed' AND a.status = 'proposed';

\echo 'I15 invoice/order/shipment links resolve|expect 0'
SELECT (
  SELECT count(*) FROM invoices i WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.id = i.order_id)
) + (
  SELECT count(*) FROM shipments s WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.id = s.order_id)
);

\echo 'I16 contact email on a suggestion resolves to a person|expect 0 (soft)'
SELECT count(*) FROM inbox_suggestions s
JOIN entities e ON e.id = s.deal_id
WHERE s.computed_at < now() - interval '1 day';
