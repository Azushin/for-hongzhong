import { useEffect, useRef, useState, type FormEvent } from 'react'
import { takeTicket } from '../lib/inquiry'
import { Link } from 'react-router-dom'
import { ArrowRight, Search } from 'lucide-react'
import { tr, useLang, useT } from '../hooks/useT'
import { requestJSON } from '../lib/embedded'
import './contact.css'

const labels = {
  new: tr('受付済み','已受理','Received'),
  processing: tr('確認中','处理中','In progress'),
  answered: tr('回答済み','已回复','Answered'),
  closed: tr('対応完了','已办结','Closed'),
}
const problems = {
  invalid: tr('送信時の32文字の照会コードを入力してください。','请输入提交时的 32 位保密查询码。','Enter the 32-character lookup code from your submission.'),
  missing: tr('該当するお問い合わせがありません。コードをご確認ください。','查不到对应留言，请核对查询码。','No matching inquiry. Check the code.'),
  limit: tr('しばらく待ってから再度お試しください。','查询次数过多，请稍后再试。','Too many attempts. Try again later.'),
  offline: tr('現在対応状況を確認できません。時間をおいてお試しください。','暂时无法查询进度，请稍后重试。','Inquiry status is temporarily unavailable. Try again later.'),
}
type Reply = { id:string; mode:'demo'|'live'; status:keyof typeof labels; reply:string; updatedAt:string; emailRepliedAt?:string|null }

export default function InquiryStatus() {
  const t = useT()
  const { lang } = useLang()
  const [result,setResult] = useState<Reply|null>(null)
  const [error,setError] = useState<keyof typeof problems|null>(null)
  const [busy,setBusy] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const code = takeTicket()
    if (code && input.current) input.current.value = code
  }, [])

  function clear() {
    setResult(null)
    setError(null)
  }
  async function lookup(event:FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const field = form.querySelector('input')!
    const ticket = field.value.normalize('NFKC').replace(/[\s-]/g,'').toUpperCase()
    clear()
    if (!/^[0-9A-F]{32}$/.test(ticket)) return setError('invalid')
    setBusy(true)
    field.blur()
    try {
      // 查询码仅通过请求体发送，避免出现在链接、浏览历史和跳转来源中。
      const {res, data} = await requestJSON<Reply>('/api/contact?action=lookup', {
        method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ticket}),
        cache:'no-store', redirect:'error', credentials:'omit', referrerPolicy:'same-origin',
      }, 15000)
      if (res.status===404) return setError('missing')
      if (res.status===429) return setError('limit')
      if (!res.ok || !data || !Object.prototype.hasOwnProperty.call(labels,data.status)
        || !['demo','live'].includes(data.mode) || typeof data.reply!=='string'
        || !/^[0-9A-F]{12}$/.test(data.id) || !Number.isFinite(Date.parse(data.updatedAt))
        || (data.emailRepliedAt != null && (typeof data.emailRepliedAt!=='string' || !Number.isFinite(Date.parse(data.emailRepliedAt))))) throw new Error()
      setResult(data)
    } catch {
      setError('offline')
    } finally {
      setBusy(false)
    }
  }

  return <div className="hz-contact">
    <section className="hc-status wrap">
      <header className="hc-intro">
        <span className="hc-kicker">INQUIRY</span>
        <h1>{t(tr('対応状況の確認','留言处理进度','Inquiry status'))}</h1>
        <p>{t(tr(
          'メールでの返信は受信トレイでご確認ください。照会コードを入力すると、対応状況やサイト上の回答をご覧いただけます。コードは第三者と共有しないでください。',
          '如需查看进度和站内答复，请输入查询码并妥善保管。邮件回复请直接在邮箱查看。',
          'Use your code to check progress and any on-site reply. Keep it private. You can read email replies directly in your inbox.',
        ))}</p>
      </header>
      <form className="hc-fields" onSubmit={lookup} onReset={clear} autoComplete="off" aria-busy={busy} method="post">
        <label className="hc-full">{t(tr('照会コード（32文字）','保密查询码（32 位）','Private lookup code (32 characters)'))}
          <input ref={input} id="hc-lookup-code" type="text" required autoComplete="off" autoCorrect="off" autoCapitalize="characters"
            enterKeyHint="search" spellCheck={false} maxLength={80} disabled={busy} onChange={clear}/>
        </label>
        <div className="hc-full hc-actions">
          <button className="hc-button" type="submit" disabled={busy}>
            <Search size={17}/>{busy ? t(tr('確認中…','查询中…','Checking…')) : t(tr('対応状況を確認する','查询处理进度','Check inquiry status'))}
          </button>
          <button className="hc-copy" type="reset" disabled={busy}>{t(tr('入力と結果を消去','清空查询码和结果','Clear code and results'))}</button>
        </div>
      </form>
      {error && <p role="alert" className="hc-alert">{t(problems[error])}</p>}
      <div aria-live="polite">
        {result && <section className="hc-ticket">
          {result.mode==='demo' && <small>{t(tr('テスト専用です。実際のメール送信はありません。','本机演练，不会发送真实邮件。','Demo only. No email is sent.'))}</small>}
          <h2>{t(labels[result.status])}</h2>
          <p>{t(tr('受付番号　','受理编号　','Reference '))}<b>{result.id}</b></p>
          <span className="hc-hint">{t(tr('最終更新（日本時間）','更新于（日本时间）','Updated (Japan time) '))}
            <time dateTime={result.updatedAt}>{new Date(result.updatedAt).toLocaleString(lang,{timeZone:'Asia/Tokyo'})}</time>
          </span>
          {result.emailRepliedAt && <p>{t(result.mode === 'demo'
            ? tr('メールでの返信を記録しました（テスト）。','已模拟登记邮件回复。','An email reply was recorded for this demo.')
            : tr('担当者がメールで返信しました。受信トレイと迷惑メールフォルダをご確認ください。','工作人员已通过邮件回复，请查看收件箱和垃圾邮件文件夹。','Our team replied by email. Check your inbox and spam folder.'))}</p>}
          {result.reply && <>
            <h3>{t(tr('サイト上の回答','站内答复','On-site reply'))}</h3>
            <p className="hc-reply">{result.reply}</p>
          </>}
        </section>}
      </div>
      <Link className="textlink" to="/contact">{t(tr('お問い合わせに戻る','返回咨询页','Back to inquiries'))}<ArrowRight size={16}/></Link>
    </section>
  </div>
}
