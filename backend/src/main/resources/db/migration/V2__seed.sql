INSERT INTO products (sku, name, brand, category, price_cents, currency, stock, image_url, source, external_id) VALUES
  ('RT-001','Холодильник двухкамерный','RAGEX','Бытовая техника',125000,'BYN',12,'https://example.com/img/rt-001.jpg','MANUAL',NULL),
  ('RT-002','Стиральная машина 7 кг','Electrolux','Бытовая техника',98500,'BYN',8,'https://example.com/img/rt-002.jpg','MANUAL',NULL),
  ('RT-003','Газовая плита 4 конфорки','Beko','Бытовая техника',74200,'BYN',15,'https://example.com/img/rt-003.jpg','MANUAL',NULL),
  ('RT-004','Чайник электрический 1.7 л','RAGEX','Бытовая техника',4900,'BYN',40,'https://example.com/img/rt-004.jpg','MANUAL',NULL),
  ('RT-005','Тостер 2 слота','Electrolux','Бытовая техника',6700,'BYN',3,'https://example.com/img/rt-005.jpg','MANUAL',NULL),
  ('RT-006','Микроволновая печь 20 л','Beko','Бытовая техника',32900,'BYN',11,'https://example.com/img/rt-006.jpg','MANUAL',NULL),
  ('RT-007','Пылесос вертикальный','RAGEX','Бытовая техника',21500,'BYN',2,'https://example.com/img/rt-007.jpg','MANUAL',NULL),
  ('RT-008','Утюг паровой','Electrolux','Бытовая техника',5400,'BYN',25,'https://example.com/img/rt-008.jpg','MANUAL',NULL),
  ('RT-009','Мультиварка 5 л','Beko','Бытовая техника',11200,'BYN',18,'https://example.com/img/rt-009.jpg','MANUAL',NULL),
  ('RT-010','Обогреватель масляный','RAGEX','Бытовая техника',7800,'BYN',1,'https://example.com/img/rt-010.jpg','MANUAL',NULL),
  ('SP-001','Футбольный мяч размер 5','KELME','Спорт и отдых',3900,'BYN',30,'https://example.com/img/sp-001.jpg','MANUAL',NULL),
  ('SP-002','Беговые кроссовки','FN','Спорт и отдых',8900,'BYN',22,'https://example.com/img/sp-002.jpg','MANUAL',NULL),
  ('SP-003','Гантели разборные 10 кг','Joma','Спорт и отдых',12400,'BYN',9,'https://example.com/img/sp-003.jpg','MANUAL',NULL),
  ('SP-004','Скакалка скоростная','KELME','Спорт и отдых',1200,'BYN',45,'https://example.com/img/sp-004.jpg','MANUAL',NULL),
  ('SP-005','Велокроссовки','FN','Спорт и отдых',15600,'BYN',7,'https://example.com/img/sp-005.jpg','MANUAL',NULL),
  ('SP-006','Мяч баскетбольный','Joma','Спорт и отдых',5600,'BYN',14,'https://example.com/img/sp-006.jpg','MANUAL',NULL),
  ('SP-007','Лыжи беговые','KELME','Спорт и отдых',49900,'BYN',5,'https://example.com/img/sp-007.jpg','MANUAL',NULL),
  ('SP-008','Турник дверной','FN','Спорт и отдых',3300,'BYN',19,'https://example.com/img/sp-008.jpg','MANUAL',NULL),
  ('SP-009','Коврик для йоги','Joma','Спорт и отдых',2100,'BYN',28,'https://example.com/img/sp-009.jpg','MANUAL',NULL),
  ('SP-010','Палки для скандинавской ходьбы','KELME','Спорт и отдых',4500,'BYN',0,'https://example.com/img/sp-010.jpg','MANUAL',NULL);

INSERT INTO orders (number, status, customer_name, total_cents, created_at) VALUES
  ('ORD-1001','NEW','Анна Ковалёва',0,'2026-12-20T10:00:00Z'),
  ('ORD-1002','PAID','Игорь Сидоров',0,'2026-12-20T12:00:00Z'),
  ('ORD-1003','SHIPPED','Мария Петрова',0,'2026-12-21T09:00:00Z'),
  ('ORD-1004','DONE','Дмитрий Волков',0,'2026-12-21T15:00:00Z'),
  ('ORD-1005','CANCELLED','Ольга Зайцева',0,'2026-12-22T08:00:00Z');

INSERT INTO order_items (order_id, product_id, name, qty, price_cents) VALUES
  (1, 1, 'Холодильник двухкамерный', 1, 125000),
  (1, 4, 'Чайник электрический 1.7 л', 2, 4900),
  (2, 2, 'Стиральная машина 7 кг', 1, 98500),
  (3, 11, 'Футбольный мяч размер 5', 1, 3900),
  (3, 14, 'Скакалка скоростная', 3, 1200),
  (4, 6, 'Микроволновая печь 20 л', 1, 32900),
  (4, 9, 'Мультиварка 5 л', 1, 11200),
  (5, 12, 'Беговые кроссовки', 1, 8900);

UPDATE orders SET total_cents = (SELECT COALESCE(SUM(qty * price_cents), 0) FROM order_items WHERE order_items.order_id = orders.id);
