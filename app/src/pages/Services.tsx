import { Link } from 'react-router-dom'
import { ArrowRight, Plus } from 'lucide-react'
import { Intro } from '../components/Layout'
import { useT,tr } from '../hooks/useT'

const services=[
  [tr('健康相談','健康咨询','Health consultations'),tr('日々の生活で気になることをお聞きし、生活習慣を振り返るお手伝いをします。診断や治療は医療機関にご相談ください。','围绕日常生活中的困扰，协助梳理生活习惯。诊断与治疗请咨询医疗机构。','Talk through your daily routines. Consult a healthcare provider for diagnosis and treatment.')],
  [tr('ライフスタイル','生活方式','Lifestyle'),tr('食事、休息、運動について、普段の生活に取り入れやすい習慣を一緒に考えます。','从饮食、休息、活动等方面讨论适合日常的习惯。','Discuss practical approaches to meals, rest and activity.')],
  [tr('温養ケア体験','温养体验','Wellness experiences'),tr('お茶の時間や足湯などの体験内容、開催予定についてご案内します。','可咨询品茶、足浴等体验内容和安排。','Ask about tea experiences, foot baths and upcoming sessions.')],
  [tr('お茶と製品販売','茶与商品销售','Tea and products'),tr('雲南のお茶や贈答品をご紹介します。法人様はご希望の数量と納期をお知らせください。','介绍云南茶与礼品。企业采购请附需求数量和期望交期。','Discover Yunnan tea and gifts. For trade requests, please include quantities and dates.')],
  [tr('商品のお取り寄せ','采购咨询','Product sourcing'),tr('ご希望の商品と数量をもとに、お取り扱いの可否を個別に確認します。','根据品名、数量逐一确认能否提供。','Tell us the item and quantity so we can check availability.')],
  [tr('訪日医療のご案内','赴日医疗信息','Visiting Japan for care'),tr('日本の医療機関を受診する際の一般的な手続きについてご案内します。初回のご連絡に診療記録を添付しないでください。','提供赴日就诊流程的一般信息。首次咨询请勿附病历。','General information about visiting medical institutions in Japan. Do not include medical records in your first inquiry.')],
  [tr('ウェルネス旅行','康养旅行','Wellness travel'),tr('ご希望の地域や時期をお聞きし、旅行会社との連携についてご案内します。','了解地区与时间需求，介绍与旅行社的合作方式。','Ask about cooperation with travel agencies for your preferred dates and region.')],
  [tr('事業連携・経営管理','经营管理与合作','Business cooperation'),tr('日本と中国の事業者様からの連携や商品企画のご相談を承ります。','面向中日企业提供产品企划和业务合作咨询。','Discuss product development and business partnerships in Japan and China.')],
  [tr('暮らしと養生の講座','生活与养生讲座','Workshops'),tr('お茶や日々の過ごし方に関する講座のご依頼は、人数や希望日を添えてご連絡ください。','茶与生活方式讲座可按人数和日期咨询。','For tea and lifestyle workshops, include your group size and preferred dates.')],
]
export default function Services(){
  const t=useT()
  return <>
    <Intro tag="SERVICES" title={t(tr('事業案内','服务项目','Services'))} desc={t(tr('ご関心のある項目を開いて、内容をご確認ください。','点击下方项目了解服务内容。','Open a topic to learn more.'))}/>
    <section className="wrap service-list">
      <img className="story-photo" src="/service-consulting.jpg" alt=""/>
      <div>{services.map(([name,desc],i)=><details key={i}>
        <summary><span>0{i+1}</span>{t(name)}<Plus size={19}/></summary>
        <p>{t(desc)}</p>
        <Link className="textlink" to={i===3?'/shop':i===7?'/contact?type=business':'/contact'}>{i===3?t(tr('お茶を見る','查看茶礼','View tea')):t(tr('お問い合わせ','联系咨询','Contact us'))}<ArrowRight size={16}/></Link>
      </details>)}</div>
    </section>
  </>
}
