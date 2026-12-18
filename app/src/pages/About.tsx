import { mailbox } from '../../public-contact.json'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Intro } from '../components/Layout'
import { useT, tr } from '../hooks/useT'
export default function About(){
  const t=useT()
  return <>
    <Intro tag="OUR COMPANY" title={t(tr('鴻衷について','关于鸿衷','About Hongzhong'))}/>
    <section className="wrap split">
      <img className="story-photo" src="/about-clinic.jpg" alt={t(tr('和室のイメージ','茶室示意','Illustrative tea room'))}/>
      <div className="story">
        <h2>{t(tr('一人ひとりの暮らしに、\n耳を傾ける。','好的服务，\n从倾听开始。','It starts with listening.'))}</h2>
        <p>{t(tr('鴻衷は医学博士が創業した大阪の会社です。食事や休息の取り方など、普段の暮らしを振り返るお手伝いをしています。','鸿衷由医学博士在大阪创立，从饮食、休息等日常习惯出发，为个人提供生活方式咨询。','Founded in Osaka by a doctor of medical science, Hongzhong helps people reflect on daily routines, including food and rest.'))}</p>
        <p>{t(tr('もう一つの仕事は、中国・雲南のお茶を日本へお届けすること。ご家庭用のお茶選びから、法人様の贈答品のご相談まで承ります。','我们也致力于将中国云南的茶带到日本，提供家庭选茶和企业赠礼咨询。','We also bring tea from Yunnan to Japan, helping individuals and companies choose tea for home or as a gift.'))}</p>
        <Link className="textlink" to="/services">{t(tr('事業案内','服务项目','Our services'))}<ArrowRight size={18}/></Link>
      </div>
    </section>
    <section className="wrap prose"><h2>{t(tr('会社概要','企业信息','Company details'))}</h2>
      <dl className="facts">
        <dt>{t(tr('法人名','公司名称','Company'))}</dt><dd>鴻衷株式会社</dd>
        <dt>{t(tr('法人番号','法人编号','Company number'))}</dt><dd>9120001268483</dd>
        <dt>{t(tr('本店所在地','注册地址','Registered office'))}</dt><dd>大阪府大阪市中央区北久宝寺町4丁目3-8 本町アーバンライフ901号室<br/>{t(tr('ご訪問の際は事前にご連絡ください。','到访前请先预约。','Please make an appointment before visiting.'))}</dd>
        <dt>{t(tr('電話','电话','Phone'))}</dt><dd><a href="tel:+819036598041">090-3659-8041</a></dd>
        <dt>{t(tr('お問い合わせ','邮箱','Email'))}</dt><dd><a href={'mailto:' + mailbox}>{mailbox}</a></dd>
      </dl>
    </section></>
}
