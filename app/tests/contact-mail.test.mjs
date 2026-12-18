import test from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { buildContactHandler } from '../api/contact.mjs'
import { createContactHandler, mailbox } from '../server/contact.mjs'
import { demoInbox } from '../server/inquiry-demo.mjs'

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

async function invoke(handler, method = 'POST', body = payload, action = '', headers = {}) {
  const req = {method, body, url:'/api/contact' + (action ? '?action=' + action : ''), headers:{
    host:'kochuhealthcare.com', origin:'https://kochuhealthcare.com', 'content-type':'application/json',
    ...headers,
  }}
  const res = {setHeader(){}, end(json){this.value=JSON.parse(json)}}
  await handler(req,res)
  return res
}

function mock(env, reply, connect) {
  const calls = []
  let options
  const handler = buildContactHandler(env, settings => {
    options = settings
    return {async sendMail(message) {
      calls.push(message)
      if (typeof reply === 'function') return reply(message)
      return reply ?? {accepted:[message.to],rejected:[]}
    }}
  }, connect)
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

const inbox = {
  CONTACT_CHANNEL:'inbox', CONTACT_NOTIFY_EMAIL:'1', CONTACT_DATABASE_URL:'postgresql://db.invalid/test',
  CONTACT_ADMIN_TOKEN:randomBytes(32).toString('hex'),
}
const note = {...payload,ticket:randomBytes(16).toString('hex').toUpperCase()}
function memoryDB(t) {
  const raw = new DatabaseSync(':memory:')
  t.after(() => raw.close())
  raw.exec("ATTACH DATABASE ':memory:' AS kochu_private")
  const schema = readFileSync(new URL('../server/inquiry-schema.sql',import.meta.url),'utf8')
  raw.exec(schema.slice(schema.indexOf('CREATE TABLE')).split(';')[0])
  return {query:async (sql,...args) => raw.prepare(sql).all(...args)}
}
async function notification(handler) {
  const auth = {authorization:'Bearer '+inbox.CONTACT_ADMIN_TOKEN}
  const list = await invoke(handler,'POST',{offset:0},'list',auth)
  assert.equal(list.value.items.length,1)
  return list.value.items[0].notification
}

test('先保存再通知，重试只发一次，回复指向顾客且查询码不进入邮件', async t => {
  const env = {...smtp,...inbox,CONTACT_INBOX:'desk@example.org'}
  let state
  const {handler,calls} = mock(env,async message => {
    state = await notification(handler)
    return {accepted:[message.to],rejected:[]}
  }, () => memoryDB(t))
  const send = () => invoke(handler,'POST',note)
  const [first,second] = await Promise.all([send(),send()])
  const {id} = first.value
  assert.deepEqual(first.value,{ok:true,id,channel:'inbox'})
  assert.deepEqual(second.value,first.value)
  assert.equal(state,'pending')
  assert.equal(await notification(handler),'accepted')
  assert.equal(calls.length,1)
  assert.equal(calls[0].to,env.CONTACT_INBOX)
  assert.equal(calls[0].from.address,env.CONTACT_SMTP_FROM)
  assert.equal(calls[0].replyTo.address,note.email)
  assert.ok(calls[0].text.includes(id))
  assert.ok(calls[0].text.includes(note.message))
  assert.ok(!JSON.stringify(calls).includes(note.ticket))
  const lookup = await invoke(handler,'POST',{ticket:note.ticket},'lookup')
  assert.equal(lookup.statusCode,200)
  assert.equal('notification' in lookup.value,false)
  assert.equal((await invoke(handler,'POST',{...note,message:'changed'})).statusCode,409)
  assert.equal(calls.length,1)
})

test('配置缺失、异常或拒收只影响通知状态，留言保持可查且不会在重试时重发', async t => {
  for (const [overrides,reply,count] of [
    [{CONTACT_SMTP_PASSWORD:''},null,0],
    [{CONTACT_INBOX:'a@example.org,b@example.org'},null,0],
    [{},() => { throw Error('private failure') },1],
    [{},{accepted:['other@example.org']},1],
    [{},{accepted:[mailbox],rejected:['other@example.org']},1],
  ]) {
    const {handler,calls} = mock({...smtp,...inbox,...overrides},reply,() => memoryDB(t))
    const first = await invoke(handler,'POST',note)
    assert.equal(first.statusCode,200)
    assert.deepEqual(first.value,{ok:true,id:first.value.id,channel:'inbox'})
    assert.deepEqual((await invoke(handler,'POST',note)).value,first.value)
    assert.equal(await notification(handler),'failed')
    assert.equal(calls.length,count)
  }
})

test('留言模式需明确启用通知，新留言必填有效邮箱且不可指定收件人', async t => {
  const off = mock({...smtp,...inbox,CONTACT_NOTIFY_EMAIL:'0'},null,() => memoryDB(t))
  assert.equal((await invoke(off.handler,'POST',note)).statusCode,200)
  assert.equal(await notification(off.handler),'off')
  assert.equal(off.options,undefined)
  const on = mock({...gmail,...inbox},null,() => memoryDB(t))
  for (const change of [{email:undefined},{email:'a@example.org\r\nbcc: b@example.org'},{to:'other@example.org'}]) {
    assert.equal((await invoke(on.handler,'POST',{...note,...change})).statusCode,400)
  }
  assert.equal(on.calls.length,0)
  assert.equal((await invoke(on.handler,'POST',note)).statusCode,200)
  assert.equal(on.calls[0].replyTo.address,note.email)
  assert.equal(on.calls[0].to,mailbox)
  assert.equal(await notification(on.handler),'accepted')
})

test('预览、演练和数据库故障均不通知公司', async () => {
  for (const overrides of [{VERCEL_ENV:'preview'},{CONTEXT:'deploy-preview'},{CONTACT_DATABASE_URL:''}]) {
    const preview = mock({...smtp,...inbox,...overrides})
    assert.equal((await invoke(preview.handler,'POST',note)).statusCode,503)
    assert.equal(preview.options,undefined)
  }
  let attempts = 0
  const demo = createContactHandler({board:demoInbox(inbox.CONTACT_ADMIN_TOKEN),notifyEmail:true,
    sendMail:async () => { attempts++ }})
  assert.equal((await invoke(demo,'POST',note)).statusCode,200)
  assert.equal(attempts,0)
  const broken = mock({...smtp,...inbox},null,() => ({query(){ throw Error('offline') }}))
  assert.equal((await invoke(broken.handler,'POST',note)).statusCode,503)
  assert.equal(broken.calls.length,0)
})
