-- 在专用的私有数据库或私有 schema 中执行一次。测试、正式环境禁止共享账户。
CREATE TABLE IF NOT EXISTS kochu_stock (
  shop_mode TEXT PRIMARY KEY,
  available INTEGER NOT NULL CHECK (available >= 0)
);
CREATE TABLE IF NOT EXISTS kochu_orders (
  id TEXT PRIMARY KEY,
  shop_mode TEXT NOT NULL REFERENCES kochu_stock(shop_mode),
  request_hash TEXT NOT NULL,
  buyer_hash TEXT NOT NULL,
  created BIGINT NOT NULL,
  expires BIGINT NOT NULL,
  session_id TEXT,
  payment_id TEXT,
  state TEXT NOT NULL,
  details TEXT NOT NULL,
  UNIQUE (shop_mode, request_hash),
  UNIQUE (shop_mode, session_id),
  UNIQUE (shop_mode, payment_id)
);
CREATE INDEX IF NOT EXISTS kochu_expiry ON kochu_orders (shop_mode, state, expires);
CREATE INDEX IF NOT EXISTS kochu_created ON kochu_orders (shop_mode, created, id);
CREATE INDEX IF NOT EXISTS kochu_rate ON kochu_orders (shop_mode, buyer_hash, created);
INSERT INTO kochu_stock(shop_mode,available) VALUES ('test',0),('live',0)
ON CONFLICT DO NOTHING;
