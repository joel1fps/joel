import { useEffect, useRef, useState } from 'react'
import { useLanguage } from '../../i18n/context.js'

function resolvePublicPath(assetPath) {
  if (!assetPath) return ''
  const base = import.meta.env.BASE_URL || '/'
  return `${base}${assetPath.replace(/^\//, '')}`
}

export default function ProjectVideo({ project, onOpenPreview, tabIndex = 0 }) {
  const { t } = useLanguage()
  const containerRef = useRef(null)
  const videoRef = useRef(null)
  const visibleRef = useRef(false)
  const userPausedRef = useRef(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [userPaused, setUserPaused] = useState(false)
  const [hasError, setHasError] = useState(false)

  const posterSrc = resolvePublicPath(project.image)
  const videoSrc = resolvePublicPath(project.video)

  useEffect(() => {
    userPausedRef.current = userPaused
  }, [userPaused])

  useEffect(() => {
    if (!project.video || hasError) return
    const container = containerRef.current
    const video = videoRef.current
    if (!container || !video) return

    let disposed = false
    let unlockBound = false

    // Guarantee muted + playsInline both as DOM attributes and JS properties
    video.muted = true
    video.defaultMuted = true
    video.playsInline = true
    video.setAttribute('muted', '')
    video.setAttribute('playsinline', '')

    function tryPlay() {
      if (disposed || !visibleRef.current || userPausedRef.current || document.hidden) return
      if (video.preload !== 'auto') video.preload = 'auto'
      video.muted = true
      const promise = video.play()
      if (promise && typeof promise.catch === 'function') {
        promise.catch(() => {
          if (!disposed && !unlockBound) {
            unlockBound = true
            const unlock = () => {
              unlockBound = false
              tryPlay()
            }
            window.addEventListener('pointerdown', unlock, { once: true, passive: true })
            window.addEventListener('touchstart', unlock, { once: true, passive: true })
            window.addEventListener('keydown', unlock, { once: true, passive: true })
          }
        })
      }
    }

    const onPlay = () => { if (!disposed) setIsPlaying(true) }
    const onPause = () => { if (!disposed) setIsPlaying(false) }
    const onCanPlay = () => tryPlay()
    const onVisibility = () => {
      if (document.hidden) video.pause()
      else tryPlay()
    }

    video.addEventListener('play', onPlay)
    video.addEventListener('playing', onPlay)
    video.addEventListener('pause', onPause)
    video.addEventListener('loadeddata', onCanPlay)
    video.addEventListener('canplay', onCanPlay)
    document.addEventListener('visibilitychange', onVisibility)

    const observer = new IntersectionObserver(
      entries => {
        const entry = entries[0]
        if (!entry) return
        visibleRef.current = entry.isIntersecting
        if (entry.isIntersecting) {
          tryPlay()
        } else {
          video.pause()
        }
      },
      { rootMargin: '140px 260px', threshold: 0.01 },
    )
    observer.observe(container)

    return () => {
      disposed = true
      observer.disconnect()
      video.removeEventListener('play', onPlay)
      video.removeEventListener('playing', onPlay)
      video.removeEventListener('pause', onPause)
      video.removeEventListener('loadeddata', onCanPlay)
      video.removeEventListener('canplay', onCanPlay)
      document.removeEventListener('visibilitychange', onVisibility)
      video.pause()
    }
  }, [project.video, hasError])

  const handleTogglePlay = event => {
    event.stopPropagation()
    const video = videoRef.current
    if (!video) return
    if (video.paused) {
      setUserPaused(false)
      userPausedRef.current = false
      video.muted = true
      video.play().catch(() => {})
    } else {
      setUserPaused(true)
      userPausedRef.current = true
      video.pause()
    }
  }

  const handleExpand = event => {
    event.stopPropagation()
    onOpenPreview?.(project)
  }

  return (
    <div
      ref={containerRef}
      className="project-screen"
      onClick={() => onOpenPreview?.(project)}
    >
      {project.video && !hasError ? (
        <>
          <video
            ref={videoRef}
            className="project-screen-video"
            src={videoSrc}
            poster={posterSrc}
            muted
            loop
            playsInline
            autoPlay
            preload="metadata"
            disablePictureInPicture
            onError={() => setHasError(true)}
            aria-label={t(`Demonstração em vídeo de ${project.name}`, `${project.name} video demo`)}
          />
          <div className="project-media-controls">
            <button
              type="button"
              className="project-media-btn"
              tabIndex={tabIndex}
              onClick={handleTogglePlay}
              onPointerDown={event => event.stopPropagation()}
              aria-label={isPlaying ? t(`Pausar vídeo de ${project.name}`, `Pause ${project.name} video`) : t(`Reproduzir vídeo de ${project.name}`, `Play ${project.name} video`)}
              title={isPlaying ? t('Pausar vídeo', 'Pause video') : t('Reproduzir vídeo', 'Play video')}
            >
              {isPlaying ? (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <rect x="6" y="5" width="4" height="14" rx="1" />
                  <rect x="14" y="5" width="4" height="14" rx="1" />
                </svg>
              ) : (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M8 5.5v13l11-6.5-11-6.5Z" />
                </svg>
              )}
            </button>
            <button
              type="button"
              className="project-media-btn"
              tabIndex={tabIndex}
              onClick={handleExpand}
              onPointerDown={event => event.stopPropagation()}
              aria-label={t(`Expandir demonstração de ${project.name}`, `Expand ${project.name} demo`)}
              title={t('Expandir', 'Expand')}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
              </svg>
            </button>
          </div>
          {!isPlaying && (
            <span className="project-video-badge" aria-hidden="true">
              ▶ DEMO
            </span>
          )}
        </>
      ) : (
        <>
          <img
            src={posterSrc}
            width="1600"
            height="900"
            loading="lazy"
            decoding="async"
            draggable={false}
            alt={t(`Tela de ${project.name}`, `${project.name} screen`)}
          />
          <div className="project-media-controls">
            <button
              type="button"
              className="project-media-btn"
              tabIndex={tabIndex}
              onClick={handleExpand}
              onPointerDown={event => event.stopPropagation()}
              aria-label={t(`Ampliar prévia de ${project.name}`, `Expand ${project.name} preview`)}
              title={t('Ampliar', 'Expand')}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
              </svg>
            </button>
          </div>
        </>
      )}
    </div>
  )
}
