-- [FIX] Anonymize brands: real trademarks → fictional names (same -EX scheme as RAGEX).
UPDATE products SET brand = 'Elektrex' WHERE brand = 'Electrolux';
UPDATE products SET brand = 'Bekex'    WHERE brand = 'Beko';
UPDATE products SET brand = 'Kelmex'   WHERE brand = 'KELME';
UPDATE products SET brand = 'Fnex'     WHERE brand = 'FN';
UPDATE products SET brand = 'Jomax'    WHERE brand = 'Joma';
