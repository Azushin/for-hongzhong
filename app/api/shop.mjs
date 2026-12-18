import { productionDB } from '../server/shop-db.mjs'
import { stripePayments } from '../server/shop-stripe.mjs'
import { shopService } from '../server/shop-service.mjs'
import { httpShop } from '../server/shop-http.mjs'
import { gmailNotifications } from '../server/shop-notify.mjs'

// 验签必须使用原始请求体，不能重新序列化 JSON。
export const config = { api:{ bodyParser:false } }

export function buildHandler(env) {
  const mode = env.SHOP_MODE
  const origin = env.SHOP_ORIGIN
  const adminToken = env.SHOP_ADMIN_TOKEN
  const key = env.STRIPE_SECRET_KEY
  const secret = env.STRIPE_WEBHOOK_SECRET
  const dbUrl = env.SHOP_DATABASE_URL
  if (!['live','test'].includes(mode) ||
      !/^https:\/\/[a-z0-9.-]+$/.test(origin || '') ||
      !/^[!-~]{32,200}$/.test(adminToken || '') ||
      !key?.startsWith('sk_' + mode + '_') || !secret?.startsWith('whsec_') ||
      !/^postgres(?:ql)?:\/\//.test(dbUrl || '') ||
      (mode === 'live' && env.VERCEL_ENV && env.VERCEL_ENV !== 'production')) {
    return httpShop(null, null)
  }
  const price = Number(env.SHOP_PRICE_JPY)
  const shipping = Number(env.SHOP_SHIPPING_JPY)
  const terms = {
    sellerContact:env.SHOP_SELLER_CONTACT?.trim(),
    dispatch:env.SHOP_DISPATCH?.trim(),
    delivery:env.SHOP_DELIVERY?.trim(),
    returns:env.SHOP_RETURNS?.trim(),
  }
  // 暂停销售时仍受理旧订单、发货和退款通知。
  const open = env.SHOP_SALES_OPEN === 'yes' && env.SHOP_TERMS_APPROVED === 'yes' &&
    /^\d+$/.test(env.SHOP_PRICE_JPY) && price >= 50 && price <= 9000000 &&
    /^\d+$/.test(env.SHOP_SHIPPING_JPY) && shipping <= 100000 &&
    Object.values(terms).every(s => s && s.length <= 300)
  const settings = { mode, origin, price, shipping, adminToken, terms, open }
  settings.notify = gmailNotifications(settings, env.CONTACT_GMAIL_APP_PASSWORD)
  const gateway = stripePayments(settings, key, secret)
  return httpShop(settings, shopService(settings, productionDB(dbUrl), gateway))
}

let handler
export default function shop(req, res) {
  try { handler ??= buildHandler(process.env) }
  catch { return httpShop(null, null)(req, res) }
  return handler(req, res)
}
