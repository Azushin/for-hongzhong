import { useState, useEffect, useCallback } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X, Globe } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useLang } from '../hooks/useT'

const navLinksZh = [
  { path: '/', label: '首页' },
  { path: '/about', label: '关于我们' },
  { path: '/services', label: '服务内容' },
  { path: '/products', label: '商品展示' },
  { path: '/contact', label: '联系方式' },
]

const navLinksJa = [
  { path: '/', label: 'ホーム' },
  { path: '/about', label: '会社概要' },
  { path: '/services', label: 'サービス内容' },
  { path: '/products', label: '商品紹介' },
  { path: '/contact', label: 'お問い合わせ' },
]

const navLinksEn = [
  { path: '/', label: 'Home' },
  { path: '/about', label: 'About' },
  { path: '/services', label: 'Services' },
  { path: '/products', label: 'Products' },
  { path: '/contact', label: 'Contact' },
]

const langLabels: Record<string, string> = {
  ja: '日本語',
  zh: '中文',
  en: 'English',
}

const langFlags: Record<string, string> = {
  ja: 'JP',
  zh: 'CN',
  en: 'EN',
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [langMenuOpen, setLangMenuOpen] = useState(false)
  const { lang, setLang } = useLang()
  const location = useLocation()

  const navLinks = lang === 'ja' ? navLinksJa : lang === 'en' ? navLinksEn : navLinksZh

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 100)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  const isActive = useCallback(
    (path: string) => location.pathname === path,
    [location.pathname]
  )

  const handleLangChange = (newLang: 'ja' | 'zh' | 'en') => {
    setLang(newLang)
    setLangMenuOpen(false)
  }

  return (
    <>
      <nav
        className="fixed top-0 left-0 right-0 z-50 transition-all duration-500"
        style={{
          backgroundColor: scrolled ? 'rgba(247,243,237,0.92)' : 'transparent',
          backdropFilter: scrolled ? 'blur(12px)' : 'none',
          borderBottom: scrolled
            ? '1px solid rgba(212,207,198,0.5)'
            : '1px solid transparent',
        }}
      >
        <div className="section-container flex items-center justify-between h-[72px] md:h-[72px]">
          {/* Logo */}
          <Link to="/" className="flex flex-col items-start leading-none">
            <span
              className="font-serif text-2xl font-medium transition-colors duration-500"
              style={{ color: scrolled ? '#1A1814' : '#F7F3ED' }}
            >
              鸿衷
            </span>
            <span
              className="font-sans text-[9px] font-normal tracking-[0.2em] mt-0.5 transition-colors duration-500"
              style={{ color: scrolled ? '#1A1814' : '#F7F3ED' }}
            >
              HONGZHONG
            </span>
          </Link>

          {/* Desktop Nav Links + Language */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className="relative font-sans text-[13px] tracking-[0.1em] transition-all duration-300 py-1 group"
                style={{
                  color: isActive(link.path)
                    ? '#C4A35A'
                    : scrolled
                      ? '#1A1814'
                      : '#F7F3ED',
                }}
              >
                {link.label}
                <span
                  className="absolute bottom-0 left-0 h-[1px] bg-warm-gold transition-all duration-300"
                  style={{
                    width: isActive(link.path) ? '100%' : '0%',
                  }}
                />
                <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-warm-gold transition-all duration-300 group-hover:w-full" />
              </Link>
            ))}

            {/* Divider */}
            <div
              className="w-[1px] h-4 transition-colors duration-500"
              style={{ backgroundColor: scrolled ? 'rgba(26,24,20,0.15)' : 'rgba(247,243,237,0.3)' }}
            />

            {/* Language Switcher */}
            <div className="relative">
              <button
                onClick={() => setLangMenuOpen(!langMenuOpen)}
                className="flex items-center gap-1.5 font-sans text-[11px] tracking-wider transition-all duration-300 px-2 py-1 rounded"
                style={{
                  color: scrolled ? '#1A1814' : '#F7F3ED',
                  border: `1px solid ${scrolled ? 'rgba(26,24,20,0.15)' : 'rgba(247,243,237,0.3)'}`,
                }}
              >
                <Globe size={13} />
                <span className="font-medium">{langFlags[lang]}</span>
              </button>

              <AnimatePresence>
                {langMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -4, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="absolute right-0 top-full mt-2 bg-parchment rounded-soft shadow-elevated border border-stone-custom/30 py-1 min-w-[120px] z-50"
                  >
                    {(['ja', 'zh', 'en'] as const).map((code) => (
                      <button
                        key={code}
                        onClick={() => handleLangChange(code)}
                        className="w-full text-left px-3 py-2 font-sans text-[13px] transition-colors duration-200 hover:bg-warm-gold/10"
                        style={{
                          color: lang === code ? '#C4A35A' : '#1A1814',
                          fontWeight: lang === code ? 500 : 400,
                        }}
                      >
                        <span className="inline-block w-8 font-medium">{langFlags[code]}</span>
                        {langLabels[code]}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Mobile Right: Lang + Menu Toggle */}
          <div className="md:hidden flex items-center gap-2">
            <button
              onClick={() => setLangMenuOpen(!langMenuOpen)}
              className="flex items-center gap-1 font-sans text-[10px] tracking-wider px-2 py-1 rounded"
              style={{
                color: scrolled ? '#1A1814' : '#F7F3ED',
                border: `1px solid ${scrolled ? 'rgba(26,24,20,0.15)' : 'rgba(247,243,237,0.3)'}`,
              }}
            >
              <Globe size={12} />
              {langFlags[lang]}
            </button>
            <button
              className="flex items-center justify-center w-12 h-12 -mr-3"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            >
              {mobileOpen ? (
                <X size={24} style={{ color: '#1A1814' }} />
              ) : (
                <Menu
                  size={24}
                  style={{ color: scrolled ? '#1A1814' : '#F7F3ED' }}
                  className="transition-colors duration-500"
                />
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ duration: 0.4, ease: [0.87, 0, 0.13, 1] }}
            className="fixed inset-0 z-40 bg-parchment flex flex-col items-center justify-center"
          >
            <div className="flex flex-col items-center gap-8">
              {navLinks.map((link, i) => (
                <motion.div
                  key={link.path}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.1, duration: 0.4 }}
                >
                  <Link
                    to={link.path}
                    className="font-serif text-3xl tracking-wider transition-colors duration-300"
                    style={{
                      color: isActive(link.path) ? '#C4A35A' : '#1A1814',
                    }}
                    onClick={() => setMobileOpen(false)}
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
              {/* Mobile Lang Switch */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.4 }}
                className="flex items-center gap-3 mt-4 pt-6"
                style={{ borderTop: '1px solid rgba(212,207,198,0.5)' }}
              >
                {(['ja', 'zh', 'en'] as const).map((code) => (
                  <button
                    key={code}
                    onClick={() => {
                      setLang(code)
                      setLangMenuOpen(false)
                    }}
                    className="font-sans text-sm px-4 py-2 rounded-full transition-all duration-200"
                    style={{
                      color: lang === code ? '#F7F3ED' : '#1A1814',
                      backgroundColor: lang === code ? '#1A1814' : 'transparent',
                      border: `1px solid ${lang === code ? '#1A1814' : 'rgba(26,24,20,0.2)'}`,
                    }}
                  >
                    {langLabels[code]}
                  </button>
                ))}
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
