import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight,ArrowUpRight } from 'lucide-react'
import { Intro } from '../components/Layout'
import { products } from '../catalog'
import { tr,useT } from '../hooks/useT'

const categories = {
  all:tr('すべて','全部','All'),
  tea:tr('お茶','茶饮','Tea'),
  bath:tr('入浴・香り','沐浴与香氛','Bath & scent'),
  soup:tr('スープ','汤品','Soup'),
  general:tr('その他','其他','Other')
}
export default function Products(){
  const [params,setParams]=useSearchParams()
  const requested=params.get('category')
  const filter=requested && Object.prototype.hasOwnProperty.call(categories,requested) ? requested : 'all'
  const t=useT()
  return <>
    <Intro tag="COLLECTION" title={t(tr('商品紹介','产品目录','Products'))}/>
    <div className="wrap">
      <Link className="featured" to="/shop">
        <img src="/service-wellness.jpg" alt=""/>
        <div><span className="eyebrow">YUNNAN / XIGUI</span><h2>{t(tr('昔帰 プーアル生茶','昔归普洱生茶','Xigui raw Pu-erh'))}</h2>
          <p>{t(tr('茶葉のギフトセット','散茶礼盒','Loose-leaf gift set'))} 6 g × 5</p>
          <span className="textlink">{t(tr('詳しく見る','查看详情','View details'))}<ArrowRight size={17}/></span></div>
      </Link>
      <section className="collection">
        <h2>{t(tr('お取り扱いのご相談','其他产品咨询','Product inquiries'))}</h2>
        <p>{t(tr('以下は企画・取り扱い例です。画像はイメージです。お取り扱いの可否は個別にご確認ください。','以下为企划与选品示例，图片仅供参考。是否可供货请另行咨询。','These are illustrative examples only. Please ask about availability.'))}</p>
        <div className="filters">{Object.entries(categories).map(([key,value])=><button key={key} type="button" aria-pressed={filter===key} onClick={()=>setParams(key==='all'?{}:{category:key},{replace:true,state:{productFilter:true}})}>{t(value)}</button>)}</div>
        <div className="catalog">{products.map(({image,name,category},i)=>filter==='all'||category===filter?
          <Link key={name.ja} to={'/contact?type=product&item='+(i+1)}>
            <img loading="lazy" src={image} alt=""/>
            <h3>{t(name)}</h3>
            <span>{t(tr('問い合わせる','咨询商品','Inquire'))}<ArrowUpRight size={16}/></span>
          </Link>:null)}</div>
      </section>
    </div>
  </>
}
