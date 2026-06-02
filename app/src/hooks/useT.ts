import { useLanguage } from '../contexts/LanguageContext'
import type { TranslationValue } from '../contexts/LanguageContext'

export function useT() {
  const { t } = useLanguage()
  return t
}

export function useLang() {
  const { lang, setLang } = useLanguage()
  return { lang, setLang }
}

export type { TranslationValue }

export function tr(ja: string, zh: string, en: string): { ja: string; zh: string; en: string } {
  return { ja, zh, en }
}
