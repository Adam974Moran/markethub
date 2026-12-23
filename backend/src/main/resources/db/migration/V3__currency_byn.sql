-- [FIX] Single-currency app: all products in BYN.
-- Rows priced in RUB (WB sync) are converted at the fixed demo rate 1 RUB = 0.037 BYN
-- (same constant as WbProductMapper.RUB_TO_BYN); BYN rows keep their amounts.
UPDATE products
SET price_cents = CASE WHEN currency = 'RUB' THEN ROUND(price_cents * 0.037)::bigint ELSE price_cents END,
    currency    = 'BYN';
