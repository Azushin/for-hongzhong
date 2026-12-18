import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Readable } from 'node:stream'
import { createContactHandler, mailbox } from '../server/contact.mjs'

const site = 'https://kochuhealthcare.com'
const basic = {
  type: 'product',
  name: 'テスト',
  email: 'customer@example.org',
  message: '茶葉についての質問です。',
  consent: true,
  website: '',
}

async function call(handler, body, headers = {}, method = 'POST') {
  const req = body instanceof Readable ? body : { body }
  req.headers = { host: 'kochuhealthcare.com', origin: site, 'content-type': 'application/json', ...headers }
  req.method = method
  const out = { headers: {}, setHeader(k, v) { this.headers[k] = v }, end(payload) { this.data = JSON.parse(payload) } }
  await handler(req, out)
  assert.equal(out.headers['Cache-Control'], 'private, no-store')
  return out
}

test('未配置时不能显示受理成功', async () => {
  const api = createContactHandler({ sendMail: null })
  assert.deepEqual((await call(api, null, {}, 'GET')).data, { enabled: false })
  assert.equal((await call(api, basic)).statusCode, 503)
})

test('企业询价由固定收发信箱处理，用户邮箱仅用于回复，返回的信息不含个人资料', async () => {
  let mail
  const api = createContactHandler({ sendMail: async (m) => {
    mail = m
    return { accepted: [mailbox], rejected: [] }
  } })
  assert.deepEqual((await call(api, null, {}, 'GET')).data, { enabled: true })
  assert.deepEqual((await call(api, null, { host: 'preview.example' }, 'GET')).data, { enabled: false })
  const question = { ...basic, type: 'business', company: 'テスト株式会社', quantity: '42', delivery: '2027-01-30' }
  const r = await call(api, Readable.from([Buffer.from(JSON.stringify(question))]))
  assert.equal(r.statusCode, 200)
  assert.match(r.data.id, /^[A-F0-9]{12}$/)
  assert.deepEqual(r.data, { ok: true, id: r.data.id })
  assert.equal(mail.to, mailbox)
  assert.equal(mail.from.address, mailbox)
  assert.equal(mail.replyTo.address, basic.email)
  assert.ok(mail.subject.includes(r.data.id))
  for (const field of [question.company, question.quantity, question.delivery, basic.email, basic.message]) {
    assert.ok(mail.text.includes(field))
  }
})

test('兼容 Vercel 和 Node 多种请求体，联络类型各自可用', async () => {
  const sent = []
  const api = createContactHandler({ sendMail: async (m) => {
    sent.push(m)
    return { accepted: [mailbox] }
  } })
  const data = [basic, JSON.stringify({ ...basic, type: 'support', order: 'TEST-1234' }), Buffer.from(JSON.stringify({ ...basic, type: 'general' }))]
  for (const v of data) assert.equal((await call(api, v)).statusCode, 200)
  assert.equal(sent.length, 3)
  assert.ok(sent[1].text.includes('TEST-1234'))
})

test('单行、类型、授权、反垃圾、日期及附件等验证失败时禁止发信', async () => {
  let sends = 0
  for (const change of [
    { type: 'medical' }, { email: 'not-an-email' }, { email: 'a@example.org\r\nbcc: b@example.org' },
    { email: 'a@example.org,other@example.org' }, { name: ' \n' }, { message: '   ' }, { message: '茶'.repeat(1201) },
    { consent: false }, { website: 'spam' }, { type: 'business' }, { company: 'bad\nheader' },
    { type: 'business', company: 'A', quantity: '-1' }, { delivery: '2027-02-30' },
    { to: 'other@example.org' }, { attachments: [] },
  ]) {
    const api = createContactHandler({ sendMail: async () => { sends++ } })
    assert.equal((await call(api, { ...basic, ...change })).statusCode, 400)
  }
  assert.equal(sends, 0)
})

test('错误来源、格式、大小和方法不可用', async () => {
  const api = createContactHandler({ sendMail: async () => ({ accepted: [mailbox] }) })
  assert.equal((await call(api, basic, { origin: 'https://outside.example' })).statusCode, 403)
  assert.equal((await call(api, basic, { 'sec-fetch-site': 'cross-site' })).statusCode, 403)
  assert.equal((await call(api, basic, { 'content-type': 'text/plain' })).statusCode, 415)
  assert.equal((await call(api, basic, { 'content-length': '20000' })).statusCode, 413)
  assert.equal((await call(api, Readable.from([Buffer.alloc(20000)]))).statusCode, 413)
  assert.equal((await call(api, '{')).statusCode, 400)
  assert.equal((await call(api, basic, {}, 'PUT')).statusCode, 405)
})

test('只有固定收件地址被 SMTP 接受才确认，拒收或异常无敏感信息', async () => {
  for (const report of [null, { accepted: [], rejected: [mailbox] }, { accepted: ['other@example.org'] }, { accepted: [mailbox], rejected: ['someone@example.org'] }]) {
    const api = createContactHandler({ sendMail: async () => {
      if (!report) throw new Error('synthetic private smtp message')
      return report
    } })
    const r = await call(api, basic)
    assert.equal(r.statusCode, 502)
    assert.deepEqual(r.data, { ok: false, code: 'unconfirmed' })
  }
})

test('相同来源十分钟内最多提交四次，过期恢复', async () => {
  let time = 0
  const api = createContactHandler({ sendMail: async () => ({ accepted: [mailbox] }), now: () => time })
  for (let k = 0; k < 4; k++) assert.equal((await call(api, basic)).statusCode, 200)
  assert.equal((await call(api, basic)).statusCode, 429)
  assert.equal((await call(api, basic, { 'x-vercel-forwarded-for': '192.0.2.85' })).statusCode, 200)
  time = 600_001
  assert.equal((await call(api, basic)).statusCode, 200)
})

test('单实例按收件箱合并限制多来源发送', async () => {
  let sends = 0
  const api = createContactHandler({
    sendMail: async () => { sends++; return { accepted: [mailbox] } },
  })
  for (let i = 0; i < 25; i++) {
    const response = await call(api, basic, { 'x-vercel-forwarded-for': '192.0.2.' + (i + 1) })
    assert.equal(response.statusCode, i < 24 ? 200 : 429)
  }
  assert.equal(sends, 24)
})
