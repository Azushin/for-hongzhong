import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowLeft, Check, ChevronDown, Copy, Inbox as Tray, Leaf, LockKeyhole, LogOut, Mail, RefreshCw, Search, Send } from 'lucide-react'
import { Link } from 'react-router-dom'
import './orders.css'
import './inbox.css'

const statuses = { new: '待回复', processing: '处理中', answered: '已回复', closed: '已办结' }
const topics = { product: '商品咨询', business: '企业采购', support: '订单与售后', general: '其他咨询' }
const notifications = {
  off: '未开启公司收件提醒，请定期查看后台。',
  pending: '尚未确认公司收件提醒，请核对公司邮箱。',
  failed: '未能确认公司收件提醒，留言已保存。请从这里回复顾客。',
  accepted: '提醒已提交。请在公司邮箱核对受理编号和顾客邮箱，再点回复。若没收到提醒，可在这里用邮箱回复。',
}
type Status = keyof typeof statuses
type Inquiry = {
  id: string, type: keyof typeof topics, name: string, message: string,
  email?: string, company?: string, quantity?: string, delivery?: string, order?: string,
  status: Status, reply: string, version: number, createdAt: string, updatedAt: string
  notification: keyof typeof notifications, emailRepliedAt:string | null, emailLog:{ at:string, note:string }[]
}
type Page = { mode: 'live' | 'demo', items: Inquiry[], hasMore: boolean }
type Change = Pick<Inquiry, 'id' | 'version' | 'status' | 'reply'>
  | { id: string, version: number, note: string }
const time = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
})
const errors: Record<number, string> = {
  400: '请检查留言状态和回复内容，正文最多 1200 字。',
  401: '访问密钥无效或已更换，请重新登录。',
  403: '没有查看或修改权限，请核对访问网址及密钥。',
  404: '未找到咨询记录或后台服务，请检查部署。',
  409: '留言已被其他人修改。请刷新并核对最新回复后再处理。',
  429: '操作频繁，请稍后重试。',
  503: '站内咨询尚未启用或暂时无法连接，请核对后台配置。',
}

async function request(token: string, signal: AbortSignal, action: 'list' | 'update' | 'record-email', body: object) {
  if (!window.isSecureContext) throw new Error('请使用 HTTPS 或本机演练地址打开。')
  const res = await fetch('/api/contact?action=' + action, {
    method: 'POST', credentials: 'omit', cache: 'no-store', redirect: 'error', signal,
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok || !res.headers.get('content-type')?.includes('application/json')) throw res.status
  return res.json()
}

function EmailReply({ item, demo, save }: { item: Inquiry, demo:boolean, save:(change: Change) => void }) {
  const [preview, setPreview] = useState(false)
  const [copy, setCopy] = useState('')
  const [note, setNote] = useState('')
  const email = item.email ?? ''
  if (!email) return <p className="hz-warning">这条历史留言未留邮箱，请使用站内回复。</p>
  const subject = '【鴻衷株式会社】お問い合わせへの回答（受付番号 ' + item.id + '）'
  // 只将收件人和固定格式的主题交给本机邮件应用，不在链接中拼接顾客原文或内部备注。
  const mailto = 'mailto:' + encodeURIComponent(email).replace('%40','@') + '?subject=' + encodeURIComponent(subject)
  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(email)
      setCopy('已复制顾客邮箱。')
    } catch { setCopy('无法自动复制，请长按顾客邮箱地址复制。') }
  }
  function record() {
    const warning = demo ? '演练只模拟登记，不会实际发信。' : '请先在公司邮箱的「已发送」中核对收件人和内容。本操作仅登记，不会代发邮件。'
    if (window.confirm(warning + '\n' + item.id + ' · ' + email + '\n确认登记' + (item.emailLog.length ? '另一封' : '') + '邮件回复？')) {
      save({ id:item.id, version:item.version, note:note.trim() })
    }
  }
  const closed = item.status === 'closed'
  return <div className="hz-note ib-mail">
    <h3><Mail size={18}/>邮件回复</h3>
    {!closed && <>
      <p>{demo ? '演练只显示写信预览，不会打开邮箱或发信。'
        : '请在邮件应用中选择公司账号发送。若打不开，请复制顾客邮箱到公司 Gmail 写信。'}</p>
      <div className="hz-actions">
        {demo ? <button className="hz-primary" onClick={() => setPreview(!preview)} aria-expanded={preview}>
          <Mail size={16}/>{preview ? '收起预览' : '预览邮件回复'}</button>
        : <a className="hz-primary" href={mailto} rel="noreferrer"><Mail size={16}/>用邮箱回复</a>}
        <button onClick={copyAddress}><Copy size={16}/>复制顾客邮箱</button>
      </div>
      {copy && <span role="status">{copy}</span>}
      {(!demo || preview) && <dl className="ib-compose">
        <div><dt>收件人</dt><dd dir="ltr">{email}</dd></div>
        <div><dt>主题</dt><dd>{subject}</dd></div>
      </dl>}
    </>}
    {item.emailLog.length > 0 && <div className="ib-history">
      <h3>{demo ? '模拟登记记录' : '邮件回复记录'} · 仅公司可见</h3>
      {item.emailLog.map((entry, i) => <div key={i}>
        <p>第 {i + 1} 封 · {time.format(new Date(entry.at))} 登记（日本时间）</p>
        {entry.note && <div className="ib-text">{entry.note}</div>}
      </div>)}
    </div>}
    {!closed && <details>
      <summary>{demo ? '模拟登记已回复' : '发信后登记回复'}{item.emailLog.length ? '（追加）' : ''}</summary>
      <label htmlFor="ib-note">内部备注（选填）</label>
      <p id="ib-private">可摘录回复要点。顾客查询时可见处理状态，看不到备注和邮件正文。请勿记录敏感资料。</p>
      <textarea id="ib-note" rows={3} value={note} onChange={e => setNote(e.target.value)}
        maxLength={1200} aria-describedby="ib-private" autoComplete="off"/>
      <button onClick={record}><Check size={17}/>{demo ? '确认模拟登记' : '已核对发送记录，登记回复'}</button>
    </details>}
  </div>
}

function Mailbox({ page, save, more }: { page: Page, save: (change: Change) => void, more: () => void }) {
  const [filter, setFilter] = useState<Status | 'all'>('all')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState('')
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const active = useRef<HTMLButtonElement>(null)
  const query = search.trim().toLowerCase()
  const found = page.items.filter(item => [item.id, topics[item.type], item.name, item.company, item.email,
    item.order, item.message, item.reply, ...item.emailLog.map(entry => entry.note)].some(value => value?.toLowerCase().includes(query)))
  const visible = filter === 'all' ? found : found.filter(item => item.status === filter)
  useEffect(() => {
    const button = active.current
    if (!button) return
    const { top, bottom } = button.getBoundingClientRect()
    if (top < 0 || bottom > window.innerHeight - 90) button.scrollIntoView({ block: 'start' })
  }, [selected])
  function change(item: Inquiry, status: Status, reply = item.reply) {
    const action = status === 'answered'
      ? (item.reply ? '新内容会覆盖原回复。' : '') + '持查询码的人都能看到这条回复。请确认不含敏感信息。'
      : status === 'closed' ? '办结后将不能继续编辑。' + (item.reply || item.emailRepliedAt ? '已登记的记录会保留。' : '尚未登记邮件回复或发布站内回复。')
        : '顾客可以查询处理状态。'
    if (!window.confirm('留言 ' + item.id + ' · ' + item.name + '\n' + action + '\n确认' +
      (status === 'answered' ? '发布站内回复' : '标记为“' + statuses[status] + '”') + '？')) return
    save({ id: item.id, version: item.version, status, reply })
  }
  return <>
    <div className="hz-tools">
      <label className="hz-search"><Search size={18} aria-hidden="true" />
        <input type="search" value={search} aria-label="搜索已加载的留言" placeholder="编号、姓名、公司、邮箱或内容"
          autoCapitalize="none" autoComplete="off" autoCorrect="off" spellCheck={false}
          onChange={event => setSearch(event.target.value)} />
      </label>
      <span className="hz-muted">搜索和计数仅覆盖已加载的 {page.items.length} 条留言</span>
    </div>
    <div className="hz-filters" role="group" aria-label="按处理状态筛选">
      <button aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>全部 <span>{found.length}</span></button>
      {(Object.keys(statuses) as Status[]).map(s => <button key={s} aria-pressed={filter === s}
        onClick={() => setFilter(s)}>{statuses[s]} <span>{found.filter(item => item.status === s).length}</span></button>)}
    </div>
    <div className="hz-list">
      {visible.map(item => {
        const open = item.id === selected
        const draft = drafts[item.id] ?? ''
        const details = [['姓名', item.name], ['邮箱', item.email], ['公司', item.company],
          ['采购数量', item.quantity && item.quantity + ' 盒'], ['希望交付日', item.delivery], ['订单号', item.order]]
        return <section key={item.id}>
          <button className="ib-row" ref={open ? active : undefined} aria-expanded={open}
            onClick={() => setSelected(open ? '' : item.id)}>
            <span className="ib-meta">{topics[item.type]} · {item.id}</span>
            <span className="ib-tag" data-status={item.status}>{statuses[item.status]}</span>
            <time>{time.format(new Date(item.createdAt))}</time>
            <span className="ib-name">{item.company || item.name}</span>
            <span className="ib-preview">{item.emailRepliedAt && '已登记邮件 · '}{item.message}</span>
            <ChevronDown size={18} aria-hidden="true" />
          </button>
          {open && <div className="hz-detail">
            <div className="hz-cols">
              <div><h3>联系资料</h3><dl>{details.map(([label, value]) =>
                value && <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></div>
              <div><h3>顾客留言</h3><p className="ib-text">{item.message}</p>
                <p className="hz-muted">更新于 {time.format(new Date(item.updatedAt))}（日本时间）</p></div>
            </div>
            {page.mode === 'live' && <p className={item.notification === 'failed' ? 'hz-warning' : 'hz-muted'}>
              {notifications[item.notification]}</p>}
            <EmailReply key={item.id + '-' + item.emailLog.length} item={item} demo={page.mode === 'demo'} save={save}/>
            {(item.reply || item.status !== 'closed') && <div className="hz-note">
              <details open={!item.email}>
              <summary>{item.reply ? '查看已发布的站内回复' : '备用站内回复（持查询码者可见）'}</summary>
              {item.reply && <div className="ib-text ib-sent">{item.reply}</div>}
              {item.status !== 'closed' && <>
              <label htmlFor="ib-answer">{item.reply ? '替换原回复' : '撰写站内回复'}</label>
              <p id="ib-warning">持查询码的人都能查看。请勿填写地址、支付信息等敏感资料。发布后不会发邮件。{item.reply && '新内容会覆盖原回复。'}</p>
              <textarea id="ib-answer" rows={5} maxLength={1200} aria-describedby="ib-warning" autoComplete="off"
                value={draft} onChange={event => setDrafts({ ...drafts, [item.id]: event.target.value })} />
              <p>{draft.length} / 1200 字 · 草稿仅在本次登录期间保留</p>
              <div className="hz-actions">
                <button className="hz-primary" disabled={!draft.trim() || draft.trim() === item.reply}
                  onClick={() => change(item, 'answered', draft.trim())}><Send size={16}/>{item.reply ? '更新站内回复' : '发布站内回复'}</button>
              </div>
              </>}
              </details>
            </div>}
            {item.status !== 'closed' && <div className="hz-actions">
              {item.status === 'new' && <button onClick={() => change(item, 'processing')}>标记为处理中</button>}
              <button disabled={!!draft.trim() && draft.trim() !== item.reply} onClick={() => change(item, 'closed')}>办结</button>
            </div>}
          </div>}
        </section>
      })}
      {!visible.length && <div className="hz-empty"><Tray size={28}/>{page.items.length ? '已加载的留言中没有匹配项' : '暂无留言'}</div>}
    </div>
    {page.hasMore && <button className="hz-more" onClick={more}>加载更多留言</button>}
  </>
}

export default function Inbox() {
  const token = useRef('')
  const pending = useRef<AbortController | null>(null)
  const banner = useRef<HTMLParagraphElement>(null)
  const [page, setPage] = useState<Page | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [updated, setUpdated] = useState('')
  function lock(reason = '') {
    pending.current?.abort()
    pending.current = null
    token.current = ''
    setPage(null)
    setError(reason)
    setNotice('')
    setBusy(false)
  }
  useEffect(() => {
    const title = document.title
    document.title = '咨询与回复｜鴻衷株式会社'
    window.scrollTo(0, 0)
    let last = Date.now()
    const expire = () => {
      if (token.current && Date.now() - last >= 900000) lock('15 分钟未操作，已自动退出。')
    }
    const activity = () => { expire(); last = Date.now() }
    const hide = () => lock()
    const timer = window.setInterval(expire, 10000)
    document.addEventListener('visibilitychange', expire)
    window.addEventListener('pagehide', hide)
    window.addEventListener('pointerdown', activity)
    window.addEventListener('keydown', activity)
    return () => {
      document.title = title
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', expire)
      window.removeEventListener('pagehide', hide)
      window.removeEventListener('pointerdown', activity)
      window.removeEventListener('keydown', activity)
      pending.current?.abort()
      pending.current = null
      token.current = ''
    }
  }, [])
  useEffect(() => {
    if (error || notice) banner.current?.scrollIntoView({ block: 'nearest' })
  }, [error, notice])

  async function sync(change?: Change, more = false) {
    if (pending.current || !token.current) return
    const task = new AbortController()
    pending.current = task
    const timeout = window.setTimeout(() => task.abort(), 20000)
    setBusy(true)
    setError('')
    setNotice('')
    let saved = false
    try {
      if (change) {
        const result = await request(token.current, task.signal, 'note' in change ? 'record-email' : 'update', change)
        if (result?.ok !== true) throw new Error()
        saved = true
      }
      // 按编号合并分页，刷新时重新读取之前已加载的范围。
      const rows = new Map((more && page ? page.items : []).map(item => [item.id, item]))
      let offset = rows.size
      let result: Page
      do {
        if (pending.current !== task) return
        result = await request(token.current, task.signal, 'list', { offset })
        if (!['demo','live'].includes(result?.mode) || !Array.isArray(result.items) ||
            typeof result.hasMore !== 'boolean' || (result.hasMore && !result.items.length) ||
            result.items.some(item => !item?.id || typeof item.reply !== 'string' || !Number.isInteger(item.version) ||
              !Array.isArray(item.emailLog) || item.emailLog.some(entry =>
                typeof entry?.note !== 'string' || !Number.isFinite(Date.parse(entry.at))) ||
              !Object.prototype.hasOwnProperty.call(notifications, item.notification) ||
              !Object.prototype.hasOwnProperty.call(statuses, item.status) ||
              !Object.prototype.hasOwnProperty.call(topics, item.type) ||
              !Number.isFinite(Date.parse(item.createdAt)) || !Number.isFinite(Date.parse(item.updatedAt)))) throw 503
        if (page && page.mode !== result.mode) return lock('服务环境已变更，请重新登录。')
        for (const item of result.items) rows.set(item.id, item)
        offset += result.items.length
      } while (!more && result.hasMore && offset < (page?.items.length ?? 0))
      if (pending.current !== task) return
      setPage({ ...result, items: Array.from(rows.values()) })
      setUpdated(time.format(new Date()))
      if (change) setNotice(change.id + ('note' in change
        ? (result.mode === 'demo' ? ' 已模拟登记，未发送邮件。' : ' 的邮件回复已登记。')
        : change.status === 'answered' ? ' 的站内回复已发布。' : ' 已标记为“' + statuses[change.status] + '”。'))
    } catch (err) {
      if (pending.current !== task) return
      const reason = (typeof err === 'number' && errors[err]) ||
        (!window.isSecureContext ? '请使用 HTTPS 或本机演练地址打开。' : '无法确认请求结果，请检查网络连接。')
      if (!page || err === 401 || err === 403) lock(reason)
      else setError(saved ? '更改已保存，但刷新失败。请先刷新列表，避免重复提交。' : reason + ' 请刷新后再操作。')
    } finally {
      window.clearTimeout(timeout)
      if (pending.current === task) { pending.current = null; setBusy(false) }
    }
  }

  function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const input = event.currentTarget.elements.namedItem('key') as HTMLInputElement
    if (busy || !input.value.trim()) return
    token.current = input.value.trim()
    input.value = ''
    void sync()
  }

  return <main className="hz-orders hz-inbox" lang="zh-CN">
    <header className="hz-top"><div className="hz-inner">
      <span className="hz-brand"><Leaf size={23}/>鴻衷 <small>运营台</small></span>
      {page ? <button onClick={() => lock()}><LogOut size={17}/>退出后台</button>
        : <Link to="/"><ArrowLeft size={17}/>返回官网</Link>}
    </div></header>
    {!page ? <section className="hz-auth">
      <LockKeyhole size={27}/><h1>咨询与回复</h1>
      <p>仅限公司授权人员。请使用咨询后台专用密钥登录。</p>
      <form onSubmit={login} autoComplete="off" method="post">
        <label htmlFor="ib-key">咨询后台密钥</label>
        <input id="ib-key" name="key" type="password" required autoComplete="off" autoCapitalize="none"
          autoCorrect="off" spellCheck={false} enterKeyHint="go" disabled={busy}/>
        {error && <p role="alert" ref={banner}>{error}</p>}
        <button className="hz-primary" disabled={busy}>{busy ? '正在验证…' : '进入后台'}</button>
      </form>
    </section> : <div className="hz-inner hz-dashboard">
      <div className="hz-title"><h1>咨询与回复</h1>
        <span className="hz-mode" data-mode={page.mode}>{page.mode === 'live' ? '正式咨询' : '本机演练'}</span>
        <button disabled={busy} onClick={() => void sync()}><RefreshCw size={16}/>{busy ? '同步中…' : '刷新'}</button>
      </div>
      <p className="hz-muted">最近同步 {updated}（日本时间） · {page.mode === 'demo' ? '仅供模拟，服务重启后清空。' : '请定期刷新查看新留言。'}</p>
      {notice && <p role="status" ref={banner}>{notice}</p>}
      {error && <p role="alert" ref={banner}>{error}</p>}
      <fieldset disabled={busy || !!error} aria-busy={busy}>
        <Mailbox page={page} save={change => void sync(change)} more={() => void sync(undefined, true)}/>
      </fieldset>
      <Link className="hz-text ib-orders" to="/orders">前往订单后台</Link>
    </div>}
  </main>
}
