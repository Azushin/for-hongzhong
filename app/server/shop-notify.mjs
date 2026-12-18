import nodemailer from 'nodemailer'
import { z } from 'zod'
import { gmailAccount, mailbox } from './contact.mjs'
import { title } from './shop-stripe.mjs'

const companies = {yamato:'ヤマト運輸', sagawa:'佐川急便', japanpost:'日本郵便', other:'その他'}

export function gmailNotifications(settings, appPassword) {
  const password = appPassword?.replace(/\s/g, '')
  if (settings.mode !== 'live' || settings.origin !== 'https://kochuhealthcare.com' ||
      !/^[A-Za-z0-9]{16}$/.test(password ?? '')) return null
  const smtp = nodemailer.createTransport({
    host:'smtp.gmail.com', port:465, secure:true, auth:{ user:gmailAccount, pass:password },
    connectionTimeout:5000, greetingTimeout:4000, socketTimeout:8000,
    disableFileAccess:true, disableUrlAccess:true, logger:false, debug:false,
  })
  return async message => {
    const {accepted} = await smtp.sendMail(message)
    return accepted?.length === 1 && String(accepted[0]).toLowerCase() === message.to.address.toLowerCase()
  }
}

// 顾客地址、电话、后台密钥与支付编号均不进入通知，收件人只从该笔订单读取。
export function customerMessage(order, kind) {
  if (!z.email().max(254).safeParse(order.email).success ||
      !/^cs_live_[A-Za-z0-9_-]{15,250}$/.test(order.sessionId)) return null
  const shipped = kind === 'shipping'
  const subject = shipped ? '商品発送のお知らせ' : 'ご注文とお支払いの確認'
  const lines = [
    '鴻衷株式会社をご利用いただき、ありがとうございます。',
    shipped ? 'ご注文の商品を発送いたしました。' : 'ご注文とお支払いを確認いたしました。',
    '', 'ご注文番号　' + order.orderId, title + '　' + order.quantity + '箱',
  ]
  if (shipped) {
    lines.push('配送会社　' + companies[order.carrier], 'お問い合わせ番号　' + order.tracking,
      '配送状況の反映には時間がかかる場合がございます。')
  } else {
    lines.push('お支払い合計（税込・送料込）　' + order.total.toLocaleString('ja-JP') + '円')
  }
  lines.push('', 'ご注文状況の確認',
    'https://kochuhealthcare.com/#/order?session_id=' + order.sessionId,
    'お客様専用のリンクです。第三者への共有はお控えください。',
    '', 'ご不明な点はこのメールにご返信ください。', '鴻衷株式会社')
  return {
    from:{ name:'鴻衷株式会社', address:gmailAccount }, to:{address:order.email}, replyTo:mailbox,
    subject:'【鴻衷】' + subject + ' / ' + order.orderId,
    text:lines.join('\n'),
  }
}
