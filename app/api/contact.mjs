import nodemailer from 'nodemailer'
import { z } from 'zod'
import { createContactHandler, gmailAccount, mailbox } from '../server/contact.mjs'
import { createInbox } from '../server/inquiries.mjs'
import { productionDB } from '../server/shop-db.mjs'

function sender(env) {
  // 指定外部发信服务后，配置不全时禁用发信，避免误用另一个账号发送。
  if (Object.keys(env).some(key => key.startsWith('CONTACT_SMTP_'))) {
    const host = env.CONTACT_SMTP_HOST?.trim()
    const port = env.CONTACT_SMTP_PORT?.trim() ?? '465'
    const user = env.CONTACT_SMTP_USER?.trim()
    const pass = env.CONTACT_SMTP_PASSWORD
    const from = env.CONTACT_SMTP_FROM?.trim()
    if (!host?.includes('.') || !z.hostname().safeParse(host).success ||
        !['465', '587'].includes(port) || !user || !pass?.trim() ||
        /[\r\n\0]/.test(user + pass) || !z.email().max(254).safeParse(from).success) return null
    return { host, port: Number(port), user, pass, from }
  }
  const pass = env.CONTACT_GMAIL_APP_PASSWORD?.replace(/\s/g, '')
  if (!/^[A-Za-z0-9]{16}$/.test(pass ?? '')) return null
  return { host: 'smtp.gmail.com', port: 465, user: gmailAccount, pass, from: gmailAccount }
}

function mailDelivery(env, createTransport) {
  const config = sender(env)
  const inbox = (env.CONTACT_INBOX ?? mailbox).trim()
  if (!config || !z.email().max(254).safeParse(inbox).success) return null

  const smtp = createTransport({
    host: config.host, port: config.port,
    secure: config.port === 465,
    requireTLS: config.port === 587,
    tls: { minVersion: 'TLSv1.2', rejectUnauthorized: true },
    auth: { user: config.user, pass: config.pass },
    connectionTimeout: 5000,
    greetingTimeout: 4000,
    socketTimeout: 8000,
    disableFileAccess: true,
    disableUrlAccess: true,
    logger: false,
    debug: false,
  })
  return { sendMail: message => smtp.sendMail(message), inbox, from: config.from }
}

// 固定投递地址和字段，邮件提醒不复制正文、姓名、订单号、查询码或浏览器请求头。
function netlifyNotice(origin, post) {
  return async (receipt, email) => {
    if (origin !== 'https://kochuhealthcare.com') return false
    const response = await post(origin + '/__forms.html', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ 'form-name': 'kochu-inquiry', receipt, email, trap: '' }),
      redirect: 'error',
      signal: AbortSignal.timeout(5000),
    })
    return response.ok
  }
}

export function buildContactHandler(env, createTransport = nodemailer.createTransport, connect = productionDB, post = fetch) {
  const origin = env.CONTACT_ORIGIN
  const manual = () => createContactHandler({ sendMail: null, origin })
  if ((env.VERCEL_ENV && env.VERCEL_ENV !== 'production') ||
      (env.CONTEXT && env.CONTEXT !== 'production')) return manual()
  let board
  if (env.CONTACT_CHANNEL === 'inbox') {
    const url = env.CONTACT_DATABASE_URL || env.SHOP_DATABASE_URL
    if (!/^postgres(?:ql)?:\/\//.test(url || '') ||
        (origin && !/^https:\/\/[a-z0-9.-]+$/.test(origin))) return manual()
    try {
      board = createInbox({ db: connect(url, env.CONTACT_DATABASE_CA), adminToken: env.CONTACT_ADMIN_TOKEN, mode: 'live' })
    } catch { return manual() }
    if (env.CONTACT_NOTIFY_EMAIL === 'netlify') {
      return createContactHandler({ board, origin, notifyReceipt: netlifyNotice(origin, post) })
    }
    if (env.CONTACT_NOTIFY_EMAIL !== '1') return createContactHandler({ board, origin })
  } else if (env.CONTACT_CHANNEL && env.CONTACT_CHANNEL !== 'mail') return manual()

  // 留言库优先。若已开启通知但邮件配置不可用，仍受理留言并记录通知失败。
  let delivery
  try { delivery = mailDelivery(env, createTransport) }
  catch { delivery = null }
  return createContactHandler({ board, origin, notifyEmail: Boolean(board), ...delivery })
}

export default buildContactHandler(process.env)
