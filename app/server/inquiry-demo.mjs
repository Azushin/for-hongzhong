import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'
import { createInbox } from './inquiries.mjs'

// 仅供本机演练，不会读取生产环境的任何账号、口令或数据库连接。
export function demoInbox(adminToken) {
  const raw=new DatabaseSync(':memory:')
  raw.exec("ATTACH DATABASE ':memory:' AS kochu_private")
  const schema=readFileSync(new URL('./inquiry-schema.sql',import.meta.url),'utf8')
  raw.exec(schema.slice(schema.indexOf('CREATE TABLE')).split(';')[0])
  const db={query:async (sql,...args)=>raw.prepare(sql).all(...args)}
  return createInbox({mode:'demo',adminToken,db})
}
