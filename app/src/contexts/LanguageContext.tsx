import { useState, useCallback, useEffect } from 'react'
import { LanguageContext, type Language, type TranslationValue } from './language'

const STORAGE_KEY = 'hongzhong-language'

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    if (location.hash.startsWith('#/shop?')) {
      const lang = new URLSearchParams(location.hash.slice(7)).get('lang')
      if (lang === 'ja' || lang === 'zh' || lang === 'en') return lang
    }
    let stored
    try { stored = localStorage.getItem(STORAGE_KEY) } catch { return 'ja' }
    if (stored === 'ja' || stored === 'zh' || stored === 'en') return stored
    return 'ja'
  })

  const setLang = useCallback((newLang: Language) => {
    setLangState(newLang)
    try { localStorage.setItem(STORAGE_KEY, newLang) } catch { /* 隐私模式下仍可切换本次页面语言 */ }
  }, [])

  const t = useCallback(
    (obj: TranslationValue): string => {
      if (typeof obj === 'string') return obj
      return obj[lang] ?? obj.ja ?? ''
    },
    [lang]
  )

  useEffect(() => {
    document.documentElement.lang = lang === 'ja' ? 'ja' : lang === 'zh' ? 'zh-CN' : 'en'
  }, [lang])

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  )
}
