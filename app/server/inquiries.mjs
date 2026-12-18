import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { z } from 'zod'

export const ticketCode = z.string().regex(/^[A-F0-9]{32}$/)
const lookupSchema = z.object({ticket:ticketCode}).strict()
const listSchema = z.object({offset:z.number().int().min(0).max(1000000)}).strict()
const updateSchema = z.object({
  id:z.string().regex(/^[A-F0-9]{12}$/),
  status:z.enum(['new','processing','answered','closed']),
  version:z.number().int().min(1).max(2147483646),
  reply:z.string().trim().max(1200).regex(/^[^\x00-\x08\x0b\x0c\x0e-\x1f\x7f]*$/),
}).strict()
const digest = code => createHash('sha256').update(code).digest('hex')
const stamp = value => new Date(Number(value)).toISOString()
const failure = (status,code) => [status,{ok:false,code}]
const invalid = failure(400,'invalid')
const conflict = failure(409,'conflict')
const notFound = failure(404,'not_found')
const result = value => [200,value]

export function createInbox({db,adminToken,mode,now=Date.now}) {
  if (!['live','demo'].includes(mode) || !/^[!-~]{32,200}$/.test(adminToken || '') ||
      (mode==='live' && adminToken.startsWith('kochu-local-'))) throw new Error('Invalid inbox config')
  const expected=Buffer.from('Bearer '+adminToken)
  const query=db.query
  return {
    mode,
    authorized(header) {
      const actual=Buffer.from(header || '')
      return expected.length===actual.length && timingSafeEqual(expected,actual)
    },
    async submit({ticket,consent,website,...data}) {
      if (!consent || website || !ticketCode.safeParse(ticket).success) return invalid
      const key=digest(ticket)
      const created=now()
      const details=JSON.stringify(data)
      // 断线重试时只接受同一查询码和相同内容，不覆盖顾客的既有留言。
      const rows=await query(
        'INSERT INTO kochu_private.inquiries(ticket_hash,id,details,created_ms,changed_ms) VALUES(?,?,?,?,?) ON CONFLICT(ticket_hash) DO NOTHING RETURNING id',
        key,randomBytes(6).toString('hex').toUpperCase(),details,created,created)
      let id=rows[0]?.id
      if(!id) {
        const [prior]=await query('SELECT id,details FROM kochu_private.inquiries WHERE ticket_hash=?',key)
        if (!prior || prior.details!==details) return conflict
        id=prior.id
      }
      return result({ok:true,id,channel:'inbox'})
    },
    async lookup(body) {
      const parsed=lookupSchema.safeParse(body)
      if(!parsed.success)return invalid
      // 顾客查询永远不回显原始资料；查询码只以散列形式保存在数据库中。
      const [row]=await query('SELECT id,state,reply,changed_ms FROM kochu_private.inquiries WHERE ticket_hash=?',digest(parsed.data.ticket))
      return row?result({mode,id:row.id,status:row.state,reply:row.reply,updatedAt:stamp(row.changed_ms)}):notFound
    },
    async list(body) {
      const parsed=listSchema.safeParse(body)
      if(!parsed.success)return invalid
      const rows=await query('SELECT id,details,state,reply,created_ms,changed_ms,revision FROM kochu_private.inquiries ORDER BY created_ms DESC,id DESC LIMIT 51 OFFSET ?',parsed.data.offset)
      return result({mode,hasMore:rows.length>50,items:rows.slice(0,50).map(row=>({
        ...JSON.parse(row.details),id:row.id,status:row.state,reply:row.reply,version:row.revision,
        createdAt:stamp(row.created_ms),updatedAt:stamp(row.changed_ms),
      }))})
    },
    async update(body) {
      const parsed=updateSchema.safeParse(body)
      if(!parsed.success)return invalid
      const {id,status,reply,version}=parsed.data
      const [old]=await query('SELECT revision,reply,state FROM kochu_private.inquiries WHERE id=?',id)
      if(!old)return notFound
      if(old.revision!==version || old.state==='closed')return conflict
      // 仅显式发布回复可更改答复正文，状态操作与关单保留之前的答复。
      if(status==='answered' ? !reply : (reply!==old.reply || (reply && status!=='closed')))return invalid
      const updated=await query('UPDATE kochu_private.inquiries SET state=?,reply=?,changed_ms=?,revision=revision+1 WHERE id=? AND revision=? RETURNING id',
        status,reply,now(),id,version)
      return updated.length===1?result({ok:true}):conflict
    },
  }
}
