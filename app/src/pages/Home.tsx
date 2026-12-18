import { useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Leaf, Mail, Phone } from 'lucide-react'
import { useT, tr } from '../hooks/useT'
import { TeaFilm } from '../components/TeaFilm'
import { mailbox } from '../../public-contact.json'

const slides=[
  {img:'contact-bg', tag:'01   /   TEA & LIFE', heading:tr('一服のお茶から、\n日々をととのえる。','从一杯茶开始，\n照顾好每一天。','Everyday care,\none cup at a time.'),action:tr('雲南のお茶を見る','探索云南茶礼','Discover Yunnan tea'),to:'/shop'},
  {img:'service-consulting',tag:'02   /   CONSULTATION',heading:tr('いつもの暮らしを、\n話すことから。','从聊聊日常，\n到照顾自己。','A conversation\nabout daily life.'),action:tr('事業案内を見る','了解我们的服务','Explore our services'),to:'/services'},
  {img:'hero-bg',tag:'03   /   FOR BUSINESS',heading:tr('贈る気持ちを、\n一箱のお茶に。','一盒好茶，\n一份心意。','Gifts for people\nyou work with.'),action:tr('法人ギフトのご相談','咨询企业茶礼','Discuss business gifts'),to:'/contact?type=business'}
]
const collections = [
  ['tea','chrysanthemum',tr('お茶','茶饮','Tea')],
  ['bath','aroma',tr('入浴・香り','沐浴与香氛','Bath & scent')],
  ['soup','soup',tr('スープ','汤品','Soup')],
  ['general','supplement',tr('その他','其他','Other')],
] as const

function Philosophy() {
  const t = useT()
  const heading = t(tr('科学・誠実・温かみ・品質','科学·严谨·温和·品质','Science · Integrity · Warmth · Quality'))
  let order = 0
  return <section className="ethos">
    <div className="wrap">
      <span className="ethos-label">PHILOSOPHY</span>
      <svg width="120" height="16" viewBox="0 0 120 16" fill="none" aria-hidden="true">
        <path stroke="currentColor" pathLength="1" d="M2 8C2 8 20 2 40 8C60 14 80 2 100 8C110 11 118 8 118 8"/>
      </svg>
      <h2 aria-label={heading}>{heading.split(/[・·]/).map(word=>
        <span key={word} aria-hidden="true">{Array.from(word.trim()).map((letter,i)=>
          <span key={i} style={{'--step':order++} as CSSProperties}>{letter}</span>)}</span>)}</h2>
      <p>{t(tr('一人ひとりのお話に耳を傾け、暮らしに合う一品を、丁寧にお選びします。',
        '我们愿意先听你说说日常，再一起选一份适合自己的茶与礼物。',
        'We listen first, then help you choose something that suits your daily life.'))}</p>
    </div>
  </section>
}

export default function Home(){
  const [pos,setPos]=useState(0)
  const t=useT()
  const slide=slides[pos]
  return <>
    <section className="hero" aria-label={t(tr('おすすめ','精选','Highlights'))} aria-roledescription={t(tr('スライド','轮播','Carousel'))}>
      <img key={pos} src={'/'+slide.img+'.jpg'} fetchPriority="high" alt="" className={'hero-picture photo-'+pos}/>
      <TeaFilm active={pos===0}/>
      <div className="wrap hero-body">
        <div key={pos} className="hero-copy" aria-live="polite">
          <span className="eyebrow">OSAKA, JAPAN</span>
          <h1>{t(slide.heading)}</h1>
          <Link className="btn ivory" to={slide.to}>{t(slide.action)}<ArrowRight size={18}/></Link>
        </div>
        <div className="hero-rail">
          <div className="slide-controls"><button aria-label={t(tr('前へ','上一张','Previous'))} onClick={()=>setPos((pos+2)%3)}><ChevronLeft size={18}/></button>
          <button aria-label={t(tr('次へ','下一张','Next'))} onClick={()=>setPos((pos+1)%3)}><ChevronRight size={18}/></button></div>
          <div className="slide-lines">{slides.map((s,i)=><button key={i} aria-label={t(s.heading)} aria-current={i===pos} onClick={()=>setPos(i)}/>)}</div>
          <span>{slide.tag}</span>
        </div>
        <span className="scroll-cue" aria-hidden="true" />
      </div>
    </section>
    <div className="wrap feature-line"><span className="eyebrow">TEA GIFT</span>
      <Link to="/shop">{t(tr('雲南・昔帰　プーアル生茶の贈りもの','云南昔归 · 普洱生茶礼盒','Yunnan Xigui · Raw Pu-erh tea gift'))}<ArrowUpRight size={20}/></Link>
    </div>
    <section className="wrap editorial">
      <div className="story">
        <span className="eyebrow">ABOUT HONGZHONG</span>
        <h2>{t(tr('大阪・本町から、\nお茶と暮らしのご提案。','立足大阪本町，\n让好茶融入生活。','From Honmachi, Osaka\nto your tea table.'))}</h2>
        <p>{t(tr('鴻衷株式会社は、日々の過ごし方に関するご相談をお受けし、中国・雲南のお茶をご紹介しています。ご自宅でゆっくり過ごす時間にも、大切な方への贈りものにも。','鸿衷株式会社位于大阪本町，提供生活方式咨询，并向日本的爱茶人介绍来自中国云南的茶。自饮或送礼，都可以从这里开始。','Based in Osaka, Hongzhong offers lifestyle consultations and introduces teas from Yunnan, China. Discover something to share with friends or enjoy at home.'))}</p>
        <Link className="textlink" to="/about">{t(tr('鴻衷について','关于鸿衷','About us'))}<ArrowRight size={18}/></Link>
      </div>
      <img loading="lazy" className="story-photo" src="/about-clinic.jpg" alt={t(tr('お茶を囲む和室のイメージ','日式茶室示意','A Japanese tea room'))}/>
    </section>
    <Philosophy/>
    <section className="green-section"><div className="wrap">
      <span className="eyebrow">OUR WORK</span>
      <h2>{t(tr('鴻衷の事業','我们的业务','What we do'))}</h2>
      <div className="paths">{[
        ['service-consulting','/services',tr('暮らしのご相談','生活方式咨询','Lifestyle consultations')],
        ['service-wellness','/products',tr('お茶と商品','茶与产品','Tea and products')],
        ['hero-bg','/contact?type=business',tr('法人ギフト・お取引','企业采购与合作','Business gifts & trade')]
      ].map(([img,url,title])=><Link key={String(url)} to={String(url)}><img loading="lazy" alt="" src={'/'+img+'.jpg'}/><span>{t(title)}<ArrowUpRight size={20}/></span></Link>)}</div>
    </div></section>
    <section className="wrap home-collection">
      <div className="selection-title">
        <span className="eyebrow">COLLECTION</span>
        <h2>{t(tr('お取り扱いのご相談','产品咨询','Product inquiries'))}</h2>
        <p>{t(tr('写真はイメージです。お取り扱いについてはお問い合わせください。','图片为示例，供货情况请联系我们确认。','Images are illustrative. Please ask about availability.'))}</p>
      </div>
      <div className="home-tiles">{collections.map(([category,img,title])=>
        <Link key={category} to={'/products?category='+category}>
          <img loading="lazy" src={'/product-'+img+'.jpg'} alt=""/>
          <span>{t(title)}<ArrowUpRight size={17}/></span>
        </Link>)}</div>
    </section>
    <section className="home-closing"><div className="wrap closing-inner">
      <div className="closing-leaf"><Leaf size={38} strokeWidth={1} aria-hidden="true"/></div>
      <h2>{t(tr('お気軽にご相談ください。','欢迎联系我们。','Get in touch.'))}</h2>
      <Link to="/contact" className="btn ivory">{t(tr('お問い合わせ','在线咨询','Contact us'))}<ArrowRight size={18}/></Link>
      <div className="closing-links">
        <a href={'mailto:'+mailbox}><Mail size={17}/>{mailbox}</a>
        <a href="tel:+819036598041"><Phone size={17}/>090-3659-8041</a>
      </div>
    </div></section>
  </>
}
