import { useEffect, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import { useLanguage } from '../../i18n/context.js'

export default function TypewriterText({ text, active = true }) {
  const { t } = useLanguage()
  const reduced = useReducedMotion()
  const [length, setLength] = useState(0)
  const [skip, setSkip] = useState(false)
  useEffect(() => {
    if (!active || reduced || skip) return
    let current = 0
    let timer
    let cancelled = false
    function type() {
      if (cancelled) return
      current = Math.min(text.length, current + 2)
      setLength(current)
      if (current < text.length) {
        const last = text[current - 1]
        const delay = /[.!?\n]/.test(last) ? 95 : /[,;:]/.test(last) ? 45 : 9 + Math.random() * 13
        timer = setTimeout(type, delay)
      }
    }
    timer = setTimeout(type, 80)
    return () => { cancelled = true; clearTimeout(timer) }
  }, [text, reduced, skip, active])
  const complete = reduced || skip || length >= text.length
  return <div className="typewriter">
    <div className="typewriter-actions"><span>{t('Um pouco da minha trajetória', 'A little about my journey')}</span>{!complete && <button type="button" onClick={() => setSkip(true)}>{t('Mostrar texto completo', 'Show full text')} ↗</button>}</div>
    <div className="typewriter-stage">
      <p className="typewriter-reserve" aria-hidden="true">{text}</p>
      <p className="typewriter-visible" aria-hidden="true">{complete ? text : text.slice(0, length)}{!complete && <span className="typing-cursor">▎</span>}</p>
      <p className="profile-sr-only">{text}</p>
    </div>
  </div>
}
