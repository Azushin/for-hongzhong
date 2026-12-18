import { mailbox } from '../../public-contact.json'
import { Link, useLocation } from 'react-router-dom'
import { Intro } from '../components/Layout'
import { useCatalog, yen, type Catalog } from '../hooks/useCatalog'
import { useT,tr } from '../hooks/useT'

export function TermsTable({catalog}:{catalog:Catalog}){
  const {terms,price,shipping}=catalog
  if(!terms||price===null||shipping===null)return null
  return <dl className="facts" lang="ja">
    <dt>販売業者</dt><dd>鴻衷株式会社</dd>
    <dt>運営責任者</dt><dd>{terms.sellerContact}</dd>
    <dt>所在地</dt><dd>大阪府大阪市中央区北久宝寺町4丁目3-8 本町アーバンライフ901号室</dd>
    <dt>お問い合わせ</dt><dd>090-3659-8041<br/>{mailbox}</dd>
    <dt>販売価格（税込）</dt><dd>昔帰 プーアル生茶 1箱（6 g × 5袋） {yen(price)}</dd>
    <dt>送料・その他の費用</dt><dd>日本国内一律、1注文につき {yen(shipping)}。その他の手数料なし。</dd>
    <dt>お支払い</dt><dd>クレジットカードによる一括払い。Stripe 決済画面での注文確定時に決済されます。</dd>
    <dt>配送・引渡時期</dt><dd>{terms.dispatch}<br/>{terms.delivery}</dd>
    <dt>返品・交換・キャンセル</dt><dd>{terms.returns}</dd>
    <dt>販売数量</dt><dd>在庫の範囲内で1注文につき{catalog.maxQuantity}箱まで。定期購入ではありません。</dd>
  </dl>
}
export default function Policy(){
  const {pathname}=useLocation()
  const t=useT()
  const trade=pathname==='/commerce'
  const {catalog,failed,reload}=useCatalog(trade)
  const privacy=pathname==='/privacy'
  const notice=pathname==='/disclaimer'
  const title=trade?tr('特定商取引法に基づく表記','日本通信销售条款','Commercial terms'):privacy?tr('プライバシーポリシー','隐私政策','Privacy policy'):notice?tr('ご利用にあたって','使用须知','Site notice'):tr('ページが見つかりません','未找到页面','Page not found')
  return <>
    <Intro tag={trade?'COMMERCE':privacy?'PRIVACY':notice?'SITE NOTICE':'404'} title={t(title)}/>
    <div className="wrap prose legal">
      {trade && (failed?<button className="textlink" onClick={reload}>{t(tr('再読み込み','重新加载','Retry'))}</button>:!catalog?<p>…</p>:<>
        {catalog.mode!=='live' && <p className="notice">{t(tr('現在、一般のご注文・決済は受け付けておりません。','目前尚未开放正式订单和收款。','We are not taking live orders or payments.'))}</p>}
        {catalog.terms?<TermsTable catalog={catalog}/>:<p>{t(tr('販売業者は鴻衷株式会社です。価格・送料・お届け日数・返品条件は、販売開始前にこちらに掲載します。','销售方为鴻衷株式会社。价格、运费、交付时间及退货条件将在开售前公布。','The seller is Hongzhong Co., Ltd. Pricing, shipping, delivery and returns will be published before sales start.'))}</p>}
      </>)}
      {privacy && <>
        <h2>{t(tr('お預かりする情報と利用目的','收集的信息与用途','Information and purpose'))}</h2>
        <p>{t(tr('鴻衷株式会社は、お名前、会社名、ご連絡先、ご相談内容をお問い合わせへの回答、お見積もり、アフターサービスのために使用します。病歴、診療記録、カード情報をお問い合わせ欄に入力しないでください。','鴻衷株式会社使用姓名、企业名称、联系方式、咨询内容回复询问、提供报价和售后服务。请勿在咨询中填写病史、病历或银行卡信息。','Hongzhong uses your name, organization, contact details and message to reply, prepare quotes and provide after-sales support. Do not send medical or payment card details.'))}</p>
        <p>{t(tr('ご注文時は氏名、電話番号、メールアドレス、配送先、購入内容、決済状況を、注文管理、配送、返品対応および会計処理に使用します。カード番号は当社サイトで収集・保存しません。','下单时使用姓名、电话、邮箱、收货地址、订单内容和支付状态以管理订单、配送、处理退货与会计事务。本站不收集或保存卡号。','For orders we use your name, email, phone, shipping address, purchases and payment status for fulfillment, returns and accounting. Our site does not collect or store card numbers.'))}</p>
        <h2>{t(tr('外部サービスと保管','服务提供商与保管','Providers and retention'))}</h2>
        <p>{t(tr('新着通知のため、受付番号とメールアドレスを Netlify Forms にも保存し、当社の Gmail 宛てに送ります。通知にはお問い合わせ本文を含めません。','为提醒工作人员查收，我们还会将受理编号和邮箱地址保存在 Netlify Forms，并发送至公司的 Gmail。通知中不含咨询正文。','For staff alerts, we also store the reference number and email address in Netlify Forms and send them to our company Gmail inbox. Alerts exclude the message text.'))}</p>
        <p>{t(tr('ご入力のメールアドレスに担当者から返信します。サイトで受け付けたお問い合わせと対応記録は当社のデータベースに保存します。照会コードで確認できるのは対応状況とサイト上の回答です。メール本文は表示されません。コードは第三者と共有しないでください。メールで送信する場合、メール配信サービスと当社が指定する受信サービス（Google 等）が内容を取り扱います。メールアプリで下書きを開く場合は、ご利用のメールサービスにも内容が渡ります。決済には Stripe、商品の発送には配送事業者を利用します。サイト運営やデータ保管には外部のクラウドサービスを利用し、日本国外で情報が取り扱われる場合があります。','工作人员会通过您填写的邮箱回复。网站受理的留言与处理记录保存在公司数据库中。凭查询码可以查看处理进度和站内答复，邮件正文不在查询页显示。请勿分享查询码。采用邮件发送时，发信服务及公司指定的收件服务（如 Google）会处理相关内容。使用邮件应用打开草稿时，所选邮件服务也会接收相关内容。结账使用 Stripe，配送交由承运商处理。网站和数据托管使用外部云服务，可能在日本境外处理信息。','We reply to the email address you provide. We store inquiries submitted on this site and records of how we handle them in our database. A lookup code shows the status and any on-site reply. It does not show email content. Please keep the code private. For email inquiries, our sending and receiving providers, such as Google, process your inquiry. Opening a draft in your email app also shares its contents with your email provider. We use Stripe for payments and carriers for delivery. Cloud hosting and storage may involve processing outside Japan.'))}</p>
        <p>{t(tr('表示言語を端末に保存します。業務と法令上必要な期間を経た個人情報は、適切に削除します。開示、訂正、利用停止などのご相談は下記までお寄せください。','浏览器会保存语言偏好。超过业务和法定保管期限后适当删除个人信息。查阅、更正或停止使用请与我们联系。','Your language preference is stored on this device. Data is deleted when it is no longer needed for business or legal purposes. Contact us about access, correction or stopping use.'))}</p>
      </>}
      {notice && <>
        <p>{t(tr('掲載内容は日々の暮らしについての一般的な情報です。診断・治療を行うものではありません。健康に関する個別の判断は医療機関にご相談ください。','网站提供一般生活信息，不提供诊断或治疗。有具体健康问题请咨询医疗机构。','Our information is general and does not provide a diagnosis or treatment. Contact a healthcare provider about individual health concerns.'))}</p>
        <p>{t(tr('写真にはイメージを含みます。企画段階の商品についてはお取り扱いをお約束するものではありません。ご注文前に販売条件をご確認ください。','部分图片为示意。企划中的产品不保证供货，下单前请查看交易条款。','Some images are illustrative. Products in development may not be available. Review the terms before you order.'))}</p>
      </>}
      {(privacy||notice||trade)&&<><p>鴻衷株式会社<br/><a href={'mailto:' + mailbox}>{mailbox}</a></p>
        <Link className="textlink" to="/contact">{t(tr('お問い合わせ','联系我们','Contact'))}</Link></>}
      <Link className="textlink" to="/">{t(tr('ホームへ','返回首页','Back home'))}</Link>
    </div></>
}
