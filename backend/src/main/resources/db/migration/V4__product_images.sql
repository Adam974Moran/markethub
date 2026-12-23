-- [FIX] Product images: per-product SVG illustrations served from the frontend
-- (/images/p<id>.svg, copied into the frontend image by Dockerfile.frontend).
UPDATE products SET image_url = '/images/p' || id || '.svg';
