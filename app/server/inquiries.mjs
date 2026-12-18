import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { z } from 'zod'

export const ticketCode = z.string().regex(/^[A-F0-9]{32}$/)
const lookupSchema = z.object({ticket:ticketCode}).strict()
const listSchema = z.object({offset:z.number().int().min(0).max(1000000)}).strict()
const recordId = {
  id:z.string().regex(/^[A-F0-9]{12}$/),
  version:z.number().int().min(1).max(2147483646),
}
const text = z.string().trim().max(1200).regex(/^[^\x00-\x08\x0b\x0c\x0e-\x1f\x7f]*$/)
const emailRecord = z.object({ ...recordId, note:text }).strict()
const updateSchema = z.object({
  ...recordId,
  status:z.enum(['new','processing','answered','closed']),
  reply:text,
}).strict()
const digest = code => createHash('sha256').update(code).digest('hex')
const stamp = value => new Date(Number(value)).toISOString()
const emailTime = row => row.email_replied_ms == null ? null : stamp(row.email_replied_ms)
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
    async submit({ticket,consent,website,...data}, notify) {
      if (!consent || website || !ticketCode.safeParse(ticket).success ||
          !z.email().max(254).safeParse(data.email).success) return invalid
      const key=digest(ticket)
      const created=now()
      const details=JSON.stringify(data)
      const sendNotice=mode==='live' && typeof notify==='function'
      // 断线重试时只接受同一查询码和相同内容，不覆盖顾客的既有留言。
      const rows=await query(
        'INSERT INTO kochu_private.inquiries(ticket_hash,id,details,created_ms,changed_ms,notification) VALUES(?,?,?,?,?,?) ON CONFLICT(ticket_hash) DO NOTHING RETURNING id',
        key,randomBytes(6).toString('hex').toUpperCase(),details,created,created,sendNotice?'pending':'off')
      let id=rows[0]?.id
      if(!id) {
        const [prior]=await query('SELECT id,details FROM kochu_private.inquiries WHERE ticket_hash=?',key)
        if (!prior || prior.details!==details) return conflict
        id=prior.id
      } else if (sendNotice) {
        // 只通知公司一次。通知中断时，后台仍能查到留言和待核对标记。
        let state='failed'
        try { if (await notify(id)===true) state='accepted' } catch { /* 通知异常不影响已经入库的咨询。 */ }
        try {
          await query('UPDATE kochu_private.inquiries SET notification=? WHERE id=?',state,id)
        } catch { /* 保留 pending，顾客无需为通知状态重提表单。 */ }
      }
      return result({ok:true,id,channel:'inbox'})
    },
    async lookup(body) {
      const parsed=lookupSchema.safeParse(body)
      if(!parsed.success)return invalid
      // 顾客查询永远不回显原始资料；查询码只以散列形式保存在数据库中。
      const [row]=await query('SELECT id,state,reply,changed_ms,email_replied_ms FROM kochu_private.inquiries WHERE ticket_hash=?',digest(parsed.data.ticket))
      return row?result({mode,id:row.id,status:row.state,reply:row.reply,emailRepliedAt:emailTime(row),updatedAt:stamp(row.changed_ms)}):notFound
    },
    async list(body) {
      const parsed=listSchema.safeParse(body)
      if(!parsed.success)return invalid
      const rows=await query('SELECT id,details,state,reply,created_ms,changed_ms,revision,notification,email_replied_ms,email_log FROM kochu_private.inquiries ORDER BY created_ms DESC,id DESC LIMIT 51 OFFSET ?',parsed.data.offset)
      return result({mode,hasMore:rows.length>50,items:rows.slice(0,50).map(row=>({
        ...JSON.parse(row.details),id:row.id,status:row.state,reply:row.reply,version:row.revision,
        notification:row.notification,emailRepliedAt:emailTime(row),emailLog:JSON.parse(row.email_log),
        createdAt:stamp(row.created_ms),updatedAt:stamp(row.changed_ms),
      }))})
    },
    async 'record-email'(body) {
      const parsed=emailRecord.safeParse(body)
      if(!parsed.success)return invalid
      const {id,version,note}=parsed.data
      const [old]=await query('SELECT revision,state,details,email_log FROM kochu_private.inquiries WHERE id=?',id)
      if(!old)return notFound
      if(old.revision!==version || old.state==='closed')return conflict
      if(!z.email().max(254).safeParse(JSON.parse(old.details).email).success)return invalid
      // 由经办人在邮箱中核实发送后手动登记。私有备忘与顾客可见的站内回复严格分开。
      const at=now()
      const history=JSON.parse(old.email_log)
      history.push({at:stamp(at),note})
      const updated=await query(
        "UPDATE kochu_private.inquiries SET state='answered',email_replied_ms=?,email_log=?,changed_ms=?,revision=revision+1 WHERE id=? AND revision=? RETURNING id",
        at,JSON.stringify(history),at,id,version)
      return updated.length===1?result({ok:true}):conflict
    },
    async update(body) {
      const parsed=updateSchema.safeParse(body)
      if(!parsed.success)return invalid
      const {id,status,reply,version}=parsed.data
      const [old]=await query('SELECT revision,reply,state FROM kochu_private.inquiries WHERE id=?',id)
      if(!old)return notFound
      if(old.revision!==version || old.state==='closed')return conflict
      // 仅显式发布回复可更改答复正文，状态操作与关单保留之前的答复。
      if(status==='answered' ? !reply : (reply!==old.reply || (old.state==='answered' && status!=='closed')))return invalid
      const updated=await query('UPDATE kochu_private.inquiries SET state=?,reply=?,changed_ms=?,revision=revision+1 WHERE id=? AND revision=? RETURNING id',
        status,reply,now(),id,version)
      return updated.length===1?result({ok:true}):conflict
    },
  }
}
