import { createContext, useContext } from 'react'

export type Language = 'ja' | 'zh' | 'en'

interface LanguageContextType {
  lang: Language
  setLang: (lang: Language) => void
  t: (obj: TranslationValue) => string
}

export type TranslationValue =
  | { ja: string; zh: string; en: string }
  | string

export const LanguageContext = createContext<LanguageContextType>({
  lang: 'ja',
  setLang: () => {},
  t: (obj) => (typeof obj === 'string' ? obj : obj.ja),
})

export function useLanguage() {
  return useContext(LanguageContext)
}
