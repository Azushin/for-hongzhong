import shop, { buildHandler } from '../../api/shop.mjs'
import { respond } from '../../server/netlify-http.mjs'

const closed = buildHandler({})
export const config = { path: '/api/shop' }
export default async function checkout(request, context) {
  // 生产商户只允许公司指定的正式来源，预览分支一律禁止操作真实订单。
  const production = context.deploy?.context === 'production'
  const rightOrigin = new URL(request.url).origin === process.env.SHOP_ORIGIN
  const allowed = rightOrigin && (production || process.env.SHOP_MODE === 'test')
  return respond(allowed ? shop : closed, request, context)
}
