import { Readable } from 'node:stream'

// 保留回调的原始字节，并仅使用平台提供的来源地址进行限流。
export async function respond(handler, request, context) {
  const url = new URL(request.url)
  const req = request.body ? Readable.fromWeb(request.body) : Readable.from([])
  req.method = request.method
  req.url = url.pathname + url.search
  req.headers = Object.fromEntries(request.headers)
  req.headers.host = url.host
  delete req.headers['x-vercel-forwarded-for']
  req.socket = { remoteAddress: context.ip || 'unknown' }
  const headers = new Headers()
  let body
  const res = {
    statusCode: 200,
    setHeader(key, value) { headers.set(key, value) },
    end(data) { body = data },
  }
  await handler(req, res)
  return new Response(request.method === 'HEAD' ? null : body, { status: res.statusCode, headers })
}
