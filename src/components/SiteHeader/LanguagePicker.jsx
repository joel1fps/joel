import { useEffect, useRef } from 'react'
import { useLanguage } from '../../i18n/context.js'

export default function LanguagePicker({ onOpenChange }) {
  const { language, setLanguage, t } = useLanguage()
  const ref = useRef(null)
  useEffect(() => {
    const close = event => { if (!ref.current?.contains(event.target)) ref.current?.removeAttribute('open') }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [])
  return <details className="language-picker" ref={ref} onToggle={event => onOpenChange(event.currentTarget.open)} onKeyDown={event => {
    if (event.key === 'Escape') { ref.current.removeAttribute('open'); ref.current.querySelector('summary').focus(); event.stopPropagation() }
  }}>
    <summary aria-label={t('Selecionar idioma', 'Select language')}><span className="language-country">{language === 'pt-BR' ? 'BR' : 'US'}</span>{language.toUpperCase()}<span className="language-chevron" aria-hidden="true">⌄</span></summary>
    <div className="language-options" aria-label={t('Idioma', 'Language')}>
      {[['pt-BR', 'BR'], ['en-US', 'US']].map(([code, country]) => <button key={code} type="button" lang={code} aria-pressed={language === code} onClick={() => {
        setLanguage(code); ref.current.removeAttribute('open'); ref.current.querySelector('summary').focus()
      }}><span className="language-country">{country}</span>{code.toUpperCase()}<span aria-hidden="true">{language === code ? '✓' : ''}</span></button>)}
    </div>
  </details>
}
