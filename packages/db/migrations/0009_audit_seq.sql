-- 0009_audit_seq.sql — monotonic sequence for deterministic audit ordering.

ALTER TABLE audit_log ADD COLUMN seq bigint GENERATED ALWAYS AS IDENTITY;
CREATE INDEX audit_log_seq_idx ON audit_log (tenant_id, seq DESC);
