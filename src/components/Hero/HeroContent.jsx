import { useRef } from 'react'
import { motion as Motion, useMotionValueEvent, useScroll } from 'motion/react'
import { socials } from '../../data/socials.js'
import { useLanguage } from '../../i18n/context.js'
import { smoothScrollTo } from '../../scroll/smoothScroll.js'

export default function HeroContent() {
  const { t } = useLanguage()
  const { scrollY } = useScroll()
  const hintRef = useRef(null)

  useMotionValueEvent(scrollY, 'change', current => {
    if (!hintRef.current) return
    const opacity = Math.max(0, 1 - current / 140)
    hintRef.current.style.opacity = String(opacity)
    hintRef.current.style.pointerEvents = opacity > 0.05 ? 'auto' : 'none'
  })

  const handleExploreScroll = () => {
    smoothScrollTo('#sobre', { duration: 1.05 })
  }

  return <>
    <div className="hero-copy">
      <p className="eyebrow"><span /> {t('DESENVOLVEDOR', 'DEVELOPER')}</p>
      <h1 aria-label="Joel Filho">Joel<span>Filho<span className="name-dot">.</span></span></h1>
      <p className="hero-description">Developer <span className="description-divider">|</span><br /> Python, C <span>|</span> React <span>|</span><br className="desktop-break" /> SQL Server <span>|</span> Git <span>|</span> Vercel</p>
      <nav className="socials" aria-label={t('Redes sociais', 'Social links')}>
        {socials.map(social => (
          <Motion.a
            key={social.name}
            href={social.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${social.name} (${t('abre em nova aba', 'opens in a new tab')})`}
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.95 }}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {social.instagram
                ? <g fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none" /></g>
                : <path d={social.path} />}
            </svg>
          </Motion.a>
        ))}
      </nav>
    </div>
    <div className="hero-bottom">
      <span className="portfolio-label">{t('PORTFÓLIO PESSOAL', 'PERSONAL PORTFOLIO')} <span> / </span> JOEL FILHO</span>
      <button
        ref={hintRef}
        type="button"
        className="scroll-hint"
        onClick={handleExploreScroll}
        aria-label={t('Rolar para explorar a apresentação', 'Scroll to explore the presentation')}
      >
        <span>{t('Scroll para explorar', 'Scroll to explore')}</span>
        <span className="scroll-arrow" aria-hidden="true">↓</span>
      </button>
      <span className="bottom-note">{t('CÓDIGO. FORMA. MOVIMENTO.', 'CODE. FORM. MOTION.')}</span>
    </div>
  </>
}
