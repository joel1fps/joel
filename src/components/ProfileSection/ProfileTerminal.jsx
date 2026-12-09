import { useEffect, useRef, useState } from 'react'
import { useInView } from 'motion/react'
import { useLanguage } from '../../i18n/context.js'

export default function ProfileTerminal({ active }) {
  const ref = useRef(null)
  const visible = useInView(ref)
  const { t } = useLanguage()
  const [cycle, setCycle] = useState(0)
  const [paused, setPaused] = useState(false)
  const playing = active && visible && !paused
  useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => setCycle(value => value + 1), 12000)
    return () => clearInterval(timer)
  }, [playing])
  return (
    <section ref={ref} className="profile-terminal" aria-label={t('Meu terminal do GitHub', 'My GitHub terminal')}>
      <div className="profile-terminal-heading">
        <span className="profile-terminal-prompt"><i aria-hidden="true" />joel1fps@github ~ $ whoami</span>
        <button type="button" onClick={() => setPaused(value => !value)}>
          {paused ? t('Reproduzir', 'Play') : t('Pausar', 'Pause')}
        </button>
      </div>
      <div className="profile-terminal-panels">
        <img
          src={`/profile-terminal/joel1fps-ascii${playing ? `.svg?cycle=${cycle}` : '-static.svg'}`}
          width="840"
          height="875"
          loading="lazy"
          alt={t('Retrato de Joel desenhado com caracteres ASCII', 'Joel’s portrait drawn with ASCII characters')}
        />
        <img
          src={`/profile-terminal/info-card${playing ? `.svg?cycle=${cycle}` : '-static.svg'}`}
          width="480"
          height="376"
          loading="lazy"
          alt="Data Analyst · Python, C · React · SQL Server · Git, Azure"
        />
      </div>
    </section>
  )
}
