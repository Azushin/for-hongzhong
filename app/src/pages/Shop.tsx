import { useEffect, useRef, useState } from 'react'
import { isWeChat, newRequestId, requestJSON } from '../lib/embedded'
import { WechatCheckout } from '../components/WechatCheckout'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Minus, Plus, ShoppingBag } from 'lucide-react'
import { useCatalog, yen } from '../hooks/useCatalog'
import { tr, useLang, useT } from '../hooks/useT'
import { TermsTable } from './Policy'

const pictures=['service-wellness','contact-bg','hero-bg']
const failure=tr('お支払い画面を開けませんでした。時間をおいてお試しください。','暂时无法打开付款页，请稍后再试。','Unable to open checkout. Please try again later.')
const product=tr('昔帰 プーアル生茶','昔归普洱生茶','Xigui raw Pu-erh')
const specs=tr('中国・雲南省 / 茶葉 6 g × 5袋','中国云南 / 散茶 6 g × 5 袋','Yunnan, China / Loose leaf 6 g × 5')
export default function Shop(){
  const {catalog,failed,reload}=useCatalog()
  const t=useT()
  const {lang}=useLang()
  const [params]=useSearchParams()
  const [photo,setPhoto]=useState(0)
  const [quantity,setQty]=useState(()=>{
    const q=params.get('qty') || ''
    return /^(?:[1-9]|10)$/.test(q)?Number(q):1
  })
  const [returned,setReturned]=useState(false)
  useEffect(()=>{
    // 从付款页面通过系统返回时，浏览器可能恢复一张仍在等待跳转的页面。
    const restore=(e:PageTransitionEvent)=>{
      if(!e.persisted)return
      setBusy(false)
      setReview(false)
      setReturned(true)
      reload()
    }
    window.addEventListener('pageshow',restore)
    return ()=>window.removeEventListener('pageshow',restore)
  },[reload])
  const [review,setReview]=useState(false)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const lastRequest=useRef({key:'',id:''})
  const confirmed=useRef<HTMLDivElement>(null)
  const limit=catalog?Math.min(catalog.stock,catalog.maxQuantity):0
  const qty=limit>0?Math.min(quantity,limit):1
  const available=catalog?.available===true && catalog.price!==null && catalog.shipping!==null && !!catalog.terms && limit>0
  const price=catalog?.price??0
  const shipping=catalog?.shipping??0
  const total=price*qty+shipping
  const trial=catalog?.mode==='demo'||catalog?.mode==='test'
  const checkout=async()=>{
    if(!catalog||!available||busy||qty>limit||!review)return
    setBusy(true)
    setError('')
    try {
      const key=[price,shipping,qty,lang].join('/')
      if(lastRequest.current.key!==key)lastRequest.current={key,id:newRequestId()}
      const {res,data}=await requestJSON<{url:string,error:string}>('/api/shop?action=checkout',{
        method:'POST',headers:{'Content-Type':'application/json'},referrerPolicy:'same-origin',
        body:JSON.stringify({price,shipping,quantity:qty,requestId:lastRequest.current.id,lang})
      },24000)
      if(!res.ok){
        if(['OUT_OF_STOCK','PRICE_CHANGED','CLOSED','CONFLICT'].includes(data.error)){
          lastRequest.current={key:'',id:''}
          setReview(false);setQty(1);reload()
          setError(t(tr('価格・在庫または注文の状態が変わりました。再度ご確認ください。','价格、库存或订单状态有变，请重新确认。','Price, stock or order status changed. Please review again.')))
        }else if(res.status===429)setError(t(tr('時間をおいてからお試しください。','请求过于频繁，请稍后重试。','Please wait before trying again.')))
        else throw Error()
        setBusy(false)
        return
      }
      const url=new URL(data.url,location.origin)
      const safe=catalog.mode==='demo'?url.origin===location.origin&&url.pathname==='/api/shop'&&url.searchParams.get('action')==='demo':url.origin==='https://checkout.stripe.com'
      if(!safe)throw Error()
      window.location.assign(url.href)
    }catch{setError(t(failure));setBusy(false)}
  }
  return <div className="wrap shop">
    <nav className="crumb"><Link to="/products">{t(tr('商品紹介','产品目录','Products'))}</Link> / {t(product)}</nav>
    {trial&&<p className="notice" role="status">{t(tr('テスト専用｜実際の請求・配送はありません。','测试演练｜金额仅作示例，不会实际扣款或发货。','Test mode · No real charges or shipping.'))}</p>}
    {(params.has('cancel')||returned)&&<p className="notice">{t(tr('決済画面から戻りました。二重注文を防ぐため、お支払い済みの場合は再度購入せずにご連絡ください。','已从结账页返回。若已付款，请勿重复支付，请联系售后。','Back from checkout. If you already paid, please contact us before trying again.'))}</p>}
    <div className="shop-columns">
      <div><img className="shop-picture" src={'/'+pictures[photo]+'.jpg'} alt={t(tr('お茶のある暮らしのイメージ','品茶情景示意','Illustrative tea scene'))}/>
        <div className="thumbs">{pictures.map((item,i)=><button key={item} aria-label={t(tr('写真','图片','Image'))+' '+(i+1)} aria-pressed={photo===i} onClick={()=>setPhoto(i)}><img src={'/'+item+'.jpg'} alt=""/></button>)}</div>
        <small>{t(tr('写真はイメージです。茶器は含まれません。','图片为场景示意，不含茶具。','Illustrative scenes. Teaware not included.'))}</small>
      </div>
      <div className="buy">
        <div className="eyebrow">XIGUI  /  YUNNAN</div>
        <h1>{t(product)}</h1>
        <p>{t(tr('茶葉のギフトセット','散茶礼盒','Loose-leaf gift set'))} · 30 g</p>
        <p>{t(tr('雲南省・昔帰の茶葉を、ひと包みずつ。袋を開け、茶葉を急須や蓋碗に移してお楽しみください。ティーバッグではありません。','来自云南昔归的普洱生茶，分装成五小袋。撕开小袋，将散茶倒入茶壶或盖碗冲泡，请勿连袋冲泡。','Five portions of raw Pu-erh from Xigui, Yunnan. Open a sachet and brew the loose leaves in a teapot or gaiwan. These are not tea bags.'))}</p>
        <b>{t(specs)}</b>
        <div className="selection" aria-live="polite">
          {failed?<><p>{t(tr('ただいま販売状況を確認できません。','暂时无法确认销售状态。','Unable to check availability.'))}</p><button className="textlink" onClick={reload}>{t(tr('再読み込み','重试','Retry'))}</button></>:!catalog?<p>{t(tr('販売状況を確認中…','查询销售状态…','Checking availability…'))}</p>:!available?<h3>{catalog.mode==='closed'?t(tr('オンライン販売 準備中','线上销售筹备中','Online sales coming soon')):t(tr('現在、在庫がありません','暂时缺货','Out of stock'))}</h3>:<>
            <div className="between"><h3>{yen(price)} <small>{t(tr('税込 / 1箱','含税 / 盒','incl. tax / box'))}</small></h3>
            <div className="stepper"><button disabled={qty<=1||busy} aria-label={t(tr('数量を減らす','减少数量','Remove one'))} onClick={()=>{setQty(qty-1);setReview(false)}}><Minus size={17}/></button><output>{qty}</output><button disabled={qty>=limit||busy} aria-label={t(tr('数量を増やす','增加数量','Add one'))} onClick={()=>{setQty(qty+1);setReview(false)}}><Plus size={17}/></button></div></div>
            <div className="between"><span>{t(tr('送料（日本国内のみ）','运费（仅日本国内）','Shipping within Japan only'))}</span><span>{yen(shipping)}</span></div>
            <div className="between"><b>{t(tr('合計（税込）','含税合计','Total with tax'))}</b><b>{yen(total)}</b></div>
            <button className="btn" disabled={busy} onClick={()=>{setReview(true);requestAnimationFrame(()=>{confirmed.current?.focus({preventScroll:true});confirmed.current?.scrollIntoView({block:'start'})})}}><ShoppingBag size={17}/>{t(tr('ご注文内容を確認','确认订单内容','Review order'))}<ArrowRight size={17}/></button>
          </>}
          {error&&!review&&<p role="alert">{error}</p>}
          <Link className={available?'textlink':'btn'} to="/contact?type=product&item=tea">{t(tr('商品について相談する','咨询这款茶','Ask about this tea'))}<ArrowRight size={17}/></Link>
        </div>
        <Link className="textlink" to="/contact?type=business">{t(tr('法人ギフト・お見積もり','企业团购与报价','Business gifts & quotes'))}<ArrowUpRight size={17}/></Link>
      </div>
    </div>
    {review&&available&&<div className="confirm-box" ref={confirmed} tabIndex={-1}>
      <h2>{t(tr('ご注文内容の確認','订单确认','Review your order'))}</h2>
      <p>{t(product)} 6 g × 5 / {yen(price)} × {qty} = {yen(price*qty)}</p>
      <p>{t(tr('送料','运费','Shipping'))} {yen(shipping)}</p>
      <h3>{t(tr('お支払い合計（税込）','含税应付合计','Total with tax'))} {yen(total)}</h3>
      <TermsTable catalog={catalog}/>
      <p>{t(tr('お届け先の入力とお支払いは次の画面で行います。','下一步填写日本收货地址并支付。','Enter your Japanese shipping address and pay on the next page.'))} <Link to="/privacy">{t(tr('個人情報の取り扱い','隐私政策','Privacy policy'))}</Link></p>
      {trial&&<p className="notice">{t(tr('テスト注文です。実際の請求・配送はありません。','仅演练订单，不实际扣款或发货。','Test order only.'))}</p>}
      {isWeChat()&&<WechatCheckout quantity={qty}/>}
      {error&&<p role="alert">{error}</p>}
      <button className="btn" disabled={busy} onClick={checkout}>{busy?'…':trial?t(tr('テスト決済へ','进入模拟付款','Test checkout')):t(tr('Stripeで配送先入力・決済へ','进入 Stripe 填写地址并付款','Continue to Stripe'))}<ArrowRight size={16}/></button>
      <button className="textlink" disabled={busy} onClick={()=>{setReview(false);window.scrollTo(0,0)}}>{t(tr('数量を変更する','修改数量','Change quantity'))}</button>
    </div>}
    <div className="shop-links"><Link to="/commerce">{t(tr('特定商取引法に基づく表記','交易条款','Commercial terms'))}</Link><Link to="/order">{t(tr('ご注文の確認','查询订单','Track your order'))}</Link><Link to="/contact?type=support">{t(tr('配送・返品のお問い合わせ','物流与售后','Delivery & returns'))}</Link></div>
  </div>
}
