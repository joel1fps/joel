import { useEffect, useState } from 'react'
import { useLanguage } from '../../i18n/context.js'

export default function ThemeToggle() {
  const { t } = useLanguage()
  const [dark, setDark] = useState(() => {
    try { return localStorage.getItem('portfolio-theme') === 'dark' } catch { return false }
  })
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', dark ? '#181d21' : '#e6e8e9')
    try { localStorage.setItem('portfolio-theme', dark ? 'dark' : 'light') } catch { /* Optional preference storage. */ }
  }, [dark])
  return (
    <button
      className="theme-toggle"
      type="button"
      aria-pressed={dark}
      aria-label={t('Modo escuro', 'Dark mode')}
      title={dark ? t('Mudar para tema claro', 'Switch to light theme') : t('Mudar para tema escuro', 'Switch to dark theme')}
      onClick={() => setDark(value => !value)}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {dark
          ? <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></>
          : <path d="M20.8 13A9 9 0 0 1 11 3.2 9 9 0 1 0 20.8 13Z" />}
      </svg>
    </button>
  )
}
