import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  ArrowLeft, Check, ChevronDown, ClipboardCopy, Leaf, LockKeyhole, LogOut,
  Mail, PackageCheck, Printer, RefreshCw, Search, Truck,
} from 'lucide-react'
import './orders.css'

const statuses = {
  pending: '待付款', expired: '已过期', paid: '待备货', packing: '备货中',
  shipped: '已交寄', support: '售后中', refunded: '已退款',
  partial_refund: '部分退款', review: '需核对',
}
const carriers = { yamato: 'ヤマト運輸', sagawa: '佐川急便', japanpost: '日本郵便', other: 'その他' }
const modes = { demo: '本地演练', test: '测试环境', live: '正式订单' }
const product = '雲南・昔帰 プーアル生茶 ギフトセット（茶葉 6g × 5袋）'
const filters = [
  { name: '全部', states: [] }, { name: '待备货', states: ['paid'] },
  { name: '备货中', states: ['packing'] }, { name: '已交寄', states: ['shipped'] },
  { name: '售后与核对', states: ['support', 'review', 'partial_refund', 'refunded'] },
  { name: '未付款', states: ['pending', 'expired'] },
]
type Carrier = keyof typeof carriers
type MailStatus = 'sending' | 'sent' | 'uncertain'
type MailKind = 'confirmation' | 'shipping'
type Order = {
  orderId: string
  status: keyof typeof statuses
  quantity: number
  total: number
  shipping: number
  createdAt: string
  paidAt: string | null
  shippedAt: string | null
  carrier: Carrier | null
  tracking: string | null
  name: string | null
  email: string | null
  phone: string | null
  postalCode: string | null
  address: string | null
  refunded: number
  paymentId: string | null
  confirmationMail?: MailStatus
  shippingMail?: MailStatus
}
type Page = { mode: keyof typeof modes; stock: number; hasMore: boolean; orders: Order[]; notificationsEnabled: boolean }
type Change =
  | { action: 'notify'; orderId: string; kind: MailKind }
  | { action: 'stock'; expected: number; stock: number }
  | { action: 'pack' | 'support' | 'resolve'; orderId: string }
  | { action: 'ship'; orderId: string; carrier: Carrier; tracking: string }
type Mutate = (change: Change) => void

const time = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
})
const yen = new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY' })
function date(value: string) { return time.format(new Date(value)) }

const errors: Record<number, string> = {
  400: '请检查输入。运单号请用 6 至 40 位英文字母、数字或短横线，至少包含一个数字。',
  401: '密钥无效或已更换，请重新输入后台访问密钥。',
  403: '无权执行该操作，请核对访问来源和店主权限。',
  404: '找不到订单或服务入口，请刷新或确认服务已部署。',
  409: '订单状态或库存已变化，请刷新后复核。',
  429: '请求过于频繁，请稍后重试。',
  503: '订单服务尚未配置或暂时不可用，请检查服务端配置和数据库。',
}
class RequestError extends Error {
  status: number
  constructor(status: number) {
    super(errors[status] || '未能读取订单服务，请检查网络连接。')
    this.status = status
  }
}

// 密钥只随同源请求发送，避免被重定向转发、写入网址或保存在客户端存储中。
async function request(token: string, signal: AbortSignal, path: string, body?: object) {
  if (!window.isSecureContext) throw new Error('请通过 HTTPS 或本机开发地址打开后台。')
  const response = await fetch('/api/shop?action=' + path, {
    method: body ? 'POST' : 'GET', credentials: 'omit', redirect: 'error',
    cache: 'no-store', referrerPolicy: 'same-origin', signal,
    headers: { Authorization: 'Bearer ' + token, ...(body && { 'Content-Type': 'application/json' }) },
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!response.ok) throw new RequestError(response.status)
  if (!response.headers.get('content-type')?.includes('application/json')) throw new RequestError(503)
  return response.json()
}

function StockForm({ stock, change }: { stock: number; change: Mutate }) {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(String(stock))
  if (!editing) return (
    <div className="hz-stock">
      <span>可售库存</span><strong>{stock}</strong> 盒
      <button type="button" className="hz-text" onClick={() => setEditing(true)}>调整</button>
    </div>
  )
  return (
    <form className="hz-stock" onSubmit={event => {
      event.preventDefault()
      const next = Number(value)
      if (window.confirm('将可售库存从 ' + stock + ' 盒调整至 ' + next + ' 盒？请确认已扣除预留量。')) {
        change({ action: 'stock', stock: next, expected: stock })
        setEditing(false)
      }
    }}>
      <label htmlFor="hz-qty">可售盒数</label>
      <input id="hz-qty" type="number" inputMode="numeric" enterKeyHint="done" required min="0" max="100000" step="1"
        value={value} onChange={e => setValue(e.target.value)} />
      <button type="submit" className="hz-primary" disabled={value === '' || Number(value) === stock}>保存</button>
      <button className="hz-text" type="button" onClick={() => { setEditing(false); setValue(String(stock)) }}>取消</button>
    </form>
  )
}

function Dispatch({ orderId, change }: { orderId: string; change: Mutate }) {
  const [carrier, setCarrier] = useState('')
  const [tracking, setTracking] = useState('')
  return (
    <form className="hz-dispatch" onSubmit={event => {
      event.preventDefault()
      if (window.confirm('登记 ' + orderId + ' 已交寄？\n' + carriers[carrier as Carrier] + '  ' + tracking + '\n保存后需另行通知买家。')) {
        change({ action: 'ship', orderId, carrier: carrier as Carrier, tracking })
      }
    }}>
      <h3><Truck size={19} /> 交寄登记</h3>
      <p>用承运商面单实际寄出后再登记。此处不会预约取件或发送邮件。</p>
      <div className="hz-tracking">
        <label>承运商
          <select required value={carrier} onChange={event => setCarrier(event.target.value)}>
            <option value="">选择承运商</option>
            {Object.entries(carriers).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        <label>追踪单号
          <input type="text" autoComplete="off" autoCapitalize="none" autoCorrect="off" enterKeyHint="done"
            spellCheck={false} required placeholder="6–40 位字母、数字或短横线"
            pattern="(?=.*[0-9])[a-zA-Z0-9\x2d]{6,40}" title="请填写 6 至 40 位英文字母、数字或短横线，至少包含一个数字" maxLength={40}
            value={tracking} onChange={event => setTracking(event.target.value.normalize('NFKC').trim())} />
        </label>
        <button type="submit" className="hz-primary">确认交寄</button>
      </div>
    </form>
  )
}

function OrderNotice({ order, mode, enabled, change }: {
  order: Order
  mode: Page['mode']
  enabled: boolean
  change: Mutate
}) {
  const [feedback, setFeedback] = useState('')
  const manualText = useRef<HTMLTextAreaElement>(null)
  const shipping = order.status === 'shipped'
  const kind = shipping ? 'shipping' : 'confirmation'
  const label = shipping ? '发货通知' : '付款确认'
  const mail = shipping ? order.shippingMail : order.confirmationMail
  const canSend = mode === 'live' && enabled === true && mail == null && !!order.email
  const info = shipping
    ? '含订单查询链接、承运商和追踪单号。'
    : '含本单的订单查询链接。'
  // 手动复制的正文不含私人查询链接，也不含收件地址或支付编号。
  const message = [
    ...(mode !== 'live' ? ['【テスト用・送信禁止】'] : []),
    'このたびはご注文いただき、誠にありがとうございます。',
    shipping ? 'ご注文の商品を発送いたしました。' : 'お支払いを確認いたしました。',
    'ご注文番号 ' + order.orderId,
    product + ' × ' + order.quantity + '箱',
    ...(shipping ? [
      ...(order.carrier && order.carrier !== 'other' ? ['配送会社 ' + carriers[order.carrier]] : []),
      'お問い合わせ番号 ' + order.tracking,
      '配送状況の反映には時間がかかる場合がございます。',
    ] : [
      'お支払金額（税込・送料込み） ' + yen.format(order.total),
      '商品の発送後、改めてご連絡いたします。',
    ]),
    '', '鴻衷株式会社',
  ].join('\n')
  return (
    <div className="hz-note">
      <h3><Mail size={18} />日文{label}</h3>
      <p>收件邮箱 {order.email || '缺失，请先核对资料'}</p>
      {mail === 'sent' && <p role="status">邮件服务已受理。请留意退信，勿重复发送。</p>}
      {(mail === 'sending' || mail === 'uncertain') && <p className="hz-warning">
        {mail === 'sending' ? '正在发送或上次发送中断。' : '发送结果不确定。'}
        请刷新并核对公司 Gmail 已发送邮件，确认前勿重发。
      </p>}
      {!mail && !canSend && <p>本单未启用后台发信。{mode !== 'live' && '测试期间请勿对外发送。'}</p>}
      {shipping && order.carrier === 'other' && <p>其他承运商请优先手动补全配送公司名称再发送。</p>}
      {canSend && <>
        <p>将发送真实邮件，{info}请确认此前未手动发送过。</p>
        <button type="button" className="hz-primary" onClick={() => {
          if (window.confirm(['确认发送真实的日文' + label + '邮件？', order.email, order.orderId,
            info, '发送后不可撤回。请确认尚未发送过。'].join('\n'))) {
            change({ action: 'notify', orderId: order.orderId, kind })
          }
        }}>发送{label}邮件</button>
      </>}
      <details>
        <summary>手动复制日文{label}</summary>
        <p>手动稿不含订单查询链接。请核对发件记录，避免重复通知。</p>
        <textarea ref={manualText} lang="ja" aria-label={'日文' + label + '正文'} rows={7} readOnly value={message} />
        <button type="button" onClick={async () => {
          try {
            await navigator.clipboard.writeText(message)
            setFeedback('已复制，本次操作未发信。')
          } catch {
            // 复制被系统拦截时选中正文，方便通过手机的长按菜单完成复制。
            setFeedback('未能自动复制。请长按正文，选择“全选”后复制。')
            const field = manualText.current
            if (field) {
              field.focus({ preventScroll: true })
              field.select()
              field.setSelectionRange(0, field.value.length)
            }
          }
        }}><ClipboardCopy size={16} />复制通知</button> <span role="status">{feedback}</span>
      </details>
    </div>
  )
}

function OrderDetail({ order: o, change, mode, enabled }: {
  order: Order; change: Mutate; mode: Page['mode']; enabled: boolean
}) {
  const canShip = !!(o.name && o.address && o.postalCode && o.paidAt && !o.refunded)
  const active = ['paid', 'packing', 'shipped'].includes(o.status)
  return (
    <div className="hz-detail">
      <div className="hz-cols">
        <div>
          <h3>收货信息</h3>
          <p>{o.name || '尚无收件资料'}</p>
          {o.postalCode && <p>〒{o.postalCode}</p>}
          <p>{o.address}</p><p>{o.phone}</p><p>{o.email}</p>
        </div>
        <div>
          <h3>金额与进度</h3>
          <p>昔归礼盒 × {o.quantity} 盒 {yen.format(o.total - o.shipping)}</p>
          <p>配送费 {yen.format(o.shipping)}</p>
          <p>订单总额 {yen.format(o.total)}</p>
          {o.refunded > 0 && <p>退款金额 {yen.format(o.refunded)}</p>}
          {o.paidAt && <p>付款 {date(o.paidAt)}</p>}
          {o.shippedAt && <p>交寄 {date(o.shippedAt)}</p>}
          {o.tracking && <p>{o.carrier && carriers[o.carrier]} {o.tracking}</p>}
        </div>
      </div>
      {o.paymentId && <p className="hz-muted">Stripe 支付编号 <span>{o.paymentId}</span></p>}
      {active && !canShip && <p className="hz-warning">收货或付款信息需要复核，请暂停发货。</p>}
      {['review', 'partial_refund', 'refunded', 'support'].includes(o.status) &&
        <p className="hz-warning">暂停发货。退款在 Stripe 后台用支付编号办理。请核对退款记录与实物状态，勿重复退款或发货。</p>}
      {['pending', 'expired'].includes(o.status) && <p className="hz-warning">付款未确认，请勿发货。</p>}
      {active && (
        <div className="hz-actions">
          {o.status === 'paid' && canShip &&
            <button type="button" className="hz-primary" onClick={() => change({ action: 'pack', orderId: o.orderId })}>
              <PackageCheck size={18} />开始备货
            </button>}
          {canShip && <button type="button" onClick={() => window.print()}><Printer size={17} />打印日文随货单</button>}
          <button type="button" className="hz-text" onClick={() => {
            if (window.confirm('将此订单转入售后处理？这一步不会退款。')) change({ action: 'support', orderId: o.orderId })
          }}>转入售后</button>
        </div>
      )}
      {o.status === 'packing' && canShip && <Dispatch orderId={o.orderId} change={change} />}
      {active && canShip && (o.status !== 'shipped' || (o.tracking && o.carrier)) &&
        <OrderNotice key={o.status} order={o} mode={mode} enabled={enabled} change={change} />}
      {o.status === 'support' && <button type="button" onClick={() => {
        if (window.confirm('确认售后已处理，且没有发生或正在等待退款？订单会恢复之前的进度。')) change({ action: 'resolve', orderId: o.orderId })
      }}><Check size={17} />结束售后并恢复进度</button>}
    </div>
  )
}

// 礼盒随货单只列商品和盒数，不打印金额、付款编号或联系方式。
function Slip({ order, mode }: { order: Order; mode: Page['mode'] }) {
  return (
    <article className="hz-slip" lang="ja">
      {mode !== 'live' && <strong>テスト用・出荷不可</strong>}
      <h1>納品明細書</h1>
      <p>ご注文番号 {order.orderId}</p>
      <p>ご注文日時 {date(order.createdAt)}（日本時間）</p>
      <h2>{order.name} 様</h2>
      <table>
        <thead><tr><th>品名</th><th>数量</th></tr></thead>
        <tbody><tr><td>{product}</td><td>{order.quantity} 箱</td></tr></tbody>
      </table>
      <p>お届けした商品に不備がございましたら、ご注文番号を添えてお問い合わせください。</p>
      <p>鴻衷株式会社 kochuhealthcare.com</p>
    </article>
  )
}

function Workbench({ page, change, more }: { page: Page; change: Mutate; more: () => void }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState(0)
  const [open, setOpen] = useState('')
  const expanded = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    // 关闭上一单时页面可能大幅收缩，让刚点开的订单仍在屏幕内。
    const button = expanded.current
    if (!button) return
    const rect = button.getBoundingClientRect()
    if (rect.top < 0 || rect.bottom > (window.visualViewport?.height ?? window.innerHeight) - 88) {
      button.scrollIntoView({ block: 'start' })
    }
  }, [open])
  const term = query.trim().toLowerCase()
  const { orders } = page
  const searched = orders.filter(o => !term || [o.orderId, o.email, o.name, o.tracking, o.paymentId]
    .some(text => text?.toLowerCase().includes(term)))
  const groups = filters.map(f => searched.filter(o => !f.states.length || f.states.includes(o.status)))
  const rows = groups[category]
  const selected = rows.find(o => o.orderId === open)
  return <>
    <div className="hz-tools">
      <label className="hz-search">
        <Search size={19} aria-hidden="true" />
        <input type="search" autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false}
          enterKeyHint="search" aria-label="搜索当前已加载订单" value={query}
          onKeyDown={event => {
            if (event.key === 'Enter' && !event.nativeEvent.isComposing) event.currentTarget.blur()
          }}
          onChange={event => { setQuery(event.target.value); setOpen('') }}
          placeholder="订单号、姓名、邮箱、单号或支付编号" />
      </label>
      <StockForm key={page.stock} stock={page.stock} change={change} />
    </div>
    <div className="hz-filters" role="group" aria-label="订单状态">
      {filters.map((f, i) => <button type="button" key={f.name} aria-pressed={category === i}
        onClick={() => { setCategory(i); setOpen('') }}>{f.name} <span>{groups[i].length}</span></button>)}
    </div>
    {page.hasMore && <p className="hz-loaded">搜索和筛选仅覆盖已加载的 {orders.length} 单。可在下方继续加载。</p>}
    <div className="hz-list">
      <div className="hz-row hz-head" aria-hidden="true">
        <span>订单号 / 下单时间</span><span>收件人</span><span>数量</span><span>总额</span><span>进度</span>
      </div>
      {rows.map(o => <section key={o.orderId}>
        <button className="hz-row" type="button" aria-expanded={open === o.orderId}
          ref={open === o.orderId ? expanded : undefined}
          onClick={() => setOpen(open === o.orderId ? '' : o.orderId)}>
          <span className="hz-number">{o.orderId}<small>{date(o.createdAt)}</small></span>
          <span className="hz-recipient">{o.name || '—'}</span>
          <span className="hz-count">{o.quantity} 盒</span>
          <strong>{yen.format(o.total)}</strong>
          <span className="hz-tag" data-status={o.status}>{statuses[o.status]}</span>
          <ChevronDown size={18} aria-hidden="true" />
        </button>
        {open === o.orderId && <OrderDetail order={o} change={change} mode={page.mode}
          enabled={page.notificationsEnabled} />}
      </section>)}
      {!rows.length && <div className="hz-empty">
        <PackageCheck size={30} />
        <p>{orders.length ? '当前条件下没有匹配订单' : '暂无订单'}</p>
      </div>}
    </div>
    {page.hasMore && <button type="button" className="hz-more" onClick={more}>加载更多订单</button>}
    {selected?.paidAt && selected.name && selected.postalCode && selected.address && !selected.refunded &&
      ['paid', 'packing', 'shipped'].includes(selected.status) && <Slip order={selected} mode={page.mode} />}
  </>
}

export default function Orders() {
  const secret = useRef('')
  const current = useRef<AbortController | null>(null)
  const [page, setPage] = useState<Page | null>(null)
  const [busy, setBusy] = useState(false)
  const [alert, setAlert] = useState('')
  const [notice, setNotice] = useState('')
  const [updated, setUpdated] = useState('')
  const [stale, setStale] = useState(false)
  const errorMessage = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    if (alert) errorMessage.current?.scrollIntoView({ block: 'nearest' })
  }, [alert])

  function lock(reason = '') {
    current.current?.abort()
    current.current = null
    secret.current = ''
    setPage(null)
    setBusy(false)
    setNotice('')
    setAlert(reason)
  }

  useEffect(() => {
    let last = Date.now()
    const activity = () => { last = Date.now() }
    const expire = () => {
      if (secret.current && Date.now() - last > 15 * 60 * 1000) lock('因长时间未操作已退出，请重新登录。')
    }
    const hide = () => lock()
    const timer = window.setInterval(expire, 15000)
    window.addEventListener('pointerdown', activity)
    window.addEventListener('keydown', activity)
    window.addEventListener('pagehide', hide)
    document.addEventListener('visibilitychange', expire)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('pointerdown', activity)
      window.removeEventListener('keydown', activity)
      window.removeEventListener('pagehide', hide)
      document.removeEventListener('visibilitychange', expire)
      current.current?.abort()
      secret.current = ''
    }
  }, [])

  async function sync(change?: Change, more = false) {
    if (current.current) return
    const job = new AbortController()
    current.current = job
    const timeout = window.setTimeout(() => job.abort(), change?.action === 'notify' ? 45000 : 25000)
    setBusy(true)
    setNotice('')
    setAlert('')
    let saved = false
    try {
      if (change?.action === 'notify') {
        // 即使发信接口报冲突或超时，也先重新读取记录，避免客户重复收到同一通知。
        const sending = new AbortController()
        const cancel = () => sending.abort()
        job.signal.addEventListener('abort', cancel)
        const limit = window.setTimeout(cancel, 25000)
        try {
          const response = await request(secret.current, sending.signal, 'notify', {
            orderId: change.orderId, kind: change.kind,
          })
          saved = response?.ok === true
        } catch (err) {
          if (job.signal.aborted || (err instanceof RequestError && [401, 403].includes(err.status))) throw err
        } finally {
          job.signal.removeEventListener('abort', cancel)
          window.clearTimeout(limit)
        }
      } else if (change) {
        const stock = change.action === 'stock'
        const body = stock ? { stock: change.stock, expected: change.expected } : change
        const response = await request(secret.current, job.signal, stock ? 'stock' : 'update', body)
        if (response.ok !== true) throw new RequestError(503)
        saved = true
      }
      // 刷新已加载范围时按单号去重，避免翻页期间插入新订单而重复展示。
      const rows = new Map((more && page ? page.orders : []).map(row => [row.orderId, row]))
      let offset = rows.size
      let result: Page
      do {
        result = await request(secret.current, job.signal, 'orders&offset=' + offset)
        if (!Array.isArray(result?.orders) || !Object.prototype.hasOwnProperty.call(modes, result.mode) || !Number.isInteger(result.stock) ||
          result.orders.some(o => !o?.orderId || !Object.prototype.hasOwnProperty.call(statuses, o.status) || !Number.isFinite(Date.parse(o.createdAt)))) {
          throw new RequestError(503)
        }
        for (const o of result.orders) rows.set(o.orderId, o)
        offset += result.orders.length
      } while (!more && result.hasMore && result.orders.length && offset < (page?.orders.length ?? 0))
      if (current.current !== job) return
      setPage({ ...result, orders: [...rows.values()] })
      setUpdated(time.format(new Date()))
      setStale(false)
      if (change?.action === 'notify') {
        if (saved) setNotice('邮件服务已受理，请留意退信。')
        else setAlert('本次发信未确认。已刷新订单，请先核对状态和公司 Gmail 已发送邮件，勿重复通知。')
      } else if (change) setNotice(change.action === 'stock' ? '可售库存已更新。' :
        change.orderId + ' 已更新。' + (change.action === 'ship' ? '请另行通知买家。' : ''))
    } catch (err) {
      if (current.current !== job) return
      const hint = err instanceof RequestError || (err instanceof Error && !window.isSecureContext)
        ? err.message : '无法确认服务响应，请检查网络连接。'
      if (!page || (err instanceof RequestError && [401, 403].includes(err.status))) {
        lock(hint)
      } else {
        setStale(true)
        setAlert(change?.action === 'notify' ? '发信后刷新失败。请刷新订单并核对公司 Gmail 已发送邮件，勿重复通知。'
          : saved ? '操作已保存，订单列表刷新失败。请先刷新，勿重复操作。'
          : hint + (change ? ' 请刷新核实结果后再操作。' : ' 请刷新后再操作。'))
      }
    } finally {
      window.clearTimeout(timeout)
      if (current.current === job) {
        current.current = null
        setBusy(false)
      }
    }
  }

  function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const field = event.currentTarget.elements.namedItem('admin') as HTMLInputElement
    const value = field.value.trim()
    if (!value || busy) return
    field.value = ''
    secret.current = value
    void sync()
  }

  return (
    <main className="hz-orders" lang="zh-CN">
      <header className="hz-top">
        <div className="hz-inner">
          <span className="hz-brand"><Leaf size={23} />鴻衷 <small>运营台</small></span>
          <a href="#/inbox">咨询后台</a>
          {page ? <button type="button" onClick={() => lock()}><LogOut size={17} />退出后台</button>
            : <a href="#/"><ArrowLeft size={17} />返回官网</a>}
        </div>
      </header>
      {!page ? (
        <section className="hz-auth">
          <LockKeyhole size={27} />
          <h1>订单与发货</h1>
          <p>使用店主专用密钥查看订单。仅限公司授权人员。</p>
          <form onSubmit={login} autoComplete="off" method="post">
            <label htmlFor="hz-key">后台访问密钥</label>
            <input id="hz-key" name="admin" type="password" required autoComplete="off"
              autoCapitalize="none" autoCorrect="off" spellCheck={false} enterKeyHint="go" disabled={busy} />
            {alert && <p role="alert" ref={errorMessage}>{alert}</p>}
            <button className="hz-primary" type="submit" disabled={busy}>{busy ? '正在验证…' : '进入后台'}</button>
          </form>
        </section>
      ) : (
        <div className="hz-inner hz-dashboard">
          <div className="hz-title">
            <h1>订单与发货</h1>
            <span className="hz-mode" data-mode={page.mode}>{modes[page.mode]}</span>
            <button type="button" onClick={() => void sync()} disabled={busy}><RefreshCw size={16} />{busy ? '同步中…' : '刷新'}</button>
          </div>
          <p className="hz-muted">最后同步 {updated}（日本时间）{page.mode !== 'live' && ' 模拟数据，请勿实际发货。'}</p>
          {alert && <p role="alert" ref={errorMessage}>{alert}</p>}
          {notice && <p role="status">{notice}</p>}
          <fieldset disabled={busy || stale} aria-busy={busy}>
            <Workbench page={page} change={change => void sync(change)} more={() => void sync(undefined, true)} />
          </fieldset>
        </div>
      )}
    </main>
  )
}
