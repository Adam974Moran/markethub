-- [FIX] Anonymize RAGEX (real brand) → XEGAR (reversed spelling).
UPDATE products SET brand = 'XEGAR' WHERE brand = 'RAGEX';