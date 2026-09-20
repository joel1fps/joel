import { useRef } from 'react'
import { motion as Motion, useMotionValueEvent } from 'motion/react'
import { socials } from '../../data/socials.js'
import { useLanguage } from '../../i18n/context.js'

export default function HeroContent({ progress, reduced }) {
  const { t } = useLanguage()
  const hintRef = useRef(null)
  useMotionValueEvent(progress, 'change', value => {
    if (hintRef.current) hintRef.current.style.opacity = String(Math.max(0, 1 - value / 0.08))
  })
  return <>
    <div className="hero-copy">
      <p className="eyebrow"><span /> {t('DESENVOLVEDOR', 'DEVELOPER')}</p>
      <h1 aria-label="Joel Filho">Joel<span>Filho<span className="name-dot">.</span></span></h1>
      <p className="hero-description">Developer <span className="description-divider">|</span><br /> Python, C <span>|</span> React <span>|</span><br className="desktop-break" /> SQL Server <span>|</span> Git <span>|</span> Vercel</p>
      <nav className="socials" aria-label={t('Redes sociais', 'Social links')}>
        {socials.map(social => <Motion.a key={social.name} href={social.href} target="_blank" rel="noopener noreferrer" aria-label={`${social.name} (${t('abre em nova aba', 'opens in a new tab')})`} whileHover={reduced ? {} : { y: -3 }} whileTap={{ scale: 0.96 }}>
          <svg viewBox="0 0 24 24" aria-hidden="true">{social.instagram ? <g fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none" /></g> : <path d={social.path} />}</svg>
        </Motion.a>)}
      </nav>
    </div>
    <div className="hero-bottom">
      <span className="portfolio-label">{t('PORTFÓLIO PESSOAL', 'PERSONAL PORTFOLIO')} <span> / </span> JOEL FILHO</span>
      {!reduced && <div ref={hintRef} className="scroll-hint"><span>{t('Scroll para explorar', 'Scroll to explore')}</span><span className="scroll-arrow" aria-hidden="true">↓</span></div>}
      <span className="bottom-note">{t('CÓDIGO. FORMA. MOVIMENTO.', 'CODE. FORM. MOTION.')}</span>
    </div>
  </>
}
