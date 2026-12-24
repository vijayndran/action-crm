-- 0051_stock_backorders.sql - allow negative stock_quantity for backorders.
-- Order fulfillment records sales with allowNegative; the ledger
-- (inventory_movements) remains the source of truth, so a negative balance
-- simply means quantities owed to customers. Manual adjustments stay strict
-- in the API layer (409 when the result would go negative).

ALTER TABLE products DROP CONSTRAINT IF EXISTS products_stock_quantity_check;
