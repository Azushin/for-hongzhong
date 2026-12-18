import { createHash, randomBytes } from 'node:crypto'
import { z } from 'zod'

export const mailbox = 'hongzhonghealthcare@gmail.com'
const maxBytes = 16 * 1024
const topics = { product: '商品について', business: '法人のお見積もり', support: 'ご注文・返品', general: 'その他' }
const oneLine = (max) => z.string().max(max).regex(/^[^\p{Cc}\u2028\u2029]*$/u).trim()
const inquiry = z.object({
  type: z.enum(['product', 'business', 'support', 'general']),
  name: oneLine(80).pipe(z.string().min(1)),
  email: oneLine(254).pipe(z.email()),
  message: z.string().max(1200).regex(/^[^\x00-\x08\x0b\x0c\x0e-\x1f\x7f]*$/).trim().min(1),
  company: oneLine(100).optional(),
  quantity: z.string().regex(/^[1-9]\d{0,5}$/).optional(),
  delivery: z.iso.date().optional(),
  order: oneLine(80).optional(),
  consent: z.literal(true),
  website: z.literal('').optional(),
}).strict().refine((v) => v.type !== 'business' || Boolean(v.company))

// 用户输入不能指定发件人、收件人、附件或任意邮件头。
function makeMessage(v, id, from, inbox) {
  const lines = [
    topics[v.type],
    '受付番号　' + id,
    'お名前　' + v.name,
    'ご返信先　' + v.email,
    v.type === 'business' && '会社名　' + v.company,
    v.type === 'business' && v.quantity && 'ご希望数量　' + v.quantity + ' 箱',
    v.type === 'business' && v.delivery && 'ご希望納期　' + v.delivery,
    v.type === 'support' && v.order && 'ご注文番号　' + v.order,
  ]
  return {
    from: { name: '鴻衷株式会社 WEB', address: from },
    to: inbox,
    replyTo: { address: v.email },
    subject: '【鴻衷】' + topics[v.type] + ' / ' + id,
    text: lines.filter(Boolean).join('\n') + '\n\n' + v.message,
  }
}

async function readBody(req) {
  const parsed = req.body
  if (parsed !== undefined) {
    if (typeof parsed === 'string' || Buffer.isBuffer(parsed)) {
      return Buffer.byteLength(parsed) > maxBytes ? undefined : JSON.parse(parsed.toString())
    }
    return Buffer.byteLength(JSON.stringify(parsed)) > maxBytes ? undefined : parsed
  }
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += Buffer.byteLength(chunk)
    if (size > maxBytes) return undefined
    chunks.push(Buffer.from(chunk))
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'))
}

// 对单个函数实例限流，散列短时驻留内存，跨实例限流由托管平台负责。
function createLimit(now) {
  const hits = new Map()
  const salt = randomBytes(16)
  const windowMs = 10 * 60 * 1000
  let quota = { expires: 0, count: 0 }
  function perSource(req) {
    const ip = req.headers['x-vercel-forwarded-for'] || req.socket?.remoteAddress || 'unknown'
    const key = createHash('sha256').update(salt).update(String(ip)).digest('hex')
    const time = now()
    for (const [k, item] of hits) if (item.expires <= time) hits.delete(k)
    if (!hits.has(key) && hits.size >= 1024) return false
    const item = hits.get(key) ?? { count: 0, expires: time + windowMs }
    hits.set(key, item)
    return ++item.count <= 4
  }
  function perInbox() {
    const time = now()
    if (quota.expires <= time) quota = { expires: time + windowMs, count: 0 }
    return ++quota.count <= 24
  }
  return { perSource, perInbox }
}

export function createContactHandler({ sendMail, origin, inbox = mailbox, from = mailbox, now = Date.now }) {
  const origins = new Set(['https://kochuhealthcare.com', 'https://www.kochuhealthcare.com', 'https://for-hongzhong.vercel.app'])
  if (origin && URL.canParse(origin) && new URL(origin).protocol === 'https:') {
    origins.add(new URL(origin).origin)
  }
  const hosts = new Set([...origins].map((site) => new URL(site).host))
  const belowLimit = createLimit(now)
  return async function contact(req, res) {
    res.setHeader('Cache-Control', 'private, no-store')
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    const reply = (status, body) => {
      res.statusCode = status
      res.end(JSON.stringify(body))
    }
    const fail = (status, code) => reply(status, { ok: false, code })
    const knownHost = hosts.has(req.headers.host)
    if (req.method === 'GET') {
      return reply(200, { enabled: Boolean(sendMail) && knownHost })
    }
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'GET, POST')
      return fail(405, 'method')
    }
    if (!knownHost || !origins.has(req.headers.origin) || new URL(req.headers.origin).host !== req.headers.host ||
        (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin')) {
      return fail(403, 'origin')
    }
    if (!sendMail) return fail(503, 'manual')
    if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] ?? '')) return fail(415, 'format')
    if (Number(req.headers['content-length']) > maxBytes) return fail(413, 'size')
    if (!belowLimit.perSource(req)) {
      res.setHeader('Retry-After', '600')
      return fail(429, 'limit')
    }
    let payload
    try {
      payload = await readBody(req)
    } catch {
      return fail(400, 'invalid')
    }
    if (payload === undefined) return fail(413, 'size')
    const result = inquiry.safeParse(payload)
    if (!result.success) return fail(400, 'invalid')
    if (!belowLimit.perInbox()) {
      res.setHeader('Retry-After', '600')
      return fail(429, 'limit')
    }
    const id = randomBytes(6).toString('hex').toUpperCase()
    try {
      const receipt = await sendMail(makeMessage(result.data, id, from, inbox))
      if (receipt?.accepted?.length === 1 && receipt.accepted[0] === inbox && !receipt.rejected?.length) {
        return reply(200, { ok: true, id })
      }
    } catch {
      // 不把 SMTP 错误、来信内容或用户数据回显给浏览器。
    }
    return fail(502, 'unconfirmed')
  }
}
