import { useEffect, useRef } from 'react'
import { AnimatePresence, motion as Motion } from 'motion/react'
import { useLanguage } from '../../i18n/context.js'

function resolvePublicPath(assetPath) {
  if (!assetPath) return ''
  const base = import.meta.env.BASE_URL || '/'
  return `${base}${assetPath.replace(/^\//, '')}`
}

export default function ProjectLightbox({ project, onClose }) {
  const { t } = useLanguage()
  const closeBtnRef = useRef(null)
  const videoRef = useRef(null)

  useEffect(() => {
    if (!project) return
    const previousOverflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    closeBtnRef.current?.focus({ preventScroll: true })

    const onKeyDown = event => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)

    const video = videoRef.current
    if (video) {
      video.muted = true
      video.defaultMuted = true
      video.playsInline = true
      video.play().catch(() => {})
    }

    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.documentElement.style.overflow = previousOverflow
    }
  }, [project, onClose])

  return (
    <AnimatePresence>
      {project && (
        <Motion.div
          className="project-lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-project-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
        >
          <Motion.div
            className="project-lightbox-panel"
            data-lenis-prevent
            initial={{ opacity: 0, scale: 0.95, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={event => event.stopPropagation()}
          >
            <div className="project-lightbox-toolbar">
              <div className="project-lightbox-dots" aria-hidden="true">
                <i /><i /><i />
              </div>
              <span className="project-lightbox-url">{project.browser || project.name}</span>
              <button
                ref={closeBtnRef}
                type="button"
                className="project-lightbox-close"
                onClick={onClose}
                aria-label={t('Fechar prévia', 'Close preview')}
              >
                ×
              </button>
            </div>

            <div className="project-lightbox-media">
              {project.video ? (
                <video
                  ref={videoRef}
                  src={resolvePublicPath(project.video)}
                  poster={resolvePublicPath(project.image)}
                  muted
                  loop
                  playsInline
                  autoPlay
                  controls
                  preload="auto"
                />
              ) : (
                <img
                  src={resolvePublicPath(project.image)}
                  alt={t(`Tela de ${project.name}`, `${project.name} screen`)}
                />
              )}
            </div>

            <div className="project-lightbox-info">
              <div className="project-lightbox-meta">
                <p className="project-category">{t(...project.category)}</p>
                <h3 id="lightbox-project-title">{project.name}</h3>
                <p className="project-lightbox-desc">{t(...project.description)}</p>
                <p className="project-stack">{project.stack}</p>
              </div>
              <div className="project-lightbox-actions">
                {project.url && (
                  <a href={project.url} target="_blank" rel="noopener noreferrer" className="project-lightbox-cta">
                    {t('Visitar site', 'Visit website')} ↗
                  </a>
                )}
                {project.repo && (
                  <a
                    href={`https://github.com/joel1fps/${project.repo}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="project-lightbox-secondary"
                  >
                    {t('Ver código', 'View code')} ↗
                  </a>
                )}
              </div>
            </div>
          </Motion.div>
        </Motion.div>
      )}
    </AnimatePresence>
  )
}
