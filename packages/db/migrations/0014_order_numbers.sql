-- 0014_order_numbers.sql - human-readable order numbers.

ALTER TABLE orders ADD COLUMN seq bigint GENERATED ALWAYS AS IDENTITY;
