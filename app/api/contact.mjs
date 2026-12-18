import nodemailer from 'nodemailer'
import { createContactHandler, mailbox } from '../server/contact.mjs'

const password = process.env.CONTACT_GMAIL_APP_PASSWORD?.replace(/\s/g, '')
const configured = /^[A-Za-z0-9]{16}$/.test(password ?? '') &&
  (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === 'production')
const smtp = configured ? nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 465,
  secure: true,
  auth: { user: mailbox, pass: password },
  connectionTimeout: 5000,
  greetingTimeout: 4000,
  socketTimeout: 8000,
  disableFileAccess: true,
  disableUrlAccess: true,
  logger: false,
  debug: false,
}) : null

export default createContactHandler({
  sendMail: smtp ? (message) => smtp.sendMail(message) : null,
  origin: process.env.CONTACT_ORIGIN,
})
