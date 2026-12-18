import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { createDemoHandler } from '../server/shop-demo.mjs'
import { createContactHandler } from '../server/contact.mjs'
import { demoInbox } from '../server/inquiry-demo.mjs'
import { fileURLToPath } from 'node:url'

// 演练只允许回环地址、虚构订单和内存库存，绝不读取生产支付或邮件配置。
const port = Number(process.argv[2] || 4178)
const shop = createDemoHandler({dbPath:':memory:',adminToken:'kochu-local-practice-no-real-orders'})
const board = demoInbox('kochu-local-practice-no-real-orders')
const contacts = new Map(['127.0.0.1','localhost'].map(host => [
  host+':'+port, createContactHandler({board,origin:'http://'+host+':'+port}),
]))
const folder = new URL('../dist/',import.meta.url)
const headers = JSON.parse(await readFile(new URL('../vercel.json',import.meta.url),'utf8')).headers[0].headers
const types = {html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',jpg:'image/jpeg',mp4:'video/mp4',webp:'image/webp',woff2:'font/woff2'}
await readFile(fileURLToPath(new URL('index.html',folder)))
createServer(async (req,res)=>{
  if (!['127.0.0.1:'+port,'localhost:'+port].includes(req.headers.host)) { res.writeHead(403); return res.end() }
  try {
    const {pathname}=new URL(req.url,'http://localhost')
    if(pathname==='/api/shop')return await shop(req,res)
    if(pathname==='/api/contact')return await contacts.get(req.headers.host)(req,res)
    const file=pathname==='/'?'index.html':pathname.slice(1)
    if(!/^(?:assets\/)?[a-zA-Z0-9_\-]+\.(?:html|css|js|jpg|mp4|webp|woff2)$/.test(file))throw Error()
    const bytes=await readFile(new URL(file,folder))
    for (const {key,value} of headers)res.setHeader(key,value)
    res.writeHead(200,{'Content-Type':types[file.split('.').pop()],'Cache-Control':'no-store'})
    res.end(bytes)
  }catch{if(!res.headersSent)res.writeHead(404);res.end()}
}).listen(port,'127.0.0.1',()=>console.log('本机演练 http://127.0.0.1:'+port))
