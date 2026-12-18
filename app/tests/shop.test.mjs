import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID, randomBytes } from 'node:crypto'
import { createServer } from 'node:http'
import { once } from 'node:events'
import Stripe from 'stripe'
import { buildHandler } from '../api/shop.mjs'
import { httpShop } from '../server/shop-http.mjs'
import { gmailNotifications } from '../server/shop-notify.mjs'
import { createDemoHandler, demoConfig, demoDatabase, demoPayments } from '../server/shop-demo.mjs'
import { shopService } from '../server/shop-service.mjs'
import { stripePayments, checkoutParameters, sku } from '../server/shop-stripe.mjs'

const token = randomBytes(32).toString('hex')
const url = 'https://example.invalid'
const request = (quantity = 1) => ({
  requestId:randomUUID(), quantity, price:5000, shipping:700, lang:'ja',
})

function fixture(t) {
  const db = demoDatabase()
  t.after(() => db.close())
  let now = Date.now()
  const clock = () => now
  const gateway = demoPayments(db, clock)
  const config = { ...demoConfig(token), origin:url }
  const service = shopService(config, db, gateway, clock)
  async function create(quantity = 1) {
    const { orderId, url:link } = await service.checkout(request(quantity), 'loopback')
    return { orderId, id:new URL(link, url).searchParams.get('session_id') }
  }
  return { db, gateway, config, service, create, advance:ms => { now += ms } }
}

async function http(t, handler) {
  const server = createServer(handler)
  server.listen(0, '127.0.0.1')
  await once(server,'listening')
  t.after(() => { server.close(); handler.close?.() })
  const base = 'http://127.0.0.1:' + server.address().port
  return (action, data, auth, origin = base) => fetch(
    base + (action.startsWith('/') ? action : '/api/shop?action=' + action), {
      method:data ? 'POST' : 'GET', redirect:'manual',
      headers: { Origin:origin, 'Content-Type':'application/json', ...(auth && {Authorization:'Bearer ' + auth}) },
      body:data ? JSON.stringify(data) : undefined,
    })
}

test('公开默认关闭，缺密钥、线上密钥误放预览或法定条款未齐时不能收款', async t => {
  const env = { SHOP_MODE:'live', SHOP_ORIGIN:url, SHOP_ADMIN_TOKEN:token,
    STRIPE_SECRET_KEY:'sk_live_' + randomUUID(), STRIPE_WEBHOOK_SECRET:'whsec_' + randomUUID(),
    SHOP_DATABASE_URL:'postgres://example.invalid/shop', SHOP_SALES_OPEN:'yes' }
  for (const cfg of [{}, {...env,VERCEL_ENV:'preview'}, env]) {
    const invoke = await http(t, buildHandler(cfg))
    const catalog = await (await invoke('catalog',null,null,url)).json()
    assert.equal(catalog.available, false)
    assert.equal(catalog.price, null)
    assert.equal((await invoke('checkout',request(),null,url)).status, 503)
  }
})

test('库存原子预留、单一请求幂等、同键更改数量拒绝、金额不可更改', async t => {
  const { service } = fixture(t)
  await service.stock({ stock:3, expected:20 })
  const input = request(2)
  const twin = await Promise.all([service.checkout(input,'a'), service.checkout(input,'a')])
  assert.deepEqual(twin[0], twin[1])
  await assert.rejects(service.checkout({...input,quantity:1},'a'), /CONFLICT/)
  await assert.rejects(service.checkout({...request(),price:50},'b'), /PRICE_CHANGED/)
  await assert.rejects(service.checkout({...request(),shipping:0},'b'), /PRICE_CHANGED/)
  await assert.rejects(service.checkout(request(-2),'b'), /BAD_REQUEST/)
  const attempts = await Promise.allSettled([service.checkout(request(),'b'),service.checkout(request(),'c')])
  assert.equal(attempts.filter(r => r.status === 'fulfilled').length, 1)
  assert.equal((await service.catalog()).stock, 0)
  await assert.rejects(service.stock({stock:55,expected:1}), /CONFLICT/)
})

test('预约超时补偿仅恢复一次，已付款的迟到通知不会释放已售商品', async t => {
  const { create, advance, service, gateway } = fixture(t)
  const first = await create(3)
  const second = await create(2)
  await gateway.finish(first.id, true)
  assert.equal((await service.catalog()).stock,15)
  advance(36*60*1000)
  await Promise.all([service.catalog(), service.catalog()])
  assert.equal((await service.catalog()).stock,17)
  assert.equal((await service.status(second.id)).status,'expired')
  assert.equal((await service.status(first.id)).status,'paid')
})

test('创建会话前断网的孤立预约可恢复，不接受伪造订单状态', async t => {
  const { gateway, service, advance, create } = fixture(t)
  gateway.create = async () => { throw Error('test timeout') }
  await assert.rejects(create(3),/timeout/)
  assert.equal((await service.catalog()).stock,17)
  advance(36*60*1000)
  assert.equal((await service.catalog()).stock,20)
  await assert.rejects(service.status('cs_test_' + randomUUID()),/NOT_FOUND/)
})

test('Stripe 原始签名验证、重复通知、部分退款冻结发货、全额退款不自动回库', async t => {
  const { config, service, gateway, create } = fixture(t)
  const secret = 'whsec_' + randomUUID()
  const stripe = new Stripe('sk_test_' + randomUUID())
  gateway.verify = stripePayments(config,'sk_test_' + randomUUID(), secret).verify
  const { id, orderId } = await create()
  const session = await gateway.finish(id, true)
  const payload = (type, object) => Buffer.from(JSON.stringify({
    id:'evt_' + randomUUID(), type, livemode:false, data:{object},
  }))
  const send = raw => service.webhook(raw, stripe.webhooks.generateTestHeaderString({
    payload:raw.toString(), secret,
  }))
  const paid = payload('checkout.session.completed',session)
  await assert.rejects(service.webhook(paid,'invalid'), /BAD_SIGNATURE/)
  assert.equal((await service.list(0)).orders[0].status, 'pending')
  await Promise.all([send(paid), send(paid)])
  assert.equal((await service.list(0)).orders[0].status, 'paid')
  await service.update({orderId,action:'pack'})
  await send(paid)
  assert.equal((await service.status(id)).status,'packing')
  let refund = 500
  gateway.snapshot = async () => ({ session, refunded:refund, hold:false })
  const changed = payload('charge.refunded',{payment_intent:session.payment_intent.id})
  await send(changed)
  assert.equal((await service.status(id)).status,'partial_refund')
  await assert.rejects(service.update({orderId,action:'ship',carrier:'sagawa',tracking:'1234567'}), /CONFLICT/)
  refund = 5700
  await send(changed)
  await send(paid)
  assert.equal((await service.status(id)).status,'refunded')
  assert.equal((await service.catalog()).stock,19)
})

test('Stripe 托管参数固定 JPY、日本配送、服务端价格、已确认条款、订单与付款元数据', t => {
  const { config } = fixture(t)
  const id = randomUUID()
  const params = checkoutParameters(config,{orderId:id, quantity:2,expires:2000000000000},'ja')
  assert.deepEqual(params.allowed_payment_method_types, ['card'])
  assert.equal('payment_method_types' in params, false)
  assert.equal(params.line_items[0].price_data.unit_amount,5000)
  assert.equal(params.line_items[0].price_data.currency,'jpy')
  assert.deepEqual(params.shipping_address_collection.allowed_countries,['JP'])
  assert.deepEqual(params.payment_intent_data.metadata,{sku,orderId:id})
  assert.equal(params.shipping_options[0].shipping_rate_data.fixed_amount.amount,700)
  assert.ok(params.custom_text.submit.message.includes(config.terms.returns))
  assert.ok(params.success_url.endsWith('/#/order?session_id={CHECKOUT_SESSION_ID}'))
})

test('实收金额不符或缺少日本收件地址时禁止发货', async t => {
  const { service, create, gateway } = fixture(t)
  for (const mutate of [
    s => { s.amount_total = 1 },
    s => { s.collected_information.shipping_details.address.country = 'US' },
  ]) {
    const {id,orderId} = await create()
    const session = await gateway.finish(id,true)
    mutate(session)
    gateway.snapshot = async () => ({session,refunded:0,hold:false})
    assert.equal((await service.status(id)).status,'review')
    await assert.rejects(service.update({orderId,action:'pack'}), /CONFLICT/)
  }
})

test('本机 HTTP 全流程与鉴权、隐私、售后及带单号发货', async t => {
  const invoke = await http(t, createDemoHandler({adminToken:token}))
  assert.equal((await invoke('orders')).status,401)
  assert.equal((await invoke('orders',null,'invalid')).status,401)
  assert.equal((await invoke('stock',{stock:5,expected:20},token,url)).status,403)
  assert.equal((await invoke('checkout',request(),null,url)).status,403)
  assert.equal((await invoke('webhook',{})).status,404)
  const order = await (await invoke('checkout',request(2))).json()
  const session = new URL(order.url,url).searchParams.get('session_id')
  const status = async () => (await invoke('status&session_id=' + session)).json()
  const update = (action,fields={}) => invoke('update',{orderId:order.orderId,action,...fields},token)
  assert.equal((await status()).status, 'pending')
  assert.equal((await update('pack')).status,409)
  assert.match(await (await invoke(order.url)).text(),/demo-pay/)
  const completed = await invoke(order.url + '&decision=pay',{})
  assert.equal(completed.status,303)
  assert.equal(completed.headers.get('location'), '/#/order?session_id=' + session)
  assert.equal((await status()).status,'paid')
  assert.equal((await status()).total,10700)
  const customer = await status()
  assert.equal('address' in customer,false)
  assert.equal('email' in customer,false)
  const list = await (await invoke('orders',null,token)).json()
  assert.equal(list.orders[0].email,'demo@example.invalid')
  assert.equal('sessionId' in list.orders[0],false)
  const shipment = {carrier:'yamato',tracking:'1234-5678-1234'}
  assert.equal((await update('ship',shipment)).status,409)
  assert.equal((await update('pack')).status,200)
  assert.equal((await update('ship')).status,400)
  assert.equal((await update('support')).status,200)
  assert.equal((await update('ship',shipment)).status,409)
  assert.equal((await update('resolve')).status,200)
  assert.equal((await update('ship',shipment)).status,200)
  assert.equal((await update('ship',shipment)).status,409)
  assert.equal((await status()).tracking,shipment.tracking)
  const abandoned = await (await invoke('checkout',request(3))).json()
  const cancel = await invoke(abandoned.url + '&decision=cancel',{})
  assert.equal(cancel.headers.get('location'),'/#/shop?cancel=1')
  assert.equal((await (await invoke('catalog')).json()).stock,18)
  assert.equal((await invoke('notify',{orderId:order.orderId,kind:'confirmation'},token)).status,503)
})

// 此处仅模拟正式模式的规则，支付快照与邮箱发送均注入内存替身。
async function mockLive(t) {
  const {db, gateway, config, advance} = fixture(t)
  const mails = []
  const shop = {...config, mode:'live', origin:'https://kochuhealthcare.com',
    notify:async message => { mails.push(message);return true }}
  const virtualId = 'cs_live_' + randomUUID()
  let originalId
  let snapshots = 0
  const liveGateway = {
    async create(order) {
      const demo = await gateway.create(order)
      originalId = demo.id
      return {...demo,livemode:true,id:virtualId}
    },
    async snapshot(id) {
      assert.equal(id,virtualId)
      snapshots++
      const state = await gateway.snapshot(originalId)
      return {...state,session:{...state.session,livemode:true,id}}
    },
  }
  let now = Date.now()
  const service = shopService(shop,db,liveGateway,()=>now)
  await service.stock({stock:5,expected:0})
  const {orderId} = await service.checkout(request(),'local')
  return {service,shop,virtualId,orderId,mails,snapshots:()=>snapshots, advance:ms=>{advance(ms);now+=ms},
    pay:()=>gateway.finish(originalId,true)}
}

test('同一订单密集查询合并为一次支付核验，付款入库后查询不再访问 Stripe', async t => {
  const app = await mockLive(t)
  const check = () => app.service.status(app.virtualId)
  await Promise.all(Array.from({length:8},check))
  assert.equal(app.snapshots(),1)
  await app.pay()
  app.advance(16000)
  assert.equal((await check()).status,'paid')
  await Promise.all(Array.from({length:8},check))
  assert.equal(app.snapshots(),2)
})

test('店主明确请求后才通知，身份校验、收件人约束、专属链接、并发去重及异常不重发', async t => {
  const app = await mockLive(t)
  const {shop,service,orderId,mails,virtualId} = app
  assert.equal(gmailNotifications({...shop,mode:'demo'},'x'.repeat(16)),null)
  assert.equal(gmailNotifications(shop,''),null)
  assert.equal(gmailNotifications({...shop,origin:url},'x'.repeat(16)),null)
  const post = await http(t,httpShop(shop,service))
  const confirm = {orderId,kind:'confirmation'}
  const shipping = {orderId,kind:'shipping'}
  assert.equal((await post('notify',confirm,null,shop.origin)).status,401)
  assert.equal((await post('notify',confirm,token,shop.origin)).status,409)
  await app.pay()
  await service.status(virtualId)
  await assert.rejects(service.notify({...confirm,to:'outside@example.invalid'}),/BAD_REQUEST/)
  await assert.rejects(service.notify(shipping),/CONFLICT/)
  assert.equal(mails.length,0)
  const outcomes = await Promise.allSettled([service.notify(confirm),service.notify(confirm)])
  assert.equal(outcomes.filter(r=>r.status==='fulfilled').length,1)
  assert.equal(mails.length,1)
  assert.equal(mails[0].to.address,'demo@example.invalid')
  assert.ok(mails[0].text.includes('https://kochuhealthcare.com/#/order?session_id=' + virtualId))
  assert.ok(!mails[0].text.includes('架空住所'))
  await service.update({orderId,action:'pack'})
  await service.update({orderId,action:'ship',carrier:'yamato',tracking:'12345678'})
  assert.equal(mails.length,1)
  shop.notify = async msg=>{mails.push(msg);throw Error('test timeout')}
  await assert.rejects(service.notify(shipping),/UNAVAILABLE/)
  await assert.rejects(service.notify(shipping),/CONFLICT/)
  assert.equal(mails.length,2)
  assert.ok(mails[1].text.includes('12345678'))
  const row = (await service.list(0)).orders[0]
  assert.equal(row.confirmationMail,'sent')
  assert.equal(row.shippingMail,'uncertain')
})
