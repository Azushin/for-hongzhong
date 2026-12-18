import {test} from 'node:test'
import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {createContactHandler} from '../server/contact.mjs'
import {createInbox} from '../server/inquiries.mjs'
import {demoInbox} from '../server/inquiry-demo.mjs'
import {buildContactHandler} from '../api/contact.mjs'

const key=randomBytes(32).toString('hex')
const site='https://kochuhealthcare.com'
const input=()=>({ticket:randomBytes(16).toString('hex').toUpperCase(), type:'business', consent:true,
  name:'試験用',email:'visitor+tea@example.org',company:'法人テスト',quantity:'15',message:'昔帰の贈答用について、質問があります。'})
const auth={authorization:'Bearer '+key}
function client(handler=createContactHandler({board:demoInbox(key)})){
  return async (action,body,headers={},method='POST')=>{
    const res={headers:{},setHeader(k,v){this.headers[k]=v},end(value){this.value=JSON.parse(value)}}
    await handler({url:'/api/contact'+(action?'?action='+action:''),method,body,
      headers:{host:'kochuhealthcare.com',origin:site,'content-type':'application/json',...headers}},res)
    assert.match(res.headers['Cache-Control'],/no-store/)
    return res
  }
}

test('邮箱必填，凭码可另查处理进度与站内回复',async()=>{
  const call=client(), note=input()
  assert.equal((await call('',{...note,email:undefined})).statusCode,400)
  assert.deepEqual((await call('',undefined,{},'GET')).value,{enabled:true,channel:'inbox',mode:'demo'})
  const {value}=await call('',note)
  assert.match(value.id,/^[A-F0-9]{12}$/)
  assert.deepEqual(Object.keys(value).sort(),['channel','id','ok'])
  const {items}= (await call('list',{offset:0},auth)).value
  assert.equal(items[0].id,value.id)
  assert.equal(items[0].company,note.company)
  assert.equal(items[0].version,1)
  assert.equal(JSON.stringify(items).includes(note.ticket),false)
  const update={id:value.id,version:1,status:'processing',reply:''}
  assert.equal((await call('update',update,auth)).statusCode,200)
  assert.equal((await call('lookup',{ticket:note.ticket})).value.status,'processing')
  const answer={...update,version:2,status:'answered',reply:'ご相談ありがとうございます。'}
  assert.equal((await call('update',answer,auth)).statusCode,200)
  const read=await call('lookup',{ticket:note.ticket})
  assert.deepEqual(Object.keys(read.value).sort(),['emailRepliedAt','id','mode','reply','status','updatedAt'])
  assert.equal(read.value.emailRepliedAt,null)
  assert.equal(read.value.reply,answer.reply)
  assert.equal(read.value.status,'answered')
  assert.equal((await call('update',{...answer,version:3,status:'closed'},auth)).statusCode,200)
  assert.equal((await call('lookup',{ticket:note.ticket})).value.reply,answer.reply)
  assert.equal((await call('update',{...answer,version:4},auth)).statusCode,409)
})

test('手动登记邮件只更新进度和内部记录，顾客查不到邮箱、私有备忘或通知结果',async()=>{
  const call=client(), submission=input()
  const {value:{id}}=await call('',submission)
  const note='社内メモ・見積もり提出済み'
  const record={id,version:1,note}
  const query=async()=> (await call('lookup',{ticket:submission.ticket})).value
  const read=async()=> (await call('list',{offset:0},auth)).value.items[0]
  assert.equal((await call('record-email',record)).statusCode,401)
  for(const change of [{to:'other@example.net'},{note:'字'.repeat(1201)},{reply:'公開不可'}]) {
    assert.equal((await call('record-email',{...record,...change},auth)).statusCode,400)
  }
  assert.equal((await read()).notification,'off')
  assert.equal((await query()).status,'new')
  assert.equal((await call('record-email',record,auth)).statusCode,200)
  assert.equal((await call('record-email',record,auth)).statusCode,409)
  const item=await read()
  assert.deepEqual(item.emailLog,[{at:item.emailRepliedAt,note}])
  assert.equal(item.email,submission.email)
  assert.ok(Number.isFinite(Date.parse(item.emailRepliedAt)))
  assert.deepEqual(await query(),{mode:'demo',id,status:'answered',reply:'',updatedAt:item.updatedAt,emailRepliedAt:item.emailRepliedAt})
  assert.equal((await call('update',{id,version:2,status:'processing',reply:''},auth)).statusCode,400)
  const published='ご連絡ありがとうございます。'
  assert.equal((await call('update',{id,version:2,status:'answered',reply:published},auth)).statusCode,200)
  assert.equal((await call('record-email',{id,version:3,note:''},auth)).statusCode,200)
  assert.equal((await read()).emailLog.length,2)
  assert.equal((await call('update',{id,version:4,status:'closed',reply:published},auth)).statusCode,200)
  assert.equal((await call('record-email',{id,version:5,note},auth)).statusCode,409)
  assert.equal((await query()).reply,published)
  assert.equal(JSON.stringify(await query()).includes(note),false)
})

test('重复提交、错误码、越权读取和查码链接均不会暴露其他人的留言',async()=>{
  const call=client(), note=input()
  const [{value:first},{value:second}]=await Promise.all([call('',note),call('',note)])
  assert.equal(first.id,second.id)
  assert.equal((await call('',{...note,message:'different'})).statusCode,409)
  assert.equal((await call('list',{offset:0},auth)).value.items.length,1)
  assert.equal((await call('lookup',{ticket:first.id})).statusCode,400)
  assert.equal((await call('lookup',{ticket:input().ticket})).statusCode,404)
  assert.equal((await call('lookup&ticket='+note.ticket,{})).statusCode,400)
  assert.equal((await call('lookup',{ticket:note.ticket},{origin:'https://other.example'})).statusCode,403)
  assert.equal((await call('list',{offset:0})).statusCode,401)
  assert.equal((await call('update',{id:first.id},{authorization:'Bearer invalid'})).statusCode,401)
  assert.equal((await call('list',{},auth,'GET')).statusCode,405)
  assert.equal((await call('other',{},auth)).statusCode,400)
})

test('并发编辑只接受一次，禁止空答复及通过办结篡改已发布的回复',async()=>{
  const call=client()
  const {value:{id}}=await call('',{...input(),email:'test@example.org'})
  const item={id,version:1,status:'answered',reply:'回答'}
  assert.equal((await call('update',{...item,reply:' '},auth)).statusCode,400)
  const results=await Promise.all([call('update',item,auth),call('update',{...item,reply:'別の回答'},auth)])
  assert.deepEqual(results.map(r=>r.statusCode).sort(),[200,409])
  assert.equal((await call('update',{...item,version:2,status:'closed',reply:'変更不可'},auth)).statusCode,400)
})

test('无效字段和超限留言拒收，数据库故障不显示成功也不发送邮件',async()=>{
  const call=client()
  for(const change of [{email:'ABC'},{website:'spam'},{consent:false},{ticket:'123'}]) {
    assert.equal((await call('',{...input(),...change})).statusCode,400)
  }
  assert.equal((await call('',input())).statusCode,429)
  const board=createInbox({mode:'live',adminToken:key,db:{query(){throw Error('private failure')}}})
  let mails=0
  const submit=client(createContactHandler({board,sendMail(){mails++}}))
  const fail=await submit('',input())
  assert.equal(fail.statusCode,503)
  assert.deepEqual(fail.value,{ok:false,code:'unconfirmed'})
  assert.equal(mails,0)
})

test('预览环境、缺数据库、误用演练密钥时均不会启用正式留言',async()=>{
  const env={CONTACT_CHANNEL:'inbox',CONTACT_ADMIN_TOKEN:key,CONTACT_DATABASE_URL:'postgresql://db.invalid/test',CONTACT_GMAIL_APP_PASSWORD:'aaaa bbbb cccc dddd'}
  for(const overrides of [{VERCEL_ENV:'preview'},{CONTACT_DATABASE_URL:''},{CONTACT_DATABASE_CA:'broken-ca'},{CONTACT_ADMIN_TOKEN:'kochu-local-practice-no-real-orders'}]){
    const api=client(buildContactHandler({...env,...overrides}))
    assert.deepEqual((await api('',null,{},'GET')).value,{enabled:false})
    assert.equal((await api('',input())).statusCode,503)
  }
  const ready=client(buildContactHandler(env))
  assert.deepEqual((await ready('',null,{},'GET')).value,{enabled:true,channel:'inbox',mode:'live'})
})
