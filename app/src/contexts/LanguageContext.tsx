import { createContext, useContext, useState, useCallback, useEffect } from 'react'

type Language = 'ja' | 'zh' | 'en'

interface LanguageContextType {
  lang: Language
  setLang: (lang: Language) => void
  t: (obj: TranslationValue) => string
}

export type TranslationValue =
  | { ja: string; zh: string; en: string }
  | string

const LanguageContext = createContext<LanguageContextType>({
  lang: 'ja',
  setLang: () => {},
  t: (obj) => (typeof obj === 'string' ? obj : obj.ja),
})

const STORAGE_KEY = 'hongzhong-language'

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'ja' || stored === 'zh' || stored === 'en') return stored
    return 'ja'
  })

  const setLang = useCallback((newLang: Language) => {
    setLangState(newLang)
    localStorage.setItem(STORAGE_KEY, newLang)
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

export function useLanguage() {
  return useContext(LanguageContext)
}
