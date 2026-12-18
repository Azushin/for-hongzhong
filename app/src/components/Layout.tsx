import { useEffect, useLayoutEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import { tr, useT } from '../hooks/useT'

import { navItems } from './nav'
import { usePageReveals } from '../hooks/usePageReveals'

export function Intro({tag,title,desc}:{tag:string,title:string,desc?:string}){
  return <header className="intro wrap"><span className="eyebrow">{tag}</span><h1>{title}</h1>{desc && <p>{desc}</p>}</header>
}

export default function Layout() {
  const {pathname, search, state} = useLocation()
  const t = useT()
  const body = useRef<HTMLElement>(null)
  usePageReveals(body, pathname, search)
  useLayoutEffect(() => {
    if (pathname === '/contact' && state?.contactFilter) return
    if (pathname === '/products' && state?.productFilter) return
    window.scrollTo(0, 0)
    body.current?.focus({preventScroll:true})
    if (pathname === '/products' && new URLSearchParams(search).has('category')) {
      body.current?.querySelector('.collection')?.scrollIntoView({block:'start'})
    }
  }, [pathname, search, state])
  useEffect(() => {
    const label = navItems.find(([url])=>url===pathname)?.[1] ?? ({
      '/shop':tr('昔帰 プーアル生茶','昔归普洱生茶','Xigui raw Pu-erh'),
      '/order':tr('ご注文の確認','订单查询','Your order'),
      '/inquiry':tr('お問い合わせの対応状況','咨询进度','Inquiry status'),
      '/privacy':tr('プライバシーポリシー','隐私政策','Privacy'),
      '/disclaimer':tr('ご利用にあたって','使用须知','Site notice'),
      '/commerce':tr('特定商取引法に基づく表記','交易条款','Commercial terms'),
    }[pathname])
    document.title= (label && pathname!=='/' ? t(label)+'｜' : '') + t(tr('鴻衷株式会社｜大阪・本町','鸿衷株式会社｜大阪·本町','Hongzhong · Osaka, Japan'))
  },[pathname,t])
  return <div className="site">
    <Navbar />
    <main tabIndex={-1} ref={body}><Outlet /></main>
    <Footer />
  </div>
}
