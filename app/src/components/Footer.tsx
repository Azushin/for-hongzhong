import { mailbox } from '../../public-contact.json'
import { Link } from 'react-router-dom'
import { ArrowUp } from 'lucide-react'
import { Brand } from './Brand'
import { navItems } from './nav'
import { useT,tr } from '../hooks/useT'
export default function Footer(){
  const t=useT()
  return <footer className="foot"><div className="wrap">
    <div className="foot-main">
      <div><Brand/><p>{t(tr('大阪市中央区北久宝寺町4丁目3-8-901','大阪市中央区北久宝寺町4丁目3-8-901','4-3-8-901 Kitakyuhojimachi, Chuo-ku, Osaka'))}</p>
      <a href={'mailto:' + mailbox}>{mailbox}</a></div>
      <nav>{navItems.map(([path,label])=><Link key={path} to={path}>{t(label)}</Link>)}
      <Link to="/shop">{t(tr('茶の贈りもの','茶礼商城','Tea shop'))}</Link>
      <Link to="/order">{t(tr('ご注文の確認','查询订单','Track order'))}</Link></nav>
      <button className="top-button" aria-label={t(tr('ページ上部へ','回到顶部','Back to top'))} onClick={()=>window.scrollTo(0,0)}><ArrowUp size={19}/></button>
    </div>
    <div className="fineprint">
      <Link to="/privacy">{t(tr('プライバシーポリシー','隐私政策','Privacy'))}</Link>
      <Link to="/disclaimer">{t(tr('ご利用にあたって','使用须知','Site notice'))}</Link>
      <Link to="/commerce">{t(tr('特定商取引法に基づく表記','交易条款','Commercial terms'))}</Link>
      <small>© {new Date().getFullYear()} HONGZHONG</small>
    </div>
  </div></footer>
}
