import { useEffect,useState } from 'react'
import { Link,useSearchParams } from 'react-router-dom'
import { tr,useT } from '../hooks/useT'
import { yen } from '../hooks/useCatalog'
import { Intro } from '../components/Layout'

const labels={
  pending:tr('お支払い確認中','付款确认中','Awaiting confirmation'),
  expired:tr('決済期限切れ','支付已过期','Checkout expired'),
  paid:tr('お支払い確認済み','已付款','Payment received'),
  packing:tr('発送準備中','备货中','Preparing your order'),
  shipped:tr('発送済み','已发货','Shipped'),
  support:tr('お問い合わせ対応中','售后处理中','Support in progress'),
  refunded:tr('返金処理済み','已处理退款','Refund processed'),
  partial_refund:tr('一部返金','部分退款','Partial refund'),
  review:tr('店舗で確認中','店家核实中','Under review')
}
const carriers={yamato:'ヤマト運輸',sagawa:'佐川急便',japanpost:'日本郵便',other:''}
type Order={orderId:string,status:keyof typeof labels,carrier:keyof typeof carriers|null,tracking:string|null,quantity:number,total:number,mode:string}
export default function OrderPage(){
  const [params]=useSearchParams()
  const t=useT()
  const session=params.get('session_id')
  const [result,setResult]=useState<Order|null>(null)
  const [failed,setFailed]=useState(false)
  const [version,setVersion]=useState(0)
  useEffect(()=>{
    if(!session)return
    let alive=true
    let timer=0
    let attempts=0
    async function lookup(){
      try{
        const res=await fetch('/api/shop?action=status&session_id='+encodeURIComponent(session!),{cache:'no-store',signal:AbortSignal.timeout(16000)})
        if(!res.ok)throw Error()
        const data:Order=await res.json()
        if(!Object.hasOwn(labels,data.status))throw Error()
        if(alive){
          setResult(data);setFailed(false)
          if(data.status==='pending'&&attempts++<3)timer=window.setTimeout(lookup,5500)
        }
      }catch{if(alive)setFailed(true)}
    }
    void lookup()
    return ()=>{alive=false;window.clearTimeout(timer)}
  },[session,version])
  return <>
    <Intro tag="ORDER STATUS" title={t(tr('ご注文の確認','订单查询','Track an order'))}/>
    <div className="wrap prose legal" aria-live="polite">
      {!session?<p>{t(tr('ご注文後の確認画面、または店舗からのメールに記載された専用リンクを開いてください。お手元にない場合は、下記よりお問い合わせください。','请打开付款后返回的确认页或店铺邮件中的专属链接。若未收到邮件，请通过下方入口联系售后。','Open the private link from your checkout confirmation or store email. Contact us below if you cannot find it.'))}</p>:failed?<p role="alert">{t(tr('ご注文を確認できませんでした。再決済せずに店舗までご連絡ください。','暂时未能核实订单，请勿重复支付，请联系店家。','We could not verify this order. Contact us before paying again.'))}</p>:!result?<p>{t(tr('照会中…','正在核实…','Checking…'))}</p>:<>
        {result.mode!=='live'&&<p className="notice">{t(tr('テスト専用・発送されません','仅演练，不实际发货','Test only · No shipment'))}</p>}
        <h2>{t(labels[result.status])}</h2>
        <dl className="facts"><dt>{t(tr('注文番号','订单号','Order'))}</dt><dd>{result.orderId}</dd>
        <dt>{t(tr('商品','商品','Product'))}</dt><dd>{t(tr('昔帰 プーアル生茶','昔归普洱生茶','Xigui raw Pu-erh'))} × {result.quantity}</dd>
        <dt>{t(tr('注文時合計','原订单合计','Order total'))}</dt><dd>{yen(result.total)}</dd>
        {result.tracking&&<><dt>{t(tr('配送・追跡番号','物流与单号','Tracking'))}</dt><dd>{result.carrier&&carriers[result.carrier]} {result.tracking}</dd></>}</dl>
        <p>{t(tr('このページのURLは注文照会専用です。ブックマークし、第三者と共有しないでください。','请收藏本页用于后续查单，勿将专属链接分享给他人。','Bookmark this private tracking page and keep its link confidential.'))}</p>
      </>}
      {session&&<button className="textlink" onClick={()=>{setFailed(false);setResult(null);setVersion(v=>v+1)}}>{t(tr('更新','刷新','Refresh'))}</button>}
      <Link className="textlink" to="/contact?type=support">{t(tr('ご注文・返品のご相談','订单与售后咨询','Orders and returns'))}</Link>
    </div></>
}
