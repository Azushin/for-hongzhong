import { test } from 'node:test'
import assert from 'node:assert/strict'
import { respond } from '../server/netlify-http.mjs'
import { httpShop } from '../server/shop-http.mjs'
import { createContactHandler, mailbox } from '../server/contact.mjs'
import inquiry from '../netlify/functions/contact.mjs'
import checkout from '../netlify/functions/shop.mjs'

const origin = 'https://kochuhealthcare.com'
const preview = { deploy:{context:'deploy-preview'}, ip:'192.0.2.12' }

test('预览分支不能发信、出售商品或读取正式订单', async () => {
  const draft = await inquiry(new Request(origin + '/api/contact'), preview)
  assert.deepEqual(await draft.json(), {enabled:false})
  const info = await checkout(new Request('https://demo.invalid/api/shop?action=catalog'), preview)
  assert.equal((await info.json()).available, false)
  const orders = await checkout(new Request('https://demo.invalid/api/shop?action=orders'), preview)
  assert.equal(orders.status, 503)
  assert.match(orders.headers.get('cache-control'), /no-store/)
})

test('托管平台保留 Stripe 验签用的原始字节、查询参数及请求头', async () => {
  const payload = '{  "test": "鴻衷" }\r\n'
  let verified = false
  const mock = httpShop({ origin }, { webhook(bytes, signature) {
    assert.deepEqual(bytes, Buffer.from(payload))
    assert.equal(signature, 'test-signature')
    verified = true
    return { received:true }
  } })
  const req = new Request(origin+'/api/shop?action=webhook', {
    method:'POST', headers:{'stripe-signature':'test-signature'}, body:payload,
  })
  const result = await respond(mock, req, preview)
  assert.equal(result.status, 200)
  assert.equal(verified, true)
  assert.deepEqual(await result.json(), {received:true})
})

test('咨询函数使用受信来源地址限流并保留日文，不接受客户端传入的代理地址', async () => {
  let messages = 0
  const mock = createContactHandler({ sendMail:async message => {
    assert.ok(message.text.includes('お問い合わせのテスト'))
    messages++
    return { accepted:[mailbox] }
  } })
  for(let i=0; i<5; i++) {
    const request = new Request(origin + '/api/contact', {
      method:'POST', headers:{origin, 'content-type':'application/json','x-vercel-forwarded-for':'192.0.2.'+i},
      body:JSON.stringify({type:'general',name:'テスト',email:'test@example.org',message:'お問い合わせのテスト',consent:true}),
    })
    const result = await respond(mock, request, preview)
    assert.equal(result.status, i < 4 ? 200 : 429)
  }
  assert.equal(messages, 4)
})
