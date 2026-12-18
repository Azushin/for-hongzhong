import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowUpRight, Building2, Check, CircleCheck, Copy, Leaf, Mail, MapPin, MessageCircle, Package, Phone, Send,
} from 'lucide-react'
import { useT, tr } from '../hooks/useT'
import { products } from '../catalog'
import './contact.css'

const mailbox = 'hongzhonghealthcare@gmail.com'
const topics = [
  { type: 'product', Icon: Leaf, title: tr('商品について', '商品咨询', 'Products') },
  { type: 'business', Icon: Building2, title: tr('法人のお見積もり', '企业采购', 'Wholesale') },
  { type: 'support', Icon: Package, title: tr('ご注文・返品', '订单与售后', 'Orders & returns') },
  { type: 'general', Icon: MessageCircle, title: tr('その他', '其他咨询', 'Other') },
]

type Draft = { subject: string; text: string }
type Mode = 'checking' | 'manual' | 'online'
type Notice = 'invalid' | 'limit' | 'unconfirmed' | ''

function CopyButton({ value, label }: { value: string; label: string }) {
  const t = useT()
  const [result, setResult] = useState<'copied' | 'select' | ''>('')
  useEffect(() => {
    if (!result) return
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
    <button type="button" className="hc-copy" onClick={copy} aria-live="polite">
      {result === 'copied' ? <Check size={16} /> : <Copy size={16} />}
      {result === 'copied' ? t(tr('コピー済み', '已复制', 'Copied'))
        : result === 'select' ? t(tr('手動でコピーしてください', '请选中内容手动复制', 'Select and copy manually')) : label}
    </button>
  )
}

function MailDraft({ draft }: { draft: Draft }) {
  const t = useT()
  const base = 'mailto:' + mailbox + '?subject=' + encodeURIComponent(draft.subject)
  const gmail = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(mailbox) + '&su=' + encodeURIComponent(draft.subject)
  const href = base + '&body=' + encodeURIComponent(draft.text)
  // 一些移动端邮件客户端会截断较长的链接，改为复制正文再粘贴。
  const long = href.length > 1800
  return (
    <section className="hc-draft" aria-labelledby="hc-draft-title">
      <h2 id="hc-draft-title">{t(tr('下書きの確認', '确认邮件草稿', 'Review your draft'))}</h2>
      <p>{t(tr('この下書きは未送信です。メールアプリで内容を確認し、送信してください。', '草稿尚未发送，请在邮件应用中核对并发送。', 'This draft has not been sent. Review it in your email app and press Send.'))}</p>
      <strong>{mailbox}</strong>
      <CopyButton value={mailbox} label={t(tr('宛先をコピー', '复制收件地址', 'Copy address'))} />
      <textarea readOnly aria-label={t(tr('メール本文', '邮件正文', 'Email body'))} rows={7} value={draft.text} onFocus={e => e.currentTarget.select()} />
      {long && <p>{t(tr('長い本文は、コピーしてメールに貼り付けてください。', '邮件较长，请先复制正文，再粘贴到邮件应用中。', 'For this longer message, copy the text and paste it into your email app.'))}</p>}
      <div className="hc-actions">
        <CopyButton value={draft.text} label={t(tr('本文をコピー', '复制正文', 'Copy message'))} />
        <a className="hc-button" href={long ? gmail : gmail + '&body=' + encodeURIComponent(draft.text)} target="_blank" rel="noopener noreferrer">
          {t(tr('Gmail で作成', '用 Gmail 写信', 'Compose in Gmail'))}<ArrowUpRight size={17}/>
        </a>
        <a className="hc-button" href={long ? base : href}>
          {t(tr('メールアプリを開く', '打开邮件应用', 'Open email app'))}<ArrowUpRight size={17} />
        </a>
      </div>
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
  const outcome = useRef<HTMLDivElement>(null)
  const inFlight = useRef(false)
  const isCompany = topic.type === 'business'
  const isSupport = topic.type === 'support'

  useEffect(() => {
    const controller = new AbortController()
    let current = true
    const timer = window.setTimeout(() => controller.abort(), 4500)
    fetch('/api/contact', { signal: controller.signal, cache: 'no-store', redirect: 'error' })
      .then(async r => r.ok && (await r.json()).enabled === true)
      .then(ready => { if (current) setMode(ready ? 'online' : 'manual') })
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
    outcome.current?.scrollIntoView({ block: 'nearest' })
  }, [notice, receipt, draft])

  function clearOutcome() {
    setDraft(null)
    setNotice('')
    setReceipt('')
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
    const timer = window.setTimeout(() => controller.abort(), 20000)
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        signal: controller.signal,
        redirect: 'error',
      })
      if (response.status === 400) {
        setNotice('invalid')
        return
      }
      if (response.status === 429) {
        setNotice('limit')
        setDraft(manual)
        return
      }
      const result = await response.json()
      if (!response.ok || result.ok !== true || !/^[0-9A-F]{12}$/.test(result.id)) throw new Error()
      form.reset()
      setReceipt(result.id)
    } catch {
      setNotice('unconfirmed')
      setDraft(manual)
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
            <a href={'mailto:' + mailbox}>{mailbox}</a>
            <CopyButton value={mailbox} label={t(tr('アドレスをコピー', '复制邮箱地址', 'Copy email address'))} />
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
        </aside>

        <form className="hc-form" onSubmit={submit} onChange={clearOutcome} aria-busy={sending}>
          <fieldset disabled={sending}>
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
              {isCompany && <>
                <label className="hc-full">{t(tr('会社名・団体名', '公司或机构名称', 'Company or organization'))}
                  <input name="company" autoComplete="organization" required maxLength={100} />
                </label>
                <label>{t(tr('ご希望数量（箱）', '预计采购盒数', 'Quantity in boxes'))}{optional}
                  <input name="quantity" type="text" inputMode="numeric" pattern="[1-9][0-9]{0,5}" maxLength={6} placeholder={t(tr('例　30', '例如 30', 'e.g. 30'))} />
                </label>
                <label>{t(tr('ご希望納期', '期望到货日', 'Delivery by'))}{optional}
                  <input name="delivery" type="date" />
                </label>
              </>}
              {isSupport && <label className="hc-full">{t(tr('ご注文番号', '订单编号', 'Order number'))}{optional}
                <input name="order" autoComplete="off" maxLength={80} />
              </label>}
              <label>{t(tr('お名前', '姓名', 'Name'))}
                <input name="name" autoComplete="name" required maxLength={80} />
              </label>
              <label>{t(tr('返信先メールアドレス', '回复邮箱', 'Email for replies'))}
                <input name="email" type="email" autoComplete="email" autoCapitalize="none" spellCheck={false}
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
                : mode === 'online' ? t(tr('お問い合わせを送信', '发送咨询', 'Send inquiry'))
                : t(tr('メールの下書きを作成', '生成邮件草稿', 'Prepare email draft'))}
              {mode === 'online' ? <Send size={17} /> : <ArrowUpRight size={18} />}
            </button>
          </fieldset>
          <div className="hc-outcome" ref={outcome} tabIndex={-1} aria-live="polite">
            {receipt && <div className="hc-receipt" role="status">
              <CircleCheck size={21} />{t(tr('メールサーバーが受け付けました。受付番号　', '邮件服务器已受理，查询编号为 ', 'Our mail server accepted your message. Reference '))}{receipt}
            </div>}
            {notice && <p className="hc-alert" role="alert">
              {notice === 'limit' ? t(tr('送信回数の上限です。10分後にお試しください。', '提交次数过多，请 10 分钟后重试。', 'Too many attempts. Try again in 10 minutes.'))
                : notice === 'invalid' ? t(tr('お名前、メールアドレス、入力内容をご確認ください。', '请检查姓名、邮箱和咨询内容。', 'Check your name, email and message.'))
                : t(tr('受付を確認できませんでした。お急ぎの場合はお電話ください。', '未能确认是否受理。如需尽快确认，请电话联系。', 'We could not confirm receipt. Please call for urgent inquiries.'))}
            </p>}
            {draft && <MailDraft draft={draft} />}
          </div>
        </form>
      </div>
    </div>
  )
}
