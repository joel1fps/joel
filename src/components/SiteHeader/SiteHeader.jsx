import { useEffect, useRef, useState } from 'react'
import { motion as Motion, useMotionValueEvent, useScroll } from 'motion/react'
import { contacts } from '../../data/profile.js'
import { useLanguage } from '../../i18n/context.js'
import { smoothScrollTo } from '../../scroll/smoothScroll.js'
import LanguagePicker from './LanguagePicker.jsx'
import ThemeToggle from './ThemeToggle.jsx'
import './SiteHeader.css'

const SECTION_IDS = ['sobre', 'projetos', 'contato']

export default function SiteHeader() {
  const { t } = useLanguage()
  const { scrollY } = useScroll()
  const boundary = useRef(Infinity)
  const anchor = useRef(0)
  const [sections, setSections] = useState(false)
  const [activeSection, setActiveSection] = useState('sobre')
  const [hidden, setHidden] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [navigationOpen, setNavigationOpen] = useState(false)
  const navigation = useRef(null)
  const [focused, setFocused] = useState(false)

  useEffect(() => {
    const hero = document.querySelector('.hero')
    if (!hero) return
    const measure = () => {
      boundary.current = Math.max(0, hero.offsetTop + hero.offsetHeight - 110)
      setSections(window.scrollY > boundary.current)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(hero)
    window.addEventListener('resize', measure, { passive: true })
    return () => { observer.disconnect(); window.removeEventListener('resize', measure) }
  }, [])

  useMotionValueEvent(scrollY, 'change', current => {
    const beyond = current > boundary.current
    setSections(beyond)

    if (beyond) {
      const marker = current + window.innerHeight * 0.35
      const candidates = (window.innerWidth <= 700 ? SECTION_IDS : ['sobre', 'projetos'])
        .map(id => {
          const el = document.getElementById(id)
          return el ? { id, top: el.getBoundingClientRect().top + current } : null
        })
        .filter(Boolean)
        .sort((a, b) => a.top - b.top)
      let currentActive = candidates[0]?.id || 'sobre'
      for (const item of candidates) {
        if (marker >= item.top) currentActive = item.id
      }
      setActiveSection(currentActive)
    }

    if (!beyond || current < boundary.current + 180) { setHidden(false); anchor.current = current; return }
    const delta = current - anchor.current
    if (Math.abs(delta) > 12) { setHidden(delta > 0); anchor.current = current }
  })

  useEffect(() => {
    const close = event => {
      const menu = navigation.current
      if (!menu?.open) return
      if (event.type === 'keydown' && event.key !== 'Escape') return
      if (event.type === 'pointerdown' && menu.contains(event.target)) return
      menu.open = false
      if (event.type === 'keydown') menu.querySelector('summary').focus()
    }
    const resize = () => { if (window.innerWidth > 700 && navigation.current) navigation.current.open = false }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)
    window.addEventListener('resize', resize)
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', close); window.removeEventListener('resize', resize) }
  }, [])

  const concealed = hidden && !menuOpen && !(sections && navigationOpen) && !focused
  const whatsappHref = contacts.find(contact => contact.name === 'WhatsApp')?.href || '#contato'

  return (
    <Motion.header
      className={`site-header ${sections ? 'in-sections' : ''}`}
      animate={{ y: concealed ? '-110%' : '0%' }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false) }}
    >
      <div className="header-brand">
        <a
          className="wordmark"
          href="#inicio"
          aria-label={t('Joel Filho — início', 'Joel Filho — home')}
          onClick={event => { event.preventDefault(); smoothScrollTo(0, { duration: 1.45 }) }}
        >
          jf<span>.</span>
        </a>
        <span className="header-caption">{t('DESENVOLVIMENTO & CRIATIVIDADE', 'DEVELOPMENT & CREATIVITY')}</span>
      </div>
      {sections && (
        <nav className="section-navigation" aria-label={t('Seções', 'Sections')}>
          <a href="#sobre" aria-current={activeSection === 'sobre' ? 'location' : undefined}>{t('Sobre', 'About')}</a>
          <a href="#projetos" aria-current={activeSection === 'projetos' ? 'location' : undefined}>{t('Projetos', 'Projects')}</a>
          <a href="#contato" aria-current={activeSection === 'contato' ? 'location' : undefined}>{t('Contato', 'Contact')}</a>
        </nav>
      )}
      {sections && (
        <details ref={navigation} className="mobile-navigation" onToggle={event => setNavigationOpen(event.currentTarget.open)}>
          <summary aria-label={t('Menu de navegação', 'Navigation menu')}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </summary>
          <nav
            aria-label={t('Seções no celular', 'Mobile sections')}
            onClick={event => {
              if (event.target.closest('a')) {
                navigation.current.open = false
                navigation.current.querySelector('summary').focus()
              }
            }}
          >
            <a href="#sobre" aria-current={activeSection === 'sobre' ? 'location' : undefined}>{t('Sobre', 'About')}<span aria-hidden="true">↗</span></a>
            <a href="#projetos" aria-current={activeSection === 'projetos' ? 'location' : undefined}>{t('Projetos', 'Projects')}<span aria-hidden="true">↗</span></a>
            <a href="#contato" aria-current={activeSection === 'contato' ? 'location' : undefined}>{t('Contato', 'Contact')}<span aria-hidden="true">↗</span></a>
          </nav>
        </details>
      )}
      <div className="header-actions">
        <ThemeToggle />
        <LanguagePicker onOpenChange={setMenuOpen} />
        <a className="contact-link" aria-label={t('Vamos conversar', 'Let’s talk')} href={whatsappHref} target="_blank" rel="noopener noreferrer">
          {t('Vamos conversar', 'Let’s talk')} <span aria-hidden="true">↗</span>
        </a>
      </div>
    </Motion.header>
  )
}
