import Stripe from 'stripe'

export const sku = 'kochu-xigui-30g'
export const title = '雲南・昔帰 プーアル生茶 ギフトセット（茶葉 6g × 5袋）'

/** @returns {Stripe.Checkout.SessionCreateParams} */
export function checkoutParameters(config, order, lang) {
  const metadata = { sku, orderId: order.orderId }
  return {
    mode: 'payment', locale: lang, allowed_payment_method_types: ['card'],
    adaptive_pricing: { enabled: false },
    client_reference_id: order.orderId,
    metadata, payment_intent_data: { metadata },
    line_items: [{
      price_data: { currency: 'jpy', unit_amount: config.price, product_data: { name: title } },
      quantity: order.quantity,
    }],
    shipping_address_collection: { allowed_countries: ['JP'] },
    phone_number_collection: { enabled: true },
    shipping_options: [{ shipping_rate_data: {
      type: 'fixed_amount', display_name: '日本国内配送',
      fixed_amount: { currency: 'jpy', amount: config.shipping },
    } }],
    custom_text: { submit: { message:
      config.terms.dispatch + ' / ' + config.terms.delivery + ' / ' + config.terms.returns } },
    expires_at: Math.floor(order.expires / 1000),
    success_url: config.origin + '/#/order?session_id={CHECKOUT_SESSION_ID}',
    cancel_url: config.origin + '/#/shop?cancel=1',
  }
}

export function stripePayments(config, secret, webhookSecret) {
  const stripe = new Stripe(secret, { timeout: 8000, maxNetworkRetries: 1 })
  return {
    create: (order, lang) => stripe.checkout.sessions.create(
      checkoutParameters(config, order, lang), { idempotencyKey: 'checkout-' + order.orderId }),
    retrieve: id => stripe.checkout.sessions.retrieve(id),
    verify: (raw, signature) => stripe.webhooks.constructEvent(raw, signature, webhookSecret),
    async snapshot(id) {
      const session = await stripe.checkout.sessions.retrieve(id, {
        expand: ['payment_intent.latest_charge'],
      })
      const intent = session.payment_intent
      // Stripe 可能仅返回关联对象的编号，缺失明细时交由订单核对流程拦截。
      const latest = typeof intent === 'string' ? null : intent?.latest_charge
      const charge = typeof latest === 'string' ? null : latest
      // 退款中的订单也要暂停发货；仅将 Stripe 确认成功的退款计入金额。
      let refunded = 0
      let hold = !!charge?.disputed
      if (session.payment_status === 'paid' && charge?.id) {
        for await (const refund of stripe.refunds.list({ charge: charge.id, limit: 100 })) {
          if (refund.status === 'succeeded') refunded += refund.amount
          else if (refund.status !== 'canceled') hold = true
        }
        if (charge.amount_refunded !== refunded) hold = true
      }
      return { session, refunded, hold }
    },
  }
}
