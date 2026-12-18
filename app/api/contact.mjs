import nodemailer from 'nodemailer'
import { z } from 'zod'
import { createContactHandler, mailbox } from '../server/contact.mjs'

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
