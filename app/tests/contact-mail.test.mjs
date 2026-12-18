import test from 'node:test'
import assert from 'node:assert/strict'
import { buildContactHandler } from '../api/contact.mjs'
import { mailbox } from '../server/contact.mjs'

const smtp = {
  VERCEL_ENV: 'production',
  CONTACT_SMTP_HOST: 'smtp.example.org',
  CONTACT_SMTP_PORT: '465',
  CONTACT_SMTP_USER: 'mail-test',
  CONTACT_SMTP_PASSWORD: 'test-only',
  CONTACT_SMTP_FROM: 'web@example.org',
}
const payload = {name:'試験', email:'customer@example.net', type:'general', message:'お問い合わせ', consent:true}
const gmail = { CONTACT_GMAIL_APP_PASSWORD:'aaaa bbbb cccc dddd' }

async function invoke(handler, method = 'POST', body = payload) {
  const req = {method, body, headers:{
    host:'kochuhealthcare.com', origin:'https://kochuhealthcare.com', 'content-type':'application/json',
  }}
  const res = {setHeader(){}, end(json){this.value=JSON.parse(json)}}
  await handler(req,res)
  return res
}

function mock(env, reply) {
  const calls = []
  let options
  const handler = buildContactHandler(env, settings => {
    options = settings
    return {async sendMail(message) {
      calls.push(message)
      return reply ?? {accepted:[message.to],rejected:[]}
    }}
  })
  return {options,handler,calls}
}

test('外部 SMTP 发往公司 Gmail，回复指向访客，不需要 Gmail 授权', async () => {
  const {handler,calls,options} = mock(smtp)
  assert.equal(options.secure,true)
  assert.equal(options.tls.rejectUnauthorized,true)
  assert.deepEqual((await invoke(handler,'GET')).value,{enabled:true})
  assert.equal(calls.length,0)
  const res=await invoke(handler)
  assert.equal(res.value.ok,true)
  assert.equal(calls[0].from.address,smtp.CONTACT_SMTP_FROM)
  assert.equal(calls[0].to,mailbox)
  assert.equal(calls[0].replyTo.address,payload.email)
  assert.ok(calls[0].text.includes(res.value.id))
  assert.equal((await invoke(handler,'POST',{...payload,to:'other@example.net'})).statusCode,400)
  assert.equal(calls.length,1)
})

test('服务器可指定独立收件箱，587 端口强制升级 TLS，拒绝错误回执', async () => {
  const env={...smtp,CONTACT_INBOX:'orders@example.org',CONTACT_SMTP_PORT:'587'}
  const {options,handler,calls}=mock(env)
  assert.equal(options.port,587)
  assert.equal(options.requireTLS,true)
  assert.equal(options.secure,false)
  assert.equal((await invoke(handler)).value.ok,true)
  assert.equal(calls[0].to,env.CONTACT_INBOX)
  for(const accepted of [[mailbox],[env.CONTACT_INBOX,mailbox]]) {
    const wrong = mock(env,{accepted})
    assert.equal((await invoke(wrong.handler)).statusCode,502)
    assert.equal(wrong.calls.length,1)
  }
})

test('缺字段、预览或异常地址时不发送，也不回退到另一个账号', async () => {
  for (const override of [
    {CONTACT_SMTP_PASSWORD:''}, {CONTACT_SMTP_USER:''}, {CONTACT_SMTP_FROM:'bad'},
    {CONTACT_SMTP_PORT:'25'}, {CONTACT_SMTP_HOST:'bad / host'},
    {CONTACT_INBOX:'a@example.org,b@example.org'}, {CONTACT_INBOX:''},
    {VERCEL_ENV:'preview'}, {VERCEL_ENV:'development'},
  ]) {
    const {handler,calls,options} = mock({...gmail,...smtp,...override})
    assert.equal(options,undefined)
    assert.deepEqual((await invoke(handler,'GET')).value,{enabled:false})
    assert.equal((await invoke(handler)).statusCode,503)
    assert.equal(calls.length,0)
  }
})

test('原有 Gmail 发件方式保持可用，独立 SMTP 只在明确配置时优先', async () => {
  const old = mock(gmail)
  assert.equal(old.options.host,'smtp.gmail.com')
  assert.equal(old.options.auth.user,mailbox)
  assert.equal((await invoke(old.handler)).value.ok,true)
  assert.equal(old.calls[0].from.address,mailbox)
  const custom = mock({...gmail,...smtp})
  assert.equal(custom.options.host,smtp.CONTACT_SMTP_HOST)
  assert.equal((await invoke(custom.handler)).value.ok,true)
  assert.equal(custom.calls[0].from.address,smtp.CONTACT_SMTP_FROM)
})
