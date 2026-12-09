import { useCallback, useEffect, useRef, useState } from 'react'
import { animate, motion as Motion, useAnimationFrame, useInView, useMotionValue } from 'motion/react'
import { useLanguage } from '../../i18n/context.js'
import ProjectVideo from './ProjectVideo.jsx'
import ProjectLightbox from './ProjectLightbox.jsx'
import './ProjectsSection.css'

const projects = [
  {
    name: 'R7VYRO',
    id: 'r7vyro',
    browser: 'r7vyro.com.br',
    image: '/projects/r7vyro.svg',
    url: 'https://r7vyro.com.br',
    category: ['ESTÚDIO DIGITAL · WEB & EXPERIÊNCIA', 'DIGITAL STUDIO · WEB & EXPERIENCE'],
    description: [
      'Estúdio focado em sites profissionais, landing pages e experiências digitais modernas, com estratégia, design e tecnologia de ponta.',
      'Studio focused on professional websites, landing pages and modern digital experiences, combining strategy, design and cutting-edge technology.'
    ],
    stack: 'React · TypeScript · GSAP · Lenis · TailwindCSS'
  },
  {
    name: 'Kubo',
    id: 'kubo',
    browser: 'kubo.app',
    image: '/projects/kubo.jpg',
    video: '/projects/kubo.mp4',
    category: ['ESCRITÓRIO VIRTUAL · PIXEL ART 2D', 'VIRTUAL OFFICE · 2D PIXEL ART'],
    description: [
      'Escritório virtual 2D em pixel art onde equipes se encontram: avatares personalizáveis, salas, mesas e navegação pelo mapa como num jogo.',
      'A 2D pixel-art virtual office where teams meet: customizable avatars, rooms, desks and game-like navigation across the map.'
    ],
    stack: 'Node.js · PostgreSQL · Vite · Pixel Art · Canvas'
  },
  {
    name: 'TEIA',
    id: 'teia',
    browser: 'teia-henna.vercel.app',
    image: '/projects/teia.jpg',
    video: '/projects/teia.mp4',
    repo: 'TEIA',
    url: 'https://teia-henna.vercel.app/',
    category: ['EDUCAÇÃO INCLUSIVA + IA · EM EQUIPE', 'INCLUSIVE EDUCATION + AI · TEAM PROJECT'],
    description: [
      'Adapta atividades escolares para estudantes com TEA a partir do perfil de cada aluno, com um assistente de IA que guia o professor.',
      'Adapts school activities for students with ASD based on each learner\'s profile, with an AI assistant that guides the teacher.'
    ],
    stack: 'JavaScript · Node.js · IA · API REST'
  },
  {
    name: 'Automotive',
    id: 'automotive',
    browser: 'automotive-sigma.vercel.app',
    image: '/projects/automotive.jpg',
    video: '/projects/automotive.mp4',
    repo: 'automotive',
    url: 'https://automotive-sigma.vercel.app/',
    category: ['ESTÉTICA AUTOMOTIVA · AGENDAMENTO', 'CAR CARE & DETAILING · BOOKING'],
    description: [
      'Site para lava-jato e estética automotiva, com serviços e preços claros, galeria de antes e depois e agendamento online.',
      'Website for a car wash and detailing business with clear services and prices, a before-and-after gallery and online booking.'
    ],
    stack: 'React · JavaScript · UI/UX · Agendamento'
  },
  {
    name: 'Cottage 3D',
    id: 'cottage',
    browser: 'cottage3d.vercel.app',
    image: '/projects/cottage.jpg',
    video: '/projects/cottage.mp4',
    repo: 'Cottage3D',
    url: 'https://cottage3d.vercel.app/',
    category: ['LOJA DIGITAL · IMPRESSÃO 3D', 'DIGITAL STORE · 3D PRINTING'],
    description: [
      'Loja de impressões 3D com catálogo filtrável, páginas de produto com galeria e orçamento integrado com WhatsApp.',
      'A 3D printing store with a filterable catalog, product pages with galleries and a quote that gathers pieces before WhatsApp.'
    ],
    stack: 'Vue 3 · JavaScript · Motion'
  },
  {
    name: 'ORBIT',
    id: 'orbit',
    browser: 'orbit.chat',
    image: '/projects/orbit.jpg',
    video: '/projects/orbit.mp4',
    category: ['COMUNICAÇÃO EM TEMPO REAL · 2FA', 'REAL-TIME PLATFORM · 2FA'],
    description: [
      'Plataforma de comunicação em tempo real para comunidades: servidores, canais, cargos e chat ao vivo protegido por verificação em duas etapas.',
      'Real-time communication platform for communities: servers, channels, roles and live conversations, with 2FA protection.'
    ],
    stack: 'Node.js · PostgreSQL · WebSockets · React'
  }
]

function wrapOffset(value, cycleWidth) {
  if (!cycleWidth) return 0
  return -(((-value % cycleWidth) + cycleWidth) % cycleWidth)
}

export default function ProjectsSection() {
  const { t } = useLanguage()
  const viewport = useRef(null)
  const group = useRef(null)
  const width = useRef(0)
  const dragging = useRef(false)
  const dragged = useRef(false)
  const stepAnim = useRef(null)
  const visible = useInView(viewport)
  const x = useMotionValue(0)
  const [paused, setPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [activePreview, setActivePreview] = useState(null)

  const move = useCallback(amount => {
    if (width.current) {
      x.set(wrapOffset(x.get() + amount, width.current))
    }
  }, [x])

  const stopStepAnim = useCallback(() => {
    if (stepAnim.current) {
      stepAnim.current.stop()
      stepAnim.current = null
    }
  }, [])

  useEffect(() => {
    const observer = new ResizeObserver(() => {
      if (group.current) {
        width.current = group.current.getBoundingClientRect().width
        if (width.current) {
          x.set(wrapOffset(x.get(), width.current))
        }
      }
    })
    if (group.current) observer.observe(group.current)
    return () => {
      observer.disconnect()
      stopStepAnim()
    }
  }, [x, stopStepAnim])

  useAnimationFrame((_, delta) => {
    if (visible && !paused && !hovered && !focused && !dragging.current && !activePreview && !stepAnim.current) {
      move(-Math.min(delta, 40) * 0.028)
    }
  })

  const step = direction => {
    setPaused(true)
    if (!width.current || !projects.length) return
    stopStepAnim()
    const cardStep = width.current / projects.length
    const start = x.get()
    const target = start + direction * cardStep
    stepAnim.current = animate(start, target, {
      duration: 0.45,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: latest => {
        x.set(wrapOffset(latest, width.current))
      },
      onComplete: () => {
        stepAnim.current = null
      },
    })
  }

  const handleWheel = event => {
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY) && Math.abs(event.deltaX) > 2) {
      stopStepAnim()
      move(-event.deltaX)
    }
  }

  return (
    <section id="projetos" className="projects-section" aria-labelledby="projects-title">
      <div className="projects-container">
        <Motion.header
          className="projects-heading"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <div>
            <p className="profile-kicker">{t('DA IDEIA À PRÁTICA', 'FROM IDEA TO PRACTICE')}</p>
            <h2 id="projects-title">{t('Meus projetos', 'My projects')}<span>.</span></h2>
            <p>{t('Soluções completas, experiências interativas e projetos digitais de alto impacto.', 'Complete solutions, interactive experiences and high-impact digital projects.')}</p>
          </div>
          <div className="ticker-controls">
            <button type="button" onClick={() => step(1)} aria-label={t('Projetos anteriores', 'Previous projects')}>←</button>
            <button
              type="button"
              aria-pressed={paused}
              onClick={() => { stopStepAnim(); setPaused(value => !value) }}
              aria-label={paused ? t('Retomar movimento', 'Resume motion') : t('Pausar movimento', 'Pause motion')}
            >
              {paused ? '▶' : '⏸'}
            </button>
            <button type="button" onClick={() => step(-1)} aria-label={t('Próximos projetos', 'Next projects')}>→</button>
          </div>
        </Motion.header>

        <div
          ref={viewport}
          className={`projects-viewport${visible && !paused && !activePreview ? ' is-playing' : ''}`}
          tabIndex={0}
          role="region"
          aria-roledescription={t('carrossel', 'carousel')}
          aria-label={t('Projetos em destaque. Use as setas para explorar.', 'Featured projects. Use arrow keys to explore.')}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocus={() => setFocused(true)}
          onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false) }}
          onWheel={handleWheel}
          onKeyDown={event => {
            if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
              event.preventDefault()
              step(event.key === 'ArrowLeft' ? 1 : -1)
            }
          }}
        >
          <Motion.div
            className="projects-track"
            style={{ x }}
            onPointerDown={() => { stopStepAnim(); dragged.current = false }}
            onClickCapture={event => { if (dragged.current) { event.preventDefault(); event.stopPropagation() } }}
            onPanStart={() => { dragging.current = true }}
            onPan={(_, info) => {
              if (Math.abs(info.offset.x) > 5) dragged.current = true
              move(info.delta.x)
            }}
            onPanEnd={() => { dragging.current = false }}
            onPointerCancel={() => { dragging.current = false }}
          >
            {[0, 1].map(copy => (
              <div
                className="projects-group"
                ref={copy === 0 ? group : undefined}
                key={copy}
                aria-hidden={copy === 1 ? true : undefined}
              >
                {projects.map((project, projectIndex) => (
                  <article className={`project-card project-${project.id}`} key={project.name}>
                    <div className="project-cover">
                      <div className="project-browser-bar" aria-hidden="true">
                        <i /><i /><i />
                        <span>{project.browser || project.name}</span>
                      </div>
                      <ProjectVideo
                        project={project}
                        tabIndex={copy ? -1 : 0}
                        onOpenPreview={setActivePreview}
                      />
                    </div>
                    <div className="project-details">
                      <p className="project-category">{t(...project.category)}</p>
                      <h3>
                        {project.url ? (
                          <a
                            href={project.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            tabIndex={copy ? -1 : 0}
                            className="project-title-link"
                            onFocus={() => width.current && projects.length && x.set(-projectIndex * (width.current / projects.length))}
                          >
                            <span>{project.name}</span>
                            <span className="project-title-arrow" aria-hidden="true">↗</span>
                          </a>
                        ) : (
                          <button
                            type="button"
                            tabIndex={copy ? -1 : 0}
                            className="project-title-link"
                            onClick={() => setActivePreview(project)}
                            onFocus={() => width.current && projects.length && x.set(-projectIndex * (width.current / projects.length))}
                          >
                            <span>{project.name}</span>
                            <span className="project-title-arrow" aria-hidden="true">▶</span>
                          </button>
                        )}
                      </h3>
                      <p className="project-description">{t(...project.description)}</p>
                      <p className="project-stack">{project.stack}</p>
                      <div className="project-links">
                        {project.url && (
                          <a
                            href={project.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            tabIndex={copy ? -1 : 0}
                            onFocus={() => width.current && projects.length && x.set(-projectIndex * (width.current / projects.length))}
                          >
                            {t('Visitar site', 'Visit website')} ↗
                          </a>
                        )}
                        {project.repo && (
                          <a
                            href={`https://github.com/joel1fps/${project.repo}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            tabIndex={copy ? -1 : 0}
                            onFocus={() => width.current && projects.length && x.set(-projectIndex * (width.current / projects.length))}
                          >
                            {t('Ver código', 'View code')} ↗
                          </a>
                        )}
                        {project.video && (
                          <button
                            type="button"
                            className={!project.url && !project.repo ? 'project-status-badge project-demo-btn' : 'project-demo-inline'}
                            tabIndex={copy ? -1 : 0}
                            onClick={() => setActivePreview(project)}
                          >
                            {!project.url && !project.repo
                              ? t('Assistir demonstração ↗', 'Watch demo ↗')
                              : t('Tela cheia', 'Fullscreen')}
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ))}
          </Motion.div>
        </div>

        <p className="projects-hint"><span aria-hidden="true">↔</span> {t('Arraste para explorar · clique no vídeo para ampliar', 'Drag to explore · click a video to expand')}</p>

        <Motion.div
          className="community-cta-wrap"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <a
            href="https://discord.gg/8kYXZkCCPK"
            target="_blank"
            rel="noopener noreferrer"
            className="discord-community-btn"
            aria-label={t('Entrar na comunidade Build Lab no Discord', 'Join the Build Lab community on Discord')}
          >
            <svg className="discord-btn-icon" viewBox="0 0 127.14 96.36" aria-hidden="true" fill="currentColor">
              <path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,45.91,53.92,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.25,60,73.25,53s5-12.74,11.44-12.74S96.23,45.91,96.15,53,91.08,65.69,84.69,65.69Z"/>
            </svg>
            <span className="discord-btn-text">
              {t('Entrar na comunidade', 'Join the community')} <span className="discord-btn-highlight">Build Lab</span>
            </span>
          </a>
        </Motion.div>
      </div>

      <ProjectLightbox project={activePreview} onClose={() => setActivePreview(null)} />
    </section>
  )
}
