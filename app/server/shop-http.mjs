import { timingSafeEqual } from 'node:crypto'
import { closed, requireShop, ShopError } from './shop-service.mjs'

export function json(res, status, value) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(value))
}

async function read(req, limit) {
  // 对已被网关读取的请求仅允许原始字符串或字节参与 Stripe 验签。
  if (req.readableEnded || !req[Symbol.asyncIterator]) {
    const original = req.rawBody ?? req.body
    requireShop(Buffer.isBuffer(original) || typeof original === 'string')
    requireShop(Buffer.byteLength(original) <= limit, 413, 'BAD_REQUEST')
    return Buffer.from(original)
  }
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    requireShop(size <= limit, 413, 'BAD_REQUEST')
    chunks.push(Buffer.from(chunk))
  }
  return Buffer.concat(chunks)
}

async function body(req) {
  requireShop(/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || ''))
  let data = req.body
  if (data === undefined || Buffer.isBuffer(data) || typeof data === 'string') {
    const raw = data ?? await read(req, 4096)
    requireShop(Buffer.byteLength(raw) <= 4096, 413, 'BAD_REQUEST')
    try { data = JSON.parse(raw.toString()) }
    catch { throw new ShopError(400, 'BAD_REQUEST') }
  } else {
    requireShop(Buffer.byteLength(JSON.stringify(data)) <= 4096, 413, 'BAD_REQUEST')
  }
  requireShop(data && typeof data === 'object' && !Array.isArray(data))
  return data
}

function authorized(req, token) {
  const auth = Buffer.from(req.headers.authorization || '')
  const expected = Buffer.from('Bearer ' + token)
  requireShop(token && auth.length === expected.length && timingSafeEqual(auth, expected),
    401, 'UNAUTHORIZED')
}

const methods = { catalog:'GET', checkout:'POST', status:'GET', webhook:'POST',
  orders:'GET', update:'POST', stock:'POST', notify:'POST' }

export function httpShop(config, service, demo) {
  return async function handler(req, res) {
    res.setHeader('Cache-Control', 'private, no-store, max-age=0')
    res.setHeader('Referrer-Policy', 'no-referrer')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('X-Robots-Tag', 'noindex, nofollow')
    try {
      const params = new URL(req.url, 'http://localhost').searchParams
      const action = params.get('action')
      if (!service) {
        if (action === 'catalog' && req.method === 'GET') return json(res, 200, closed)
        throw new ShopError(503, action === 'checkout' ? 'CLOSED' : 'UNAVAILABLE')
      }
      if (demo) {
        requireShop(/^((127\.0\.0\.1|localhost|\[::1\])(:\d+)?)$/i.test(req.headers.host) &&
          ['::1','127.0.0.1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress), 403, 'FORBIDDEN')
      }
      if (action !== 'webhook') {
        const origin = demo ? 'http://' + req.headers.host : config.origin
        if (req.method === 'POST' || req.headers.origin) {
          requireShop(req.headers.origin === origin, 403, 'FORBIDDEN')
        }
      }
      if (action === 'demo' && demo) return await demo(req, res, params)
      requireShop(Object.hasOwn(methods, action) && methods[action] === req.method, 405, 'BAD_REQUEST')
      if (['orders','update','stock','notify'].includes(action)) authorized(req, config.adminToken)
      let result
      if (action === 'catalog') result = await service.catalog()
      if (action === 'checkout') {
        const network = req.headers['x-vercel-forwarded-for'] || req.socket.remoteAddress || 'unknown'
        result = await service.checkout(await body(req), String(network).split(',')[0].trim())
      }
      if (action === 'status') result = await service.status(params.get('session_id'))
      if (action === 'orders') result = await service.list(Number(params.get('offset') ?? 0))
      if (action === 'stock') result = await service.stock(await body(req))
      if (action === 'notify') result = await service.notify(await body(req))
      if (action === 'update') result = await service.update(await body(req))
      if (action === 'webhook') {
        requireShop(!demo, 404, 'NOT_FOUND')
        result = await service.webhook(await read(req, 512 * 1024), req.headers['stripe-signature'])
      }
      return json(res, 200, result)
    } catch (error) {
      // 避免把银行卡、收件资料、数据库或第三方报错内容输出到客户端或日志。
      if (error instanceof ShopError) return json(res, error.status, {error: error.message})
      return json(res, 503, {error:'UNAVAILABLE'})
    }
  }
}
