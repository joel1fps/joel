import { useEffect, useState } from 'react'
import { LanguageContext } from './context.js'

export default function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    try { return localStorage.getItem('portfolio-language') === 'en-US' ? 'en-US' : 'pt-BR' } catch { return 'pt-BR' }
  })
  useEffect(() => {
    document.documentElement.lang = language
    try { localStorage.setItem('portfolio-language', language) } catch { /* Storage is optional. */ }
  }, [language])
  return <LanguageContext.Provider value={{ language, setLanguage, t: (pt, en) => language === 'en-US' ? en : pt }}>{children}</LanguageContext.Provider>
}
