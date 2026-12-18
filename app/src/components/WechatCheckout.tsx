import { useRef, useState } from 'react'
import { Copy } from 'lucide-react'
import { tr, useLang, useT } from '../hooks/useT'

export function WechatCheckout({quantity}:{quantity:number}) {
  const t = useT()
  const {lang} = useLang()
  const [copied, setCopied] = useState('')
  const link = useRef<HTMLTextAreaElement>(null)
  // 只带公开的数量和语言，不把订单号、付款会话或顾客资料放进可复制网址。
  const url = location.origin + '/#/shop?qty=' + quantity + '&lang=' + lang
  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(url)
    } catch {
      link.current?.focus()
      link.current?.select()
      setCopied('manual')
    }
  }
  return <aside className="wc-help">
    <strong>{t(tr('WeChat でご覧の方へ','正在微信中浏览','Viewing in WeChat'))}</strong>
    <p>{t(tr('カード決済は Safari または Chrome でのご利用をおすすめします。すでにお支払い済みの場合は、再注文しないでください。','银行卡付款建议使用 Safari 或 Chrome。如已扣款，请勿重新下单。','For card payments we recommend Safari or Chrome. If already charged, do not place another order.'))}</p>
    <details>
      <summary>{t(tr('別のブラウザで開く方法','如何在手机浏览器中打开','How to open in your browser'))}</summary>
      <p>{t(tr('右上の「…」からブラウザで開くか、下のリンクをコピーして貼り付けてください。数量と合計をもう一度ご確認ください。','点右上角「…」选择在浏览器打开，或复制下方链接粘贴到手机浏览器。请重新核对数量和金额。','Use the “…” menu to open your browser or paste this link in Safari or Chrome. Check the quantity and total again.'))}</p>
      <textarea ref={link} rows={3} readOnly inputMode="none" value={url} onClick={e=>e.currentTarget.select()} aria-label={t(tr('商品ページのURL','商品链接','Product URL'))}/>
      <button type="button" onClick={copy}><Copy size={16}/>{t(tr('リンクをコピー','复制商品链接','Copy product link'))}</button>
      <span role="status">{copied===url?t(tr('コピー済み','已复制','Copied')):copied==='manual'?t(tr('上のリンクを長押ししてコピーしてください。','请长按上方链接，选择全选并复制。','Press and hold the link, select all and copy.')):''}</span>
    </details>
  </aside>
}
