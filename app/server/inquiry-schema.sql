-- 在私有数据库中执行。运行账号仅需本 schema 的使用权与下表的查询、插入、更新权限。
CREATE SCHEMA IF NOT EXISTS kochu_private;
REVOKE ALL ON SCHEMA kochu_private FROM PUBLIC;

CREATE TABLE IF NOT EXISTS kochu_private.inquiries (
  ticket_hash TEXT PRIMARY KEY,
  id TEXT UNIQUE NOT NULL,
  details TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'new' CHECK (state IN ('new', 'processing', 'answered', 'closed')),
  reply TEXT NOT NULL DEFAULT '',
  created_ms BIGINT NOT NULL,
  changed_ms BIGINT NOT NULL,
  revision INTEGER NOT NULL DEFAULT 1
);
REVOKE ALL ON TABLE kochu_private.inquiries FROM PUBLIC;
CREATE INDEX IF NOT EXISTS inquiries_time ON kochu_private.inquiries (created_ms DESC, id DESC);
