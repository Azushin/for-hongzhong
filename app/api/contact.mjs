import nodemailer from 'nodemailer'
import { z } from 'zod'
import { createContactHandler, mailbox } from '../server/contact.mjs'
import { createInbox } from '../server/inquiries.mjs'
import { productionDB } from '../server/shop-db.mjs'

function sender(env) {
  // 指定外部发信服务后，配置不全时保持手动模式，避免误用另一个账号发送。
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
  return { host: 'smtp.gmail.com', port: 465, user: mailbox, pass, from: mailbox }
}

export function buildContactHandler(env, createTransport = nodemailer.createTransport) {
  const origin = env.CONTACT_ORIGIN
  const manual = () => createContactHandler({ sendMail: null, origin })
  if (env.VERCEL_ENV && env.VERCEL_ENV !== 'production') return manual()
  // 留言与邮件互斥，留言配置出错时绝不转发至其他服务。
  if (env.CONTACT_CHANNEL === 'inbox') {
    const url = env.CONTACT_DATABASE_URL || env.SHOP_DATABASE_URL
    if (!/^postgres(?:ql)?:\/\//.test(url || '') ||
        (origin && !/^https:\/\/[a-z0-9.-]+$/.test(origin))) return manual()
    try {
      const board = createInbox({ db:productionDB(url), adminToken:env.CONTACT_ADMIN_TOKEN, mode:'live' })
      return createContactHandler({board, origin})
    } catch { return manual() }
  }
  if (env.CONTACT_CHANNEL && env.CONTACT_CHANNEL !== 'mail') return manual()
  const config = sender(env)
  const inbox = (env.CONTACT_INBOX ?? mailbox).trim()
  if (!config || !z.email().max(254).safeParse(inbox).success) return manual()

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
  return createContactHandler({
    sendMail: message => smtp.sendMail(message),
    origin, inbox, from: config.from,
  })
}

export default buildContactHandler(process.env)
