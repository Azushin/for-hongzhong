import { Link } from 'react-router-dom'
import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useT, tr } from '../hooks/useT'

gsap.registerPlugin(ScrollTrigger)

function FooterContent() {
  const t = useT()
  const footerRef = useRef<HTMLElement>(null)

  const navLinks = [
    { path: '/', label: t(tr('ホーム', '首页', 'Home')) },
    { path: '/about', label: t(tr('会社概要', '关于我们', 'About')) },
    { path: '/services', label: t(tr('サービス内容', '服务内容', 'Services')) },
    { path: '/products', label: t(tr('商品紹介', '商品展示', 'Products')) },
    { path: '/contact', label: t(tr('お問い合わせ', '联系方式', 'Contact')) },
  ]

  const serviceLinks = [
    t(tr('健康相談', '健康咨询', 'Health Consulting')),
    t(tr('ボディケア', '身体调理', 'Body Care')),
    t(tr('養生指導', '养生指导', 'Wellness Guidance')),
    t(tr('ウェルネストラベル', '康养旅行', 'Wellness Travel')),
    t(tr('経営コンサル', '经营管理', 'Business Consulting')),
  ]

  const legalLinks = [
    { path: '/privacy', label: t(tr('プライバシーポリシー', '隐私政策', 'Privacy Policy')) },
    { path: '/disclaimer', label: t(tr('免責事項', '免责声明', 'Disclaimer')) },
  ]

  const footerTagline = t(tr(
    '科学・誠実・温かみ・品質',
    '科学·严谨·温和·品质',
    'Science · Integrity · Warmth · Quality'
  ))

  const footerNav = t(tr('ナビゲーション', '导航', 'Navigation'))
  const footerServices = t(tr('サービス', '服务', 'Services'))
  const footerLegal = t(tr('法律情報', '法律信息', 'Legal'))
  const footerContact = t(tr('お問い合わせ', '咨询', 'Contact'))
  const footerCopyright = t(tr(
    '© 2025 鴻衷 HONGZHONG. All rights reserved.',
    '© 2025 鸿衷 HONGZHONG. All rights reserved.',
    '© 2025 HONGZHONG. All rights reserved.'
  ))

  useEffect(() => {
    if (!footerRef.current) return
    const cols = footerRef.current.querySelectorAll('.footer-col')
    const ctx = gsap.context(() => {
      gsap.from(cols, {
        scrollTrigger: {
          trigger: footerRef.current,
          start: 'top 90%',
        },
        y: 40,
        opacity: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: 'power2.out',
      })
    }, footerRef)
    return () => ctx.revert()
  }, [])

  return (
    <footer ref={footerRef} className="bg-deep-ink w-full">
      <div className="section-container pt-20 pb-10">
        {/* 4-column grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8">
          {/* Column 1 — Brand */}
          <div className="footer-col">
            <div className="font-serif text-[28px] text-parchment">鸿衷</div>
            <div className="font-sans text-[10px] text-warm-gold tracking-[0.2em] mt-1">
              HONGZHONG
            </div>
            <p className="font-sans text-xs text-warm-gray mt-6 leading-relaxed">
              {footerTagline}
            </p>
          </div>

          {/* Column 2 — Navigation */}
          <div className="footer-col">
            <h4 className="text-label text-warm-gold mb-6">{footerNav}</h4>
            <ul className="space-y-3">
              {navLinks.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="font-sans text-sm text-warm-gray hover:text-parchment transition-colors duration-300"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3 — Services */}
          <div className="footer-col">
            <h4 className="text-label text-warm-gold mb-6">{footerServices}</h4>
            <ul className="space-y-3">
              {serviceLinks.map((label) => (
                <li key={label}>
                  <span className="font-sans text-sm text-warm-gray">
                    {label}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4 — Legal & Contact */}
          <div className="footer-col">
            <h4 className="text-label text-warm-gold mb-6">{footerLegal}</h4>
            <ul className="space-y-3">
              {legalLinks.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="font-sans text-sm text-warm-gray hover:text-parchment transition-colors duration-300"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-6 pt-6" style={{ borderTop: '1px solid rgba(212,207,198,0.3)' }}>
              <Link
                to="/contact"
                className="font-sans text-sm text-warm-gray hover:text-parchment transition-colors duration-300"
              >
                {footerContact}
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div
          className="mt-16 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4"
          style={{ borderTop: '1px solid rgba(212,207,198,0.2)' }}
        >
          <p className="font-sans text-xs text-warm-gray/60">
            {footerCopyright}
          </p>
          <p className="font-sans text-xs text-warm-gray/40">
            {footerTagline}
          </p>
        </div>
      </div>
    </footer>
  )
}

export default function Footer() {
  return <FooterContent />
}
