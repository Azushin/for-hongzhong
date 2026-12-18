import test from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { buildContactHandler } from '../api/contact.mjs'

const origin = 'https://kochuhealthcare.com'
const note = {
  ticket: randomBytes(16).toString('hex').toUpperCase(),
  type: 'business', name: '試験用の担当者', company: '架空の企業', email: 'buyer+gift@example.org',
  quantity: '36', delivery: '2028-01-14', order: 'PRIVATE-ORDER-12',
  message: '見積もりの相談です。電話 000-0000-0000\n&receipt=OTHER&email=other@example.org',
  consent: true,
}

function fixture(t, { overrides = {}, response = 200, offline = false } = {}) {
  const env = {
    CONTEXT: 'production', CONTACT_ORIGIN: origin, CONTACT_CHANNEL: 'inbox',
    CONTACT_NOTIFY_EMAIL: 'netlify', CONTACT_DATABASE_URL: 'postgresql://db.invalid/fixture',
    CONTACT_ADMIN_TOKEN: randomBytes(32).toString('hex'), ...overrides,
  }
  const raw = new DatabaseSync(':memory:')
  t.after(() => raw.close())
  raw.exec("ATTACH DATABASE ':memory:' AS kochu_private")
  const schema = readFileSync(new URL('../server/inquiry-schema.sql', import.meta.url), 'utf8')
  raw.exec(schema.slice(schema.indexOf('CREATE TABLE')).split(';')[0])
  const db = { async query(sql, ...args) {
    if (offline) throw new Error('模拟数据库不可用')
    return raw.prepare(sql).all(...args)
  } }
  // 同时拦截意外越过注入接口的请求，所有测试均在本机进程中完成。
  const network = t.mock.method(globalThis, 'fetch', async () => { throw new Error('禁止外部请求') })
  const smtp = t.mock.fn(() => { throw new Error('表单提醒不得使用邮件账号') })
  t.after(() => {
    assert.equal(network.mock.callCount(), 0)
    assert.equal(smtp.mock.callCount(), 0)
  })
  const calls = []
  const handler = buildContactHandler(env, smtp, () => db, async (url, options) => {
    const saved = raw.prepare('SELECT id, notification FROM kochu_private.inquiries').get()
    calls.push({ url, options, saved })
    if (response instanceof Error) throw response
    return new Response(null, { status: response })
  })
  async function post(body = note, action = '', extraHeaders = {}) {
    const req = {
      method: 'POST', url: '/api/contact' + (action ? '?action=' + action : ''), body,
      headers: { host: new URL(origin).host, origin, 'content-type': 'application/json', ...extraHeaders },
    }
    const res = { setHeader() {}, end(value) { this.json = JSON.parse(value) } }
    await handler(req, res)
    return res
  }
  async function list() {
    const res = await post({ offset: 0 }, 'list', { authorization: 'Bearer ' + env.CONTACT_ADMIN_TOKEN })
    assert.equal(res.statusCode, 200)
    return res.json.items
  }
  return { post, list, calls, env }
}

test('Netlify 提醒在入库后只发送受理编号、回复邮箱及固定表单名，并发重试仅一次', async t => {
  const { post, list, calls, env } = fixture(t)
  const [first, retry] = await Promise.all([post(), post()])
  const { id } = first.json
  assert.match(id, /^[A-F0-9]{12}$/)
  assert.deepEqual(first.json, { ok: true, id, channel: 'inbox' })
  assert.deepEqual(retry.json, first.json)
  assert.equal((await post({ ...note, message: '別の内容' })).statusCode, 409)
  assert.equal(calls.length, 1)
  const [{ url, options, saved }] = calls
  assert.equal(saved.id, id)
  assert.equal(saved.notification, 'pending')
  assert.equal(String(url), origin + '/__forms.html')
  assert.equal(options.method, 'POST')
  const request = new Request(url, options)
  assert.match(request.headers.get('content-type'), /^application\/x-www-form-urlencoded\b/i)
  const fields = new URLSearchParams(await request.text())
  assert.deepEqual([...fields.keys()].sort(), ['email', 'form-name', 'receipt', 'trap'])
  assert.equal(fields.get('trap'), '')
  assert.equal(fields.get('form-name'), 'kochu-inquiry')
  assert.equal(fields.get('receipt'), id)
  assert.equal(fields.get('email'), note.email)
  const headers = JSON.stringify([...request.headers])
  for (const secret of [env.CONTACT_ADMIN_TOKEN, note.ticket, note.name, note.company, note.message, note.order, '000-0000-0000']) {
    assert.ok(!headers.includes(secret))
  }
  const items = await list()
  assert.equal(items.length, 1)
  assert.equal(items[0].message, note.message)
  assert.equal(items[0].company, note.company)
  assert.equal(items[0].notification, 'accepted')
  assert.equal(items[0].status, 'new')
  const lookup = await post({ ticket: note.ticket }, 'lookup')
  assert.equal(lookup.json.id, id)
  assert.equal('notification' in lookup.json, false)
  assert.equal('email' in lookup.json, false)
})

for (const response of [302, 403, 503, new Error('模拟连接失败')]) {
  test('Netlify 提醒失败仍保留留言，重试不会重复通知 · ' + response, async t => {
    const { post, list, calls } = fixture(t, { response })
    const first = await post()
    assert.equal(first.statusCode, 200)
    assert.deepEqual(first.json, { ok: true, id: first.json.id, channel: 'inbox' })
    assert.deepEqual((await post()).json, first.json)
    assert.equal(calls.length, 1)
    const items = await list()
    assert.equal(items.length, 1)
    assert.equal(items[0].notification, 'failed')
    assert.equal(items[0].message, note.message)
  })
}

test('关闭提醒时正常留档，不发出任何请求', async t => {
  const { post, list, calls } = fixture(t, { overrides: { CONTACT_NOTIFY_EMAIL: '0' } })
  assert.equal((await post()).statusCode, 200)
  assert.equal((await list())[0].notification, 'off')
  assert.equal(calls.length, 0)
})

test('预览环境禁止向正式表单提交提醒', async t => {
  const { post, calls } = fixture(t, { overrides: { CONTEXT: 'deploy-preview' } })
  assert.equal((await post()).statusCode, 503)
  assert.equal(calls.length, 0)
})

test('数据库不可用时不向 Netlify 发出提醒，也不向顾客返回成功', async t => {
  const { post, calls } = fixture(t, { offline: true })
  const result = await post()
  assert.equal(result.statusCode, 503)
  assert.equal(result.json.ok, false)
  assert.equal(calls.length, 0)
})

test('拒绝顾客伪造表单目标、受理编号或跨站请求，不通知也不入库', async t => {
  const { post, list, calls } = fixture(t)
  for (const field of [{ 'form-name': 'other' }, { receipt: '01234567ABCD' }, { email: 'bad' }]) {
    assert.equal((await post({ ...note, ...field })).statusCode, 400)
  }
  assert.equal((await post(note, '', { origin: 'https://other.example' })).statusCode, 403)
  assert.deepEqual(await list(), [])
  assert.equal(calls.length, 0)
})

test('通知模板保留表单名及允许的字段，不重复保存咨询正文', () => {
  const html = readFileSync(new URL('../public/__forms.html', import.meta.url), 'utf8')
  assert.match(html, /<form name="kochu-inquiry"[^>]*data-netlify="true"[^>]*netlify-honeypot="trap"/)
  assert.deepEqual([...html.matchAll(/<input[^>]* name="([^"]+)"/g)].map(m => m[1]).sort(), ['email','form-name','receipt','trap'])
  assert.match(html, /name="form-name" value="kochu-inquiry"/)
  assert.match(html, /name="email" type="email"/)
})
