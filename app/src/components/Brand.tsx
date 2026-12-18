import { Link } from 'react-router-dom'
import { tr,useT } from '../hooks/useT'

export function Brand() {
  const t = useT()
  return <Link className="brand" to="/" aria-label={t(tr('鴻衷株式会社 ホーム','鸿衷株式会社 首页','Hongzhong home'))}>
    <span className="seal" aria-hidden="true">鴻<br/>衷</span>
    <span><b>鴻衷株式会社</b><small>HONGZHONG</small></span>
  </Link>
}
