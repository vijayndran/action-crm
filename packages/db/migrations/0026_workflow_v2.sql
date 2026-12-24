-- 0026_workflow_v2.sql - module scoping, schedules, and richer operators.

ALTER TABLE workflow_rules ADD COLUMN entity_type text NOT NULL DEFAULT 'deal';
ALTER TABLE workflow_rules ADD COLUMN schedule text NOT NULL DEFAULT 'none';

ALTER TABLE workflow_rules DROP CONSTRAINT workflow_rules_op_check;
ALTER TABLE workflow_rules ADD CONSTRAINT workflow_rules_op_check
  CHECK (op IN ('equals', 'not_equals', 'contains', 'within_days', 'gte', 'lte', 'missing'));
ALTER TABLE workflow_rules ADD CONSTRAINT workflow_rules_schedule_check
  CHECK (schedule IN ('none', 'daily', 'weekly'));
