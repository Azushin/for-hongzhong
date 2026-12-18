import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ChevronDown, Globe2, Menu, ShoppingBag, X } from 'lucide-react'
import { tr, useLang, useT } from '../hooks/useT'
import { Brand } from './Brand'
import { navItems } from './nav'

export default function Navbar() {
  const {lang,setLang}=useLang()
  const t=useT()
  const {pathname,search}=useLocation()
  const [open,setOpen]=useState(false)
  const toggle=useRef<HTMLButtonElement>(null)
  useEffect(()=>{
    if (!open) return
    const close=(e:KeyboardEvent)=>{ if(e.key==='Escape'){setOpen(false);toggle.current?.focus()} }
    document.addEventListener('keydown',close)
    return ()=>document.removeEventListener('keydown',close)
  },[open])
  return <header className="mast" onBlur={e=>{if(e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))setOpen(false)}}>
    <div className="wrap mast-inner" onClick={e=>{if((e.target as Element).closest('a')) setOpen(false)}}>
      <Brand/>
      <nav id="navigation" className={open?'mast-nav visible':'mast-nav'} aria-label={t(tr('メインメニュー','主导航','Navigation'))}>
        {navItems.map(([path,l])=>{
          const here=pathname==='/contact' && !search.includes('type=business') ? pathname : pathname+search
          return <Link key={path} aria-current={here===path?'page':undefined} to={path}>{t(l)}</Link>
        })}
      </nav>
      <div className="utilities">
        <label className="language">
          <Globe2 size={17}/><span>{lang==='zh'?'中文':lang.toUpperCase()}</span><ChevronDown size={13}/>
          <select aria-label="言語 / 语言 / Language" value={lang} onChange={e=>{setLang(e.target.value as typeof lang);setOpen(false)}}>
            <option value="ja">日本語</option><option value="zh">中文</option><option value="en">English</option>
          </select>
        </label>
        <Link className="shop-link" to="/shop" aria-label={t(tr('茶のオンラインショップ','茶礼商城','Tea shop'))}><ShoppingBag size={17}/><span>{t(tr('茶の贈りもの','茶礼商城','Tea shop'))}</span></Link>
        <button className="menu-toggle" ref={toggle} aria-expanded={open} aria-controls="navigation" onClick={()=>setOpen(!open)} aria-label={t(tr('メニュー','菜单','Menu'))}>{open?<X/>:<Menu/>}</button>
      </div>
    </div>
    {open&&<div aria-hidden="true" className="backdrop" onClick={()=>setOpen(false)}/>}
  </header>
}
