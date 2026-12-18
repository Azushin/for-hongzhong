import { mailbox } from '../../public-contact.json'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowUpRight, Building2, Check, CircleCheck, Copy, Leaf, Mail, MapPin, MessageCircle, Package, Phone, Send,
} from 'lucide-react'
import { useT, tr } from '../hooks/useT'
import { products } from '../catalog'
import { isWeChat, requestJSON } from '../lib/embedded'
import { carryTicket } from '../lib/inquiry'
import './contact.css'

const topics = [
  { type: 'product', Icon: Leaf, title: tr('商品について', '商品咨询', 'Products') },
  { type: 'business', Icon: Building2, title: tr('法人のお見積もり', '企业采购', 'Wholesale') },
  { type: 'support', Icon: Package, title: tr('ご注文・返品', '订单与售后', 'Orders & returns') },
  { type: 'general', Icon: MessageCircle, title: tr('その他', '其他咨询', 'Other') },
]

type Draft = { subject: string; text: string }
type Mode = 'checking' | 'manual' | 'online' | 'demo' | 'live'
const lookupLabel = tr('対応状況を確認する', '查询处理进度', 'Check inquiry status')
const ticketLabel = tr('照会コード', '保密查询码', 'Private lookup code')
const replyByEmail = tr(
  'ご入力のメールアドレスに担当者から返信いたします。',
  '工作人员会通过邮件回复您，请留意填写的邮箱。',
  'Our team will reply to the email address you provide.',
)
type Notice = 'invalid' | 'limit' | 'unconfirmed' | ''

// 公司邮箱通知可能尚未返回，先用本次提交的随机码核实是否已留档，避免让顾客重复填写。
async function recoverReceipt(ticket:string, mode:Mode) {
  try {
    const {res,data} = await requestJSON<{id:string,mode:string}>('/api/contact?action=lookup', {
      method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ticket}),
      cache:'no-store', credentials:'omit', redirect:'error',
    }, 4500)
    if (res.ok && data?.mode === mode && typeof data.id === 'string' && /^[0-9A-F]{12}$/.test(data.id)) return data.id
  } catch { /* 无法确认时保留表单与备用查询码。 */ }
  return ''
}

function CopyText({ value, label, link = false }: { value: string; label: string; link?: boolean }) {
  const t = useT()
  const field = useRef<HTMLTextAreaElement>(null)
  const address = value === mailbox
  const code = /^[0-9A-F]{32}$/.test(value)
  const [result, setResult] = useState<'copied' | 'select' | ''>('')
  useEffect(() => {
    if (result === 'select') {
      field.current?.focus({ preventScroll: true })
      field.current?.select()
      return
    }
    if (result !== 'copied') return
    const timer = window.setTimeout(() => setResult(''), 3000)
    return () => window.clearTimeout(timer)
  }, [result])
  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setResult('copied')
    } catch {
      setResult('select')
    }
  }
  return (
    <div className="hc-copyable">
      {link && !isWeChat() && result !== 'select' ? <a href={'mailto:' + mailbox}>{mailbox}</a> :
        <textarea ref={field} className={address ? 'hc-mail-value' : code ? 'hc-code' : undefined} readOnly inputMode="none"
          aria-label={code ? t(ticketLabel) : address ? t(tr('宛先', '收件地址', 'Recipient')) : t(tr('メール本文', '邮件正文', 'Email body'))}
          rows={address || code ? 2 : 7} value={value} onClick={e => e.currentTarget.select()} />}
      <button type="button" className="hc-copy" onClick={copy} aria-live="polite">
        {result === 'copied' ? <Check size={16} /> : <Copy size={16} />}
        {result === 'copied' ? t(tr('コピー済み', '已复制', 'Copied')) : label}
      </button>
      {result === 'select' && <span role="status" className="hc-hint">{t(tr(
        '上の欄を長押しして「すべて選択」→「コピー」を選んでください。',
        '请长按上方文字，点「全选」再点「复制」。',
        'Press and hold the text above, then choose Select All and Copy.',
      ))}</span>}
    </div>
  )
}

function MailDraft({ draft }: { draft: Draft }) {
  const t = useT()
  const wechat = isWeChat()
  const base = 'mailto:' + mailbox + '?subject=' + encodeURIComponent(draft.subject)
  const gmail = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(mailbox) + '&su=' + encodeURIComponent(draft.subject)
  const href = base + '&body=' + encodeURIComponent(draft.text)
  // 一些移动端邮件客户端会截断较长的链接，改为复制正文再粘贴。
  const long = href.length > 1800
  return (
    <section className="hc-draft" aria-labelledby="hc-draft-title">
      <h2 id="hc-draft-title">{t(tr('下書きの確認', '确认邮件草稿', 'Review your draft'))}</h2>
      <p>{wechat ? t(tr(
        'まだ送信されていません。WeChat を閉じずに、宛先と本文を順にコピーし、メールアプリに貼り付けて送信してください。',
        '草稿尚未发送。请保留微信页面，依次复制收件地址和正文，切换到邮件应用粘贴并发送。',
        'Not sent yet. Keep this WeChat page open. Copy the address and message one at a time, paste each into your email app and send.',
      )) : t(tr(
        'まだ送信されていません。メールアプリが開かない場合は、宛先と本文をコピーして送信してください。',
        '草稿尚未发送。如果邮件应用或 Gmail 无法打开，请复制地址和正文，使用任意邮箱发送。',
        'Not sent yet. If Gmail or your mail app cannot open, copy the address and message into another email service and send.',
      ))}</p>
      <CopyText value={mailbox} label={t(tr('宛先をコピー', '复制收件地址', 'Copy address'))} />
      <CopyText value={draft.text} label={t(tr('本文をコピー', '复制正文', 'Copy message'))} />
      {!wechat && <p>{t(long ? tr('本文をコピーして、Gmail またはメールアプリに貼り付けてください。', '请先复制正文，再粘贴到 Gmail 或邮件应用中。', 'Copy and paste your message into Gmail or your mail app.')
        : tr('Gmail をお使いの場合は、本文をコピーして貼り付けてください。', '使用 Gmail 时，请先复制正文，再粘贴到写信窗口。', 'If you use Gmail, copy and paste the message into the compose window.'))}</p>}
      {!wechat && <div className="hc-actions">
        {/* Gmail 的网页地址只带公司收件地址和固定主题，避免把个人资料写入浏览历史。 */}
        <a className="hc-button" href={gmail} target="_blank" rel="noopener noreferrer">
          {t(tr('Gmail で作成', '用 Gmail 写信', 'Compose in Gmail'))}<ArrowUpRight size={17}/>
        </a>
        <a className="hc-button" href={long ? base : href}>
          {t(tr('メールアプリを開く', '打开邮件应用', 'Open email app'))}<ArrowUpRight size={17} />
        </a>
      </div>}
    </section>
  )
}

export default function Contact() {
  const t = useT()
  const [params, setParams] = useSearchParams()
  const topic = topics.find(v => v.type === params.get('type')) ?? topics[3]
  const item = params.get('item') ?? ''
  const product = item === 'tea' ? '昔帰 プーアル生茶 6g×5袋'
    : /^[1-9]\d*$/.test(item) ? products[Number(item) - 1]?.name.ja : ''
  const preset = product ? '【' + product + '】\n' : ''
  const [mode, setMode] = useState<Mode>('checking')
  const [sending, setSending] = useState(false)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [notice, setNotice] = useState<Notice>('')
  const [receipt, setReceipt] = useState('')
  const [ticket, setTicket] = useState('')
  const previous = useRef({ payload: '', code: '' })
  const inbox = mode === 'demo' || mode === 'live'
  const outcome = useRef<HTMLDivElement>(null)
  const inFlight = useRef(false)
  const isCompany = topic.type === 'business'
  const isSupport = topic.type === 'support'

  useEffect(() => {
    const controller = new AbortController()
    let current = true
    const timer = window.setTimeout(() => controller.abort(), 4500)
    fetch('/api/contact', { signal: controller.signal, cache: 'no-store', redirect: 'error' })
      .then(async r => r.ok ? r.json() : null)
      .then(data => {
        if (!current) return
        if (data?.enabled !== true) setMode('manual')
        else if (data.channel === 'inbox' && (data.mode === 'demo' || data.mode === 'live')) setMode(data.mode)
        else setMode(data.channel === 'inbox' ? 'manual' : 'online')
      })
      .catch(() => { if (current) setMode('manual') })
      .finally(() => window.clearTimeout(timer))
    return () => {
      current = false
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [])

  useEffect(() => {
    if (!notice && !receipt && !draft) return
    outcome.current?.focus({ preventScroll: true })
    outcome.current?.scrollIntoView({ block: draft || ticket ? 'start' : 'nearest' })
  }, [notice, receipt, draft, ticket])

  function clearOutcome() {
    setDraft(null)
    setNotice('')
    setReceipt('')
    setTicket('')
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (mode === 'checking' || inFlight.current) return
    const form = event.currentTarget
    const fields = new FormData(form)
    const get = (key: string) => String(fields.get(key) ?? '').trim()
    const data = {
      type: topic.type,
      name: get('name'),
      email: get('email'),
      message: get('message'),
      company: get('company') || undefined,
      quantity: get('quantity') || undefined,
      delivery: get('delivery') || undefined,
      order: get('order') || undefined,
      website: get('website'),
      consent: fields.has('consent'),
    }
    clearOutcome()
    if (!data.name || !data.message || !data.email || !data.consent || (isCompany && !data.company)) {
      setNotice('invalid')
      return
    }
    const manual = {
      subject: '【鴻衷】' + topic.title.ja,
      text: [
        t(topic.title),
        data.company,
        data.name,
        data.email,
        data.quantity && t(tr('ご希望数量　', '所需盒数　', 'Boxes　')) + data.quantity,
        data.delivery && t(tr('ご希望納期　', '期望到货日　', 'Delivery by　')) + data.delivery,
        data.order && t(tr('ご注文番号　', '订单号　', 'Order number　')) + data.order,
      ].filter(Boolean).join('\n') + '\n\n' + data.message,
    }
    if (mode === 'manual') {
      setDraft(manual)
      return
    }
    inFlight.current = true
    setSending(true)
    const controller = new AbortController()
    const timer = window.setTimeout(() => controller.abort(), inbox ? 12000 : 20000)
    let code = ''
    function received(id:string) {
      form.reset()
      previous.current = { payload: '', code: '' }
      setReceipt(id)
      setTicket(code)
    }
    try {
      if (inbox) {
        // 同一份表单在超时后重试时沿用原码，仅在当前页面内存中保留。
        const payload = JSON.stringify(data)
        if (previous.current.payload !== payload) {
          const bytes = crypto.getRandomValues(new Uint8Array(16))
          previous.current = { payload, code: Array.from(bytes, n => n.toString(16).padStart(2, '0')).join('').toUpperCase() }
        }
        code = previous.current.code
      }
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(inbox ? { ...data, ticket: code } : data),
        signal: controller.signal,
        redirect: 'error',
      })
      if (response.status === 400) {
        setNotice('invalid')
        return
      }
      if (response.status === 429) {
        setNotice('limit')
        if (!inbox) setDraft(manual)
        return
      }
      const result = await response.json()
      if (!response.ok || result.ok !== true || typeof result.id !== 'string' || !/^[0-9A-F]{12}$/.test(result.id)
        || inbox !== (result.channel === 'inbox')) throw new Error()
      received(result.id)
    } catch {
      const id = code && await recoverReceipt(code, mode)
      if (id) return received(id)
      setNotice('unconfirmed')
      if (inbox) setTicket(code)
      else setDraft(manual)
    } finally {
      window.clearTimeout(timer)
      inFlight.current = false
      setSending(false)
    }
  }

  const optional = <span className="hc-optional">{t(tr('任意', '选填', 'Optional'))}</span>
  const address = t(tr(
    '大阪市中央区北久宝寺町4丁目3−8 本町アーバンライフ901号室',
    '大阪市中央区北久宝寺町4丁目3−8 本町アーバンライフ901室',
    'Honmachi Urban Life 901, 4-3-8 Kitakyuhojimachi, Chuo-ku, Osaka, Japan',
  ))

  return (
    <div className="hz-contact">
      <div className="hc-wrap">
        <header className="hc-intro">
          <span className="hc-kicker" aria-hidden="true">CONTACT</span>
          <h1>{t(tr('お問い合わせ', '联系我们', 'Contact us'))}</h1>
          <p>{t(tr(
            'お茶選び、法人ギフト、ご注文について、お気軽にご相談ください。',
            '选茶、企业赠礼或订单售后，欢迎与我们联系。',
            'We can help with tea selection, corporate gifts and existing orders.',
          ))}</p>
        </header>

        <aside className="hc-channels" aria-label={t(tr('連絡先', '联系方式', 'Contact details'))}>
          <div>
            <h2><Mail size={17} />{t(tr('メール', '电子邮箱', 'Email'))}</h2>
            <CopyText link value={mailbox} label={t(tr('アドレスをコピー', '复制邮箱地址', 'Copy email address'))} />
          </div>
          <div>
            <h2><Phone size={17} />{t(tr('お電話', '联系电话', 'Phone'))}</h2>
            <a className="hc-number" href="tel:+819036598041">090-3659-8041</a>
          </div>
          <div>
            <h2><MapPin size={17} />{t(tr('本社所在地', '公司地址', 'Head office'))}</h2>
            <address>鴻衷株式会社<br />{address}</address>
            <p>{t(tr('ご来訪は事前にご連絡ください。', '到访请提前联系。', 'Please contact us before visiting.'))}</p>
          </div>
          {inbox && <div>
            <Link className="hc-lookup" to="/inquiry">{t(tr('照会コードをお持ちの方', '已有查询码？查询进度', 'Already have a lookup code?'))}<ArrowUpRight size={16}/></Link>
          </div>}
        </aside>

        <form className="hc-form" method="post" onSubmit={submit} onChange={clearOutcome} aria-busy={sending}>
          {(inbox || mode === 'online') && !receipt && <div className="hc-info">
            {mode === 'demo' ? <strong>{t(tr(
              'テスト専用です。実際の個人情報は入力しないでください。本番では担当者がメールで返信しますが、テストでは送信しません。',
              '本机演练，请勿填写真实个人资料。正式使用时由工作人员邮件回复，演练不会发送邮件。',
              'Demo only. Use fictional details. Our team replies by email on the live site. This demo sends no email.',
            ))}</strong> : t(replyByEmail)}
          </div>}
          <fieldset disabled={sending} hidden={inbox && !!receipt}>
            <legend>{t(tr('お問い合わせの種類', '咨询类型', 'How can we help?'))}</legend>
            <div className="hc-topics">
              {topics.map(({ type, title, Icon }) => (
                <label key={type} className={topic.type === type ? 'hc-active' : undefined}>
                  <input type="radio" name="type" value={type} checked={topic.type === type}
                    onChange={() => setParams(product ? { type, item } : { type }, {
                      replace: true, preventScrollReset: true, state: { contactFilter: true },
                    })} />
                  <Icon size={19} strokeWidth={1.5} />{t(title)}
                </label>
              ))}
            </div>
            <div className="hc-fields">
              <label className="hc-trap" aria-hidden="true">
                Website<input autoComplete="off" name="website" tabIndex={-1} />
              </label>
              {/* 切换类型时保留填写内容，禁用的字段不参与校验或发送。 */}
              <label hidden={!isCompany} className="hc-full">{t(tr('会社名・団体名', '公司或机构名称', 'Company or organization'))}
                <input disabled={!isCompany} name="company" autoComplete="organization" enterKeyHint="next" required maxLength={100} />
              </label>
              <label hidden={!isCompany}>{t(tr('ご希望数量（箱）', '预计采购盒数', 'Quantity in boxes'))}{optional}
                <input disabled={!isCompany} name="quantity" type="text" inputMode="numeric" enterKeyHint="next" pattern="[1-9][0-9]{0,5}" maxLength={6} placeholder={t(tr('例　30', '例如 30', 'e.g. 30'))} />
              </label>
              <label hidden={!isCompany}>{t(tr('ご希望納期', '期望到货日', 'Delivery by'))}{optional}
                <input disabled={!isCompany} name="delivery" type="date" />
              </label>
              <label hidden={!isSupport} className="hc-full">{t(tr('ご注文番号', '订单编号', 'Order number'))}{optional}
                <input disabled={!isSupport} name="order" autoComplete="off" autoCorrect="off" enterKeyHint="next" maxLength={80} />
              </label>
              <label>{t(tr('お名前', '姓名', 'Name'))}
                <input name="name" autoComplete="name" enterKeyHint="next" required maxLength={80} />
              </label>
              <label>{t(tr('返信先メールアドレス', '回复邮箱', 'Email for replies'))}
                <input name="email" type="email" autoComplete="email" autoCapitalize="none" autoCorrect="off" enterKeyHint="next" spellCheck={false}
                  required maxLength={254} pattern=".+@.+\..+" placeholder="name@example.com" />
              </label>
              <label className="hc-full">{t(tr('お問い合わせ内容', '咨询内容', 'Message'))}
                <textarea key={preset} defaultValue={preset} name="message" maxLength={1200} required rows={5} aria-describedby="hc-hint"
                  placeholder={isCompany
                    ? t(tr('用途やお届け先の都道府県などをお知らせください。', '可说明采购用途及送达的都道府县。', 'Include the occasion and delivery prefecture if known.'))
                    : t(tr('ご質問やご希望をお書きください。', '请输入问题或具体需求。', 'Tell us how we can help.'))} />
                <span className="hc-hint" id="hc-hint">{t(tr('1,200文字以内。病歴やカード情報は入力しないでください。', '限 1,200 字，请勿填写病历或银行卡信息。', 'Up to 1,200 characters. Omit medical and payment details.'))}</span>
              </label>
            </div>
            <div className="hc-consent">
              <label htmlFor="hc-consent">
                <input name="consent" id="hc-consent" type="checkbox" required />
                {t(tr('個人情報の取り扱いに同意します', '我已阅读并同意个人信息处理方式', 'I agree to the use of my data to answer this inquiry.'))}
              </label>
              <Link to="/privacy" target="_blank" rel="noopener noreferrer">{t(tr('プライバシーポリシー', '隐私政策', 'Privacy policy'))}<ArrowUpRight size={14} /></Link>
            </div>
            {mode === 'manual' && <p className="hc-hint">{t(tr(
              'ここでメールの下書きを作成し、ご自身のメールアプリから送信してください。',
              '先在此生成草稿，再用自己的邮件应用发送。',
              'Prepare a draft here, then send it from your own email app.',
            ))}</p>}
            <button className="hc-button hc-submit" type="submit" disabled={mode === 'checking' || sending}>
              {mode === 'checking' ? t(tr('確認中…', '检查中…', 'Checking…'))
                : sending ? t(tr('送信中…', '发送中…', 'Sending…'))
                : inbox ? t(tr('お問い合わせを送信', '提交留言', 'Submit inquiry'))
                : mode === 'online' ? t(tr('お問い合わせを送信', '发送咨询', 'Send inquiry'))
                : t(tr('メールの下書きを作成', '生成邮件草稿', 'Prepare email draft'))}
              {mode === 'online' || inbox ? <Send size={17} /> : <ArrowUpRight size={18} />}
            </button>
          </fieldset>
          <div className="hc-outcome" ref={outcome} tabIndex={-1} aria-live="polite">
            {receipt && !inbox && <div className="hc-receipt" role="status">
              <CircleCheck size={21} />{t(tr('メールサーバーが受け付けました。受付番号　', '邮件服务器已受理，受理编号为 ', 'Our mail server accepted your message. Reference '))}{receipt}
              <p>{t(replyByEmail)}</p>
            </div>}
            {notice && <p className="hc-alert" role="alert">
              {notice === 'limit' ? t(tr('送信回数の上限です。10分後にお試しください。', '提交次数过多，请 10 分钟后重试。', 'Too many attempts. Try again in 10 minutes.'))
                : notice === 'invalid' ? t(tr('お名前、メールアドレス、入力内容をご確認ください。', '请检查姓名、邮箱和咨询内容。', 'Check your name, email and message.'))
                : t(tr('受付を確認できませんでした。お急ぎの場合はお電話ください。', '未能确认是否受理。如需尽快确认，请电话联系。', 'We could not confirm receipt. Please call for urgent inquiries.'))}
            </p>}
            {inbox && ticket && <section className="hc-ticket">
              {receipt ? <>
                <h2><CircleCheck size={22}/>{t(mode === 'demo'
                  ? tr('テスト受付完了', '测试留言已受理', 'Test inquiry received')
                  : tr('受付が完了しました', '留言已受理', 'Inquiry received'))}</h2>
                <p>{t(mode === 'demo' ? tr(
                  '本番では担当者がメールで返信します。テストではメールは送信されません。',
                  '正式使用时由工作人员通过邮件回复。演练不会发送邮件。',
                  'Our team replies by email on the live site. This demo sends no email.',
                ) : replyByEmail)}</p>
                <p className="hc-hint">{t(tr('受付番号　', '受理编号　', 'Reference '))}<b>{receipt}</b></p>
              </> : <p>{t(tr(
                '下のコードで受付状況を確認できます。該当するお問い合わせがない場合は、内容を変えずに再送してください。',
                '可用下方查询码核对受理状态。查不到时，请保持原文重试。',
                'Use the code below to check receipt. If no record is found, retry without changing your message.',
              ))}</p>}
              <details className="hc-backup" open={!receipt}>
                <summary>{t(receipt
                  ? tr('照会コードを表示（任意）', '查看备用查询码（可选）', 'View lookup code (optional)')
                  : ticketLabel)}</summary>
                <p className="hc-hint">{t(tr(
                  'このコードで対応状況とサイト上の回答を確認できます。メールの本文は表示されません。コードは第三者と共有しないでください。',
                  '查询码可查看进度和站内答复。邮件正文仅在邮箱中显示。请勿向他人分享查询码。',
                  'This code shows the status and any on-site reply. Email content stays in your inbox. Keep the code private.',
                ))}</p>
                <CopyText key={ticket} value={ticket} label={t(tr('照会コードをコピー','复制查询码','Copy lookup code'))}/>
                <Link className="hc-copy" to="/inquiry" onClick={event => {
                  if (!event.metaKey && !event.ctrlKey && !event.shiftKey) carryTicket(ticket)
                }}>{t(lookupLabel)}<ArrowUpRight size={17}/></Link>
              </details>
              {receipt && <button type="button" className="hc-copy" onClick={() => {
                clearOutcome()
                document.querySelector('.hc-form')?.scrollIntoView({block:'start'})
              }}>{t(tr('別のお問い合わせ','另写留言','New inquiry'))}</button>}
            </section>}
            {draft && <MailDraft draft={draft} />}
          </div>
        </form>
      </div>
    </div>
  )
}
