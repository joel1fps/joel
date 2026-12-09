import { cloneElement, useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion as Motion } from 'motion/react'
import MacWindowControls from './MacWindowControls.jsx'
import { useLanguage } from '../../i18n/context.js'
import './MacWindow.css'

export default function MacWindow({ title, subtitle, number, cover, revealDelay = 0, children }) {
  const { t } = useLanguage()
  const [state, setState] = useState('compact')
  const [ready, setReady] = useState(false)
  const [generation, setGeneration] = useState(0)
  const windowRef = useRef(null)
  const openerRef = useRef(null)
  const id = useId()
  const open = state !== 'compact'
  const duration = 0.42
  const close = () => { setReady(false); setState('compact') }
  const expand = () => { if (!open) { setReady(false); setState('expanded') } }
  const restart = () => { setGeneration(value => value + 1); expand() }
  const maximize = () => {
    if (!open) setReady(false)
    setState(value => value === 'maximized' ? 'expanded' : 'maximized')
  }

  useEffect(() => {
    if (!open) return
    // A viewport resize can cancel Motion's completion event mid-expansion.
    let timer
    const schedule = () => { clearTimeout(timer); timer = setTimeout(() => setReady(true), duration * 1000 + 80) }
    schedule()
    window.addEventListener('resize', schedule)
    return () => { clearTimeout(timer); window.removeEventListener('resize', schedule) }
  }, [open, duration])

  useEffect(() => {
    if (!open) return
    const element = windowRef.current
    const slot = element.parentElement
    const previousOverflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    const isolated = []
    let branch = element
    while (branch.parentElement && branch !== document.body) {
      for (const sibling of branch.parentElement.children) {
        if (sibling !== branch && sibling instanceof HTMLElement && !sibling.classList.contains('mac-backdrop')) {
          isolated.push([sibling, sibling.inert]); sibling.inert = true
        }
      }
      branch = branch.parentElement
    }
    element.querySelector('.red')?.focus({ preventScroll: true })
    function keydown(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        setReady(false)
        setState('compact')
      }
      if (event.key !== 'Tab') return
      const focusable = [...element.querySelectorAll('button:not(:disabled),a[href],[tabindex="0"]')].filter(node => node.getClientRects().length)
      const first = focusable[0], last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
    }
    element.addEventListener('keydown', keydown)
    return () => {
      element.removeEventListener('keydown', keydown)
      document.documentElement.style.overflow = previousOverflow
      isolated.forEach(([node, inert]) => { node.inert = inert })
      slot.querySelector('.mac-opener')?.focus({ preventScroll: true })
    }
  }, [open])

  return (
    <div className={`mac-window-slot ${cover ? 'has-cover' : ''}`}>
      <AnimatePresence>
        {open && (
          <Motion.div
            className="mac-backdrop"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={close}
          />
        )}
      </AnimatePresence>
      <Motion.article
        ref={windowRef}
        layout
        className={`mac-window ${state}`}
        data-state={state}
        role={open ? 'dialog' : undefined}
        aria-modal={open ? true : undefined}
        aria-labelledby={`${id}-title`}
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0, transition: { duration: 0.55, delay: revealDelay, ease: [0.22, 1, 0.36, 1] } }}
        viewport={{ once: true, amount: 0.16 }}
        whileHover={!open ? { scale: 1.02, y: -4, transition: { duration: 0.2, delay: 0 } } : { scale: 1, y: 0, transition: { duration: 0.2, delay: 0 } }}
        onLayoutAnimationComplete={() => { if (open) setReady(true) }}
        transition={{ scale: { duration: 0.2 }, y: { duration: 0.2 }, layout: { duration, ease: [0.22, 1, 0.36, 1] } }}
      >
        <div className="mac-toolbar">
          <MacWindowControls title={title} state={state} onClose={close} onRestart={restart} onMaximize={maximize} />
          <span className="mac-file-label">joel / {number}</span>
        </div>
        <h3 className="mac-window-heading" id={`${id}-title`}>
          {open ? (
            <div className="mac-title-block">
              <span className="mac-window-title">{title}</span>
              <span className="mac-window-subtitle">{subtitle}</span>
            </div>
          ) : (
            <button ref={openerRef} type="button" className="mac-opener" aria-expanded={false} aria-controls={`${id}-body`} onClick={expand}>
              {cover && (
                <span className="mac-cover-frame">
                  <img
                    className="mac-cover"
                    src={`${cover}-960.webp`}
                    srcSet={`${cover}-480.webp 480w, ${cover}-960.webp 960w`}
                    sizes="(max-width: 700px) min(460px, calc(100vw - 32px)), (max-width: 1108px) calc((100vw - 92px) / 3), 339px"
                    width="960"
                    height="640"
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                </span>
              )}
              <span className="mac-cover-caption">
                <span className="mac-window-title-row">
                  <span className="mac-window-title">{title}</span>
                  <span className="mac-open-cue" aria-hidden="true">{t('Abrir', 'Open')} ↗</span>
                </span>
                <span className="mac-window-subtitle">{subtitle}</span>
              </span>
            </button>
          )}
        </h3>
        {open && (
          <div id={`${id}-body`} className="mac-body-shell" data-lenis-prevent>
            <div className="mac-body">
              <div key={generation}>{cloneElement(children, { active: ready })}</div>
            </div>
          </div>
        )}
      </Motion.article>
    </div>
  )
}
