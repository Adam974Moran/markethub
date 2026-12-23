-- [FIX] Remove WB sync component: drop WB-sourced products, sync_runs table,
-- and the WB-only product columns (source, external_id).
DELETE FROM products WHERE source = 'WB';
DROP TABLE IF EXISTS sync_runs;
ALTER TABLE products DROP COLUMN IF EXISTS source;
ALTER TABLE products DROP COLUMN IF EXISTS external_id;
