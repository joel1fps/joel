import { useEffect, useState } from 'react'
import { AnimatePresence, motion as Motion, useMotionValueEvent, useScroll } from 'motion/react'
import { useLanguage } from '../../i18n/context.js'
import { smoothScrollTo } from '../../scroll/smoothScroll.js'
import './ScrollToTop.css'

const RADIUS = 18
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export default function ScrollToTop() {
  const { t } = useLanguage()
  const { scrollY, scrollYProgress } = useScroll()
  const [visible, setVisible] = useState(false)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const sync = () => {
      const hero = document.querySelector('.hero')
      const threshold = hero ? hero.offsetTop + hero.offsetHeight * 0.75 : 500
      setVisible(window.scrollY > threshold)
    }
    sync()
    window.addEventListener('resize', sync, { passive: true })
    return () => window.removeEventListener('resize', sync)
  }, [])

  useMotionValueEvent(scrollY, 'change', current => {
    const hero = document.querySelector('.hero')
    const threshold = hero ? hero.offsetTop + hero.offsetHeight * 0.75 : 500
    setVisible(current > threshold)
  })

  useMotionValueEvent(scrollYProgress, 'change', value => {
    setProgress(value)
  })

  const dashOffset = CIRCUMFERENCE * (1 - Math.max(0, Math.min(1, progress)))

  return (
    <AnimatePresence>
      {visible && (
        <Motion.button
          type="button"
          className="scroll-to-top"
          aria-label={t('Voltar ao topo', 'Back to top')}
          title={t('Voltar ao topo', 'Back to top')}
          initial={{ opacity: 0, y: 14, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.9 }}
          transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => smoothScrollTo(0, { duration: 1.55 })}
        >
          <svg className="scroll-to-top-ring" viewBox="0 0 42 42" aria-hidden="true">
            <circle className="scroll-to-top-track" cx="21" cy="21" r={RADIUS} />
            <circle
              className="scroll-to-top-progress"
              cx="21"
              cy="21"
              r={RADIUS}
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={dashOffset}
            />
          </svg>
          <span className="scroll-to-top-arrow" aria-hidden="true">↑</span>
        </Motion.button>
      )}
    </AnimatePresence>
  )
}
