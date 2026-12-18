import { createHash, createHmac, randomUUID } from 'node:crypto'
import { store } from './shop-db.mjs'
import { sku } from './shop-stripe.mjs'
import { customerMessage } from './shop-notify.mjs'

export class ShopError extends Error {
  constructor(status, code) {
    super(code)
    this.status = status
  }
}
export function requireShop(value, status = 400, code = 'BAD_REQUEST') {
  if (!value) throw new ShopError(status, code)
}
const exists = data => requireShop(data, 404, 'NOT_FOUND')
const compatible = condition => requireShop(condition, 409, 'CONFLICT')
const timestamp = ms => new Date(ms).toISOString()
const bounded = (n, max) => Number.isSafeInteger(n) && n >= 0 && n <= max
const maxQuantity = 10
const duration = 35 * 60 * 1000

export const closed = {
  mode: 'closed', available: false, price: null, shipping: null, stock: 0, maxQuantity, terms: null,
}

function delivery(order, session) {
  const intent = session.payment_intent
  const charge = intent?.latest_charge
  const shipping = session.collected_information?.shipping_details ?? session.shipping_details
  const address = shipping?.address
  const customer = session.customer_details
  const valid = session.status === 'complete' && session.mode === 'payment' &&
    session.currency === 'jpy' && session.amount_total === order.total &&
    session.shipping_cost?.amount_total === order.shipping &&
    intent?.status === 'succeeded' && intent.currency === 'jpy' && intent.amount_received === order.total &&
    intent.metadata?.orderId === order.orderId && intent.metadata?.sku === sku &&
    charge?.paid && charge.captured && charge.amount === order.total &&
    address?.country === 'JP' && address.postal_code && address.line1 && shipping.name &&
    customer?.email && customer.phone
  if (!valid) return false
  Object.assign(order, {
    name: shipping.name, email: customer.email, phone: customer.phone,
    postalCode: address.postal_code,
    address: [address.state, address.city, address.line1, address.line2].filter(Boolean).join(' '),
    paymentId: intent.id, paidAt: timestamp(charge.created * 1000),
  })
  return true
}

export function shopService(config, db, payments, clock = Date.now) {
  const { mode, price, shipping, terms } = config
  const orders = store(db, mode)
  const notificationsEnabled = !!(mode === 'live' && config.origin === 'https://kochuhealthcare.com' &&
    typeof config.notify === 'function')

  async function release(id, sessionId) {
    return orders.write(async tx => {
      const order = await tx.order(id)
      if (order?.status !== 'pending' || order.sessionId !== sessionId) return
      order.status = 'expired'
      tx.stock += order.quantity
      await tx.save(order)
    })
  }

  // 付款返回网址和 webhook 都只触发 Stripe 服务端复核，不信任客户端报送的支付状态。
  async function sync(id, sessionId) {
    const { session, refunded, hold } = await payments.snapshot(sessionId)
    requireShop(session.id === sessionId && session.livemode === (mode === 'live') &&
      session.metadata?.sku === sku && session.metadata?.orderId === id &&
      session.client_reference_id === id, 409, 'CONFLICT')
    return orders.write(async tx => {
      const order = await tx.order(id)
      exists(order)
      compatible(!order.sessionId || order.sessionId === session.id)
      order.sessionId = session.id
      if (session.payment_status === 'paid') {
        if (order.status === 'pending' || order.status === 'expired') {
          const intent = session.payment_intent
          if (intent?.metadata?.orderId === id && intent.metadata.sku === sku && intent.id) {
            order.paymentId = intent.id
          }
          const ready = delivery(order, session)
          // 已释放库存后收到迟到扣款时必须人工核对，不能再次自动占库或直接发货。
          order.status = ready && order.status === 'pending' ? 'paid' : 'review'
        }
        if (refunded > order.refunded) {
          order.refunded = refunded
          order.status = refunded === order.total ? 'refunded' : 'partial_refund'
        }
        if (hold && !order.refunded) order.status = 'review'
      } else if (session.status === 'expired' && order.status === 'pending') {
        order.status = 'expired'
        tx.stock += order.quantity
      }
      await tx.save(order)
      return order
    })
  }

  async function syncPending(id, sessionId) {
    // 查询付款状态的多个标签页及多个服务实例共享数据库冷却期。Stripe 回调独立处理。
    if (mode !== 'demo') {
      const current = await orders.write(async tx => {
        const order = await tx.order(id)
        exists(order)
        if (order.status !== 'pending' || order.checkAfter > clock()) return order
        order.checkAfter = clock() + 15000
        await tx.save(order)
        return null
      })
      if (current) return current
    }
    return sync(id, sessionId)
  }

  async function sweep() {
    // 优先由过期 webhook 释放库存。漏投时在下一次访问补偿，Stripe 暂不可用时保守保留。
    const due = await orders.due(clock())
    await Promise.allSettled(due.map(({ id, session_id }) =>
      session_id ? syncPending(id, session_id) : release(id, null)))
  }

  async function checkout(input, ip) {
    requireShop(config.open, 503, 'CLOSED')
    const { quantity, requestId, lang } = input
    requireShop(typeof requestId === 'string' &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestId) &&
      bounded(quantity, maxQuantity) && quantity > 0 && ['ja','zh','en'].includes(lang))
    requireShop(price === input.price && shipping === input.shipping, 409, 'PRICE_CHANGED')
    const hash = createHash('sha256').update(requestId).digest('hex')
    const buyer = createHmac('sha256', config.adminToken).update(ip).digest('hex')
    await sweep()
    const order = await orders.write(async tx => {
      const previous = await tx.request(hash)
      const now = clock()
      if (previous) {
        compatible(previous.quantity === quantity && previous.total === price * quantity + shipping &&
          previous.shipping === shipping && previous.status === 'pending' && previous.expires > now)
        return previous
      }
      const { recent, active } = await tx.count(buyer, now - 3600000)
      requireShop(mode === 'demo' || (active < 2 && recent < 12), 429, 'RATE_LIMITED')
      requireShop(tx.stock >= quantity, 409, 'OUT_OF_STOCK')
      tx.stock -= quantity
      const record = {
        orderId: randomUUID(), status: 'pending', quantity, total: price * quantity + shipping,
        shipping, lang, createdAt: timestamp(now), paidAt: null, shippedAt: null,
        carrier: null, tracking: null, name: null, email: null, phone: null,
        postalCode: null, address: null, refunded: 0, paymentId: null,
      }
      const expires = Math.floor((now + duration) / 1000) * 1000
      await tx.insert(record, hash, buyer, now, expires)
      return { ...record, expires, sessionId: null }
    })
    // Stripe 请求超时可能已创建会话，保留原预约至到期，重试使用原订单幂等键。
    const session = order.sessionId
      ? await payments.retrieve(order.sessionId)
      : await payments.create(order, order.lang)
    compatible(session.status === 'open' && session.url && session.livemode === (mode === 'live') &&
      session.metadata?.orderId === order.orderId && session.metadata.sku === sku)
    await orders.write(async tx => {
      const current = await tx.order(order.orderId)
      compatible(current.status === 'pending' && (!current.sessionId || current.sessionId === session.id))
      current.sessionId = session.id
      await tx.save(current)
    })
    return { url: session.url, orderId: order.orderId }
  }

  async function webhook(raw, signature) {
    let event
    try { event = payments.verify(raw, signature) }
    catch { throw new ShopError(400, 'BAD_SIGNATURE') }
    requireShop(event.livemode === (mode === 'live'))
    const obj = event.data.object
    if (['checkout.session.completed','checkout.session.expired','checkout.session.async_payment_succeeded',
      'checkout.session.async_payment_failed'].includes(event.type)) {
      if (obj.metadata?.sku === sku) {
        const order = await orders.order(obj.metadata.orderId)
        requireShop(order, 503, 'UNAVAILABLE')
        await sync(order.orderId, obj.id)
      }
    } else if (['charge.refunded','charge.dispute.created','refund.created','refund.updated',
      'refund.failed'].includes(event.type) && typeof obj.payment_intent === 'string') {
      const order = await orders.payment(obj.payment_intent)
      // 退款若先于完成通知到达，完成通知中的实时快照也会复核退款。
      if (order?.sessionId) await sync(order.orderId, order.sessionId)
    }
    return { received: true }
  }

  async function update(input) {
    const { orderId, action, carrier, tracking } = input
    requireShop(typeof orderId === 'string' && orderId.length === 36)
    requireShop(['pack','ship','support','resolve'].includes(action))
    if (action === 'ship') {
      requireShop(['yamato','sagawa','japanpost','other'].includes(carrier) &&
        typeof tracking === 'string' && /^[a-zA-Z0-9-]{6,40}$/.test(tracking) && /\d/.test(tracking))
    }
    const previous = await orders.order(orderId)
    exists(previous)
    if (['ship','pack','resolve'].includes(action)) {
      compatible(previous.sessionId && previous.paidAt)
      await sync(orderId, previous.sessionId)
    }
    return orders.write(async tx => {
      const order = await tx.order(orderId)
      if (action === 'pack') {
        compatible(order.status === 'paid')
        order.status = 'packing'
      } else if (action === 'ship') {
        compatible(order.status === 'packing')
        Object.assign(order, { status: 'shipped', carrier, tracking, shippedAt: timestamp(clock()) })
      } else if (action === 'support') {
        compatible(['paid','packing','shipped'].includes(order.status))
        order.previousStatus = order.status
        order.status = 'support'
      } else {
        compatible(order.status === 'support')
        order.status = order.previousStatus
        delete order.previousStatus
      }
      await tx.save(order)
      return { ok: true }
    })
  }

  async function notify(input) {
    requireShop(notificationsEnabled, 503, 'UNAVAILABLE')
    const {orderId, kind} = input
    requireShop(Object.keys(input).length === 2 && typeof orderId === 'string' && orderId.length === 36 &&
      (kind === 'shipping' || kind === 'confirmation'))
    const field = kind === 'shipping' ? 'shippingMail' : 'confirmationMail'
    const eligible = order => {
      exists(order)
      compatible(order.sessionId && order.paidAt && !order.refunded && !order[field] &&
        (kind === 'shipping' ? order.status === 'shipped' && order.tracking && order.carrier :
          ['paid','packing'].includes(order.status)))
    }
    const order = await orders.order(orderId)
    eligible(order)
    await sync(orderId, order.sessionId)
    // 先持久化占位，再在事务外调用 SMTP。超时或进程中断时防止重复投递。
    const message = await orders.write(async tx => {
      const current = await tx.order(orderId)
      eligible(current)
      const mail = customerMessage(current, kind)
      compatible(mail)
      current[field] = 'sending'
      await tx.save(current)
      return mail
    })
    let accepted = false
    try { accepted = await config.notify(message) === true }
    catch { /* 连接超时无法判断 Gmail 是否已接收，只允许人工核实。 */ }
    await orders.write(async tx => {
      const current = await tx.order(orderId)
      current[field] = accepted ? 'sent' : 'uncertain'
      await tx.save(current)
    })
    requireShop(accepted, 503, 'UNAVAILABLE')
    return { ok:true }
  }

  return {
    checkout, update, webhook, notify,
    async catalog() {
      if (!config.open) return closed
      await sweep()
      const stock = await orders.stock()
      return { mode, price, shipping, stock, terms, maxQuantity, available: stock > 0 }
    },
    async status(sessionId) {
      requireShop(/^cs_(?:demo|test|live)_[a-zA-Z0-9_-]{15,250}$/.test(sessionId))
      let order = await orders.session(sessionId)
      exists(order)
      if (order.status === 'pending') order = await syncPending(order.orderId, sessionId)
      const { orderId, status, quantity, total, carrier, tracking } = order
      return { orderId, status, quantity, total, carrier, tracking, mode }
    },
    async list(offset) {
      requireShop(bounded(offset, 10000000))
      await sweep()
      return { mode, notificationsEnabled, stock: await orders.stock(), ...await orders.list(offset) }
    },
    stock({stock, expected}) {
      requireShop(bounded(stock, 100000) && bounded(expected, 10000000))
      return orders.write(async tx => {
        compatible(tx.stock === expected)
        tx.stock = stock
        return { ok: true }
      })
    },
  }
}
