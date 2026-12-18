// 此模块仅供显式启用的本机开发服务器及自动测试，生产入口没有引用关系。
import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { httpShop } from './shop-http.mjs'
import { requireShop, shopService } from './shop-service.mjs'
import { sku, title } from './shop-stripe.mjs'

export function demoDatabase(dbPath = ':memory:') {
  const raw = new DatabaseSync(dbPath)
  raw.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=3000;')
  raw.exec(readFileSync(new URL('./shop-schema.sql', import.meta.url), 'utf8'))
  raw.exec("INSERT INTO kochu_stock(shop_mode, available) VALUES ('demo',20) ON CONFLICT DO NOTHING")
  raw.exec('CREATE TABLE IF NOT EXISTS demo_sessions (id TEXT PRIMARY KEY, payload TEXT NOT NULL)')
  const execute = async (text, ...values) => {
    const statement = raw.prepare(text)
    return /^SELECT/i.test(text) ? statement.all(...values) : statement.run(...values)
  }
  let tail = Promise.resolve()
  function serial(fn) {
    const next = tail.then(fn)
    tail = next.catch(() => {})
    return next
  }
  return {
    query: (...args) => serial(() => execute(...args)),
    lock: fn => serial(async () => {
      raw.exec('BEGIN IMMEDIATE')
      try {
        const output = await fn(execute, '')
        raw.exec('COMMIT')
        return output
      } catch (e) {
        raw.exec('ROLLBACK')
        throw e
      }
    }),
    close: () => raw.close(),
  }
}

export function demoPayments(db, clock = Date.now) {
  async function retrieve(id) {
    const [row] = await db.query('SELECT payload FROM demo_sessions WHERE id=?', id)
    requireShop(row, 404, 'NOT_FOUND')
    const session = JSON.parse(row.payload)
    if (session.status === 'open' && session.expires_at * 1000 <= clock()) session.status = 'expired'
    return session
  }
  return {
    retrieve,
    async create(order) {
      const id = 'cs_demo_' + order.orderId.replaceAll('-', '')
      const session = {
        id, mode:'payment', livemode:false, status:'open', payment_status:'unpaid',
        amount_total: order.total, currency:'jpy', shipping_cost:{ amount_total:order.shipping },
        expires_at: order.expires / 1000, metadata: { sku, orderId: order.orderId },
        client_reference_id: order.orderId, url:'/api/shop?action=demo&session_id=' + id,
      }
      await db.query('INSERT INTO demo_sessions(id,payload) VALUES(?,?) ON CONFLICT DO NOTHING',
        id, JSON.stringify(session))
      return retrieve(id)
    },
    async finish(id, pay) {
      const session = await retrieve(id)
      if (session.status !== 'open') return session
      const before = JSON.stringify(session)
      session.status = pay ? 'complete' : 'expired'
      if (pay) {
        session.payment_status = 'paid'
        session.payment_intent = {
          id:'pi_demo_' + randomUUID(), status:'succeeded', amount_received:session.amount_total,
          currency:'jpy', metadata: session.metadata,
          latest_charge:{ id:'ch_demo', paid:true, captured:true, amount:session.amount_total,
            created:Math.floor(clock()/1000) },
        }
        session.customer_details = { email:'demo@example.invalid', phone:'000-0000-0000' }
        session.collected_information = { shipping_details: { name:'テスト専用・発送禁止',
          address:{ country:'JP', state:'大阪府', city:'デモ市', line1:'架空住所 0-0', postal_code:'000-0000' } } }
      }
      await db.query('UPDATE demo_sessions SET payload=? WHERE id=? AND payload=?',
        JSON.stringify(session), id, before)
      return retrieve(id)
    },
    async snapshot(id) {
      return { session:await retrieve(id), refunded:0, hold:false }
    },
  }
}

export function demoConfig(adminToken) {
  return { mode:'demo', price:5000, shipping:700, open:true, adminToken,
    terms:{sellerContact:'デモ専用・架空の事業者', dispatch:'デモ用・2営業日以内',
      delivery:'デモ用・出荷から1〜3日', returns:'テスト注文のため、決済・発送は発生しません。'} }
}

export function createDemoHandler({dbPath = ':memory:', adminToken}) {
  if (typeof adminToken !== 'string' || !/^[!-~]{32,200}$/.test(adminToken))
    throw Error('本地演练管理口令长度应为 32 到 200 个可见 ASCII 字符。')
  const db = demoDatabase(dbPath)
  const config = demoConfig(adminToken)
  const payments = demoPayments(db)
  const service = shopService(config, db, payments)
  const handler = httpShop(config, service, async (req, res, params) => {
    const id = params.get('session_id')
    requireShop(/^cs_demo_[0-9a-f]{32}$/.test(id))
    const session = await payments.retrieve(id)
    if (req.method === 'POST' || session.status !== 'open') {
      const decision = params.get('decision')
      if (req.method === 'POST') {
        requireShop(['pay','cancel'].includes(decision))
        await payments.finish(id, decision === 'pay')
      }
      const result = await service.status(id)
      res.writeHead(303, { Location: result.status === 'expired' ?
        '/#/shop?cancel=1' : '/#/order?session_id=' + id })
      return res.end()
    }
    requireShop(req.method === 'GET', 405, 'BAD_REQUEST')
    const action = '/api/shop?action=demo&amp;session_id=' + id + '&amp;decision='
    res.setHeader('Content-Type','text/html; charset=UTF-8')
    res.setHeader('Referrer-Policy','same-origin')
    res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'")
    res.end(`<!doctype html><html lang="ja"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>決済シミュレーション｜鴻衷</title>
    <style>body{background:#f7f6f0;color:#173f36;margin:0 auto;max-width:26rem;padding:10vh 24px;font:16px/1.7 system-ui}h1{font:600 1.6rem serif}strong{font-size:2rem}small{color:#915019}button{font:inherit;width:100%;padding:14px;border:1px solid #17483c;background:#17483c;color:white;border-radius:4px;cursor:pointer}#demo-cancel{background:none;color:#17483c;margin-top:12px}</style>
    <small>LOCAL DEMO　／　本地演练</small><h1>決済シミュレーション</h1><p>${title}</p>
    <strong>¥${session.amount_total.toLocaleString('ja-JP')}</strong><p>送料 ¥700 を含む</p>
    <p>架空の配送先を使います。実際の請求・発送はありません。<br>此处仅使用模拟订单，不会扣款或发货。</p>
    <form method="post" action="${action}pay"><button id="demo-pay">テスト決済を完了する</button></form>
    <form method="post" action="${action}cancel"><button id="demo-cancel">キャンセル</button></form></html>`)
  })
  handler.close = db.close
  return handler
}
