import { useEffect, useRef, useState } from 'react'
import { motion as Motion, useAnimationFrame, useInView, useMotionValue, useReducedMotion } from 'motion/react'
import { useLanguage } from '../../i18n/context.js'
import './ProjectsSection.css'

const projects = [
  { name: 'TEIA', image: 'teia', repo: 'TEIA', url: 'https://teia-henna.vercel.app/', category: ['EDUCAÇÃO + IA · EM EQUIPE', 'EDUCATION + AI · TEAM PROJECT'], description: ['MVP que apoia professores na adaptação de atividades para estudantes com TEA.', 'An MVP supporting teachers in adapting activities for students with autism.'], stack: 'JavaScript · Node.js · API REST' },
  { name: 'Cottage 3D', image: 'cottage', repo: 'Cottage3D', url: 'https://cottage3-d.vercel.app', category: ['CATÁLOGO + IMPRESSÃO 3D', 'CATALOG + 3D PRINTING'], description: ['Uma vitrine digital para colecionáveis, peças em impressão 3D e pedidos personalizados.', 'A digital showcase for collectibles, 3D printed pieces and custom orders.'], stack: 'Vue 3 · JavaScript · Motion' },
]

export default function ProjectsSection() {
  const { t } = useLanguage()
  const viewport = useRef(null)
  const group = useRef(null)
  const width = useRef(0)
  const dragging = useRef(false)
  const dragged = useRef(false)
  const visible = useInView(viewport)
  const reduced = useReducedMotion()
  const x = useMotionValue(0)
  const [paused, setPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const move = amount => {
    if (width.current) x.set(-((-(x.get() + amount) % width.current + width.current) % width.current))
  }
  useEffect(() => {
    const observer = new ResizeObserver(() => {
      width.current = group.current.getBoundingClientRect().width
      if (width.current) x.set(-(((-x.get() % width.current) + width.current) % width.current))
    })
    observer.observe(group.current)
    return () => observer.disconnect()
  }, [x])
  useAnimationFrame((_, delta) => {
    if (visible && !reduced && !paused && !hovered && !focused && !dragging.current) move(-Math.min(delta, 40) * 0.025)
  })
  const step = direction => { setPaused(true); move(direction * width.current / 2) }
  return <section id="projetos" className="projects-section" aria-labelledby="projects-title">
    <div className="projects-container">
      <header className="projects-heading"><div><p className="profile-kicker">{t('DA IDEIA À PRÁTICA', 'FROM IDEA TO PRACTICE')}</p><h2 id="projects-title">{t('Meus projetos', 'My projects')}<span>.</span></h2><p>{t('Educação inclusiva e ideias que ganham forma.', 'Inclusive education and ideas taking shape.')}</p></div>
        <div className="ticker-controls"><button type="button" onClick={() => step(1)} aria-label={t('Projetos anteriores', 'Previous projects')}>←</button>{!reduced && <button type="button" aria-pressed={paused} onClick={() => setPaused(value => !value)} aria-label={paused ? t('Retomar movimento', 'Resume motion') : t('Pausar movimento', 'Pause motion')}>{paused ? '▷' : 'Ⅱ'}</button>}<button type="button" onClick={() => step(-1)} aria-label={t('Próximos projetos', 'Next projects')}>→</button></div>
      </header>
      <div ref={viewport} className={`projects-viewport${visible && !paused && !reduced ? ' is-playing' : ''}`} tabIndex={0} role="region" aria-roledescription={t('carrossel', 'carousel')} aria-label={t('TEIA e Cottage 3D. Use as setas para explorar.', 'TEIA and Cottage 3D. Use arrow keys to explore.')} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} onFocus={() => setFocused(true)} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false) }} onKeyDown={event => { if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); step(event.key === 'ArrowLeft' ? 1 : -1) } }}>
        <Motion.div className="projects-track" style={{ x }} onPointerDown={() => { dragged.current = false }} onClickCapture={event => { if (dragged.current) { event.preventDefault(); event.stopPropagation() } }} onPanStart={() => { dragging.current = true; dragged.current = true }} onPan={(_, info) => move(info.delta.x)} onPanEnd={() => { dragging.current = false }} onPointerCancel={() => { dragging.current = false }}>
          {[0, 1].map(copy => <div className="projects-group" ref={copy === 0 ? group : undefined} key={copy} aria-hidden={copy === 1 ? true : undefined}>
            {projects.map((project, projectIndex) => <article className={`project-card project-${project.image}`} key={project.name}>
              <div className="project-cover"><div className="project-browser-bar" aria-hidden="true"><i/><i/><i/><span>{project.name}</span></div><div className="project-screen">
                <img src={`/projects/${project.image}-1600.webp`} srcSet={`/projects/${project.image}-640.webp 640w, /projects/${project.image}-1600.webp 1600w`} sizes="(max-width: 700px) 85vw, 530px" width="1600" height="900" loading="lazy" decoding="async" draggable={false} alt={t(`Tela inicial do ${project.name}`, `${project.name} home screen`)} />
                {project.image === 'teia' && <img className="project-chat" src="/projects/teia-chat-1600.webp" srcSet="/projects/teia-chat-640.webp 640w, /projects/teia-chat-1600.webp 1600w" sizes="(max-width: 700px) 85vw, 530px" width="1600" height="900" loading="lazy" decoding="async" draggable={false} alt={t('Interface do Chat TEIA', 'TEIA Chat interface')} />}
              </div></div>
              <div className="project-details"><p className="project-category">{t(...project.category)}</p><h3>{project.name}<span aria-hidden="true">↗</span></h3><p className="project-description">{t(...project.description)}</p><p className="project-stack">{project.stack}</p><div className="project-links"><a href={project.url} target="_blank" rel="noopener noreferrer" tabIndex={copy ? -1 : 0} onFocus={() => x.set(-projectIndex * width.current / 2)}>{t('Visitar site', 'Visit website')} ↗</a><a href={`https://github.com/joel1fps/${project.repo}`} target="_blank" rel="noopener noreferrer" tabIndex={copy ? -1 : 0} onFocus={() => x.set(-projectIndex * width.current / 2)}>{t('Ver código', 'View code')} ↗</a></div></div>
            </article>)}
          </div>)}
        </Motion.div>
      </div>
      <p className="projects-hint"><span aria-hidden="true">↔</span> {t('Arraste para explorar', 'Drag to explore')}</p>
    </div>
  </section>
}

