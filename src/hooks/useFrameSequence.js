import { useEffect, useState } from 'react'
import { useMotionValue } from 'motion/react'
import { createFrameLoader } from '../utils/frameLoader.js'
import { createFrameLighting } from '../utils/frameLighting.js'
import { extractUniqueFrames, mapProgressToPoseIndex } from '../utils/heroSequence.js'
import { getLenis, subscribeSmoothScroll } from '../scroll/smoothScroll.js'

export default function useFrameSequence(containerRef, canvasRef) {
  const [status, setStatus] = useState('loading')
  const [count, setCount] = useState(0)
  const scrollYProgress = useMotionValue(0)

  useEffect(() => {
    const abort = new AbortController()
    const canvas = canvasRef.current
    if (!canvas) return
    const context = canvas.getContext('2d', { alpha: false })
    if (context) {
      context.imageSmoothingEnabled = true
      context.imageSmoothingQuality = 'high'
    }
    const lighting = createFrameLighting()
    let loader
    let raf = 0
    let disposed = false
    let previousImage = null
    let lastExposure = ''
    let frames = []
    let firstDraw = false
    let initializedScroll = false
    let currentProgress = 0
    let targetProgress = 0
    let lastTimestamp = 0

    function measureProgress(lenis) {
      const track = containerRef.current
      if (!track || !canvas) return 0
      const viewportHeight = canvas.clientHeight || window.innerHeight
      const range = track.offsetHeight - viewportHeight
      if (range <= 0) return 0
      // Prefer sub-pixel Lenis scroll when active; fall back to layout rect
      const activeLenis = lenis || getLenis()
      if (activeLenis && Number.isFinite(activeLenis.scroll)) {
        const relativeY = activeLenis.scroll - track.offsetTop
        return Math.max(0, Math.min(1, relativeY / range))
      }
      const top = track.getBoundingClientRect().top
      return Math.max(0, Math.min(1, -top / range))
    }

    function updateTargetProgress(lenis) {
      targetProgress = measureProgress(lenis)
      if (!initializedScroll && frames.length > 0) {
        currentProgress = targetProgress
        initializedScroll = true
      }
    }

    function renderLoop(timestamp) {
      raf = 0
      if (!loader || disposed || !canvas || !context) return

      const now = timestamp || performance.now()
      const dt = lastTimestamp ? Math.min(0.05, Math.max(0.001, (now - lastTimestamp) / 1000)) : 1 / 60
      lastTimestamp = now

      const diff = targetProgress - currentProgress
      if (Math.abs(diff) < 0.00025) {
        currentProgress = targetProgress
        lastTimestamp = 0
      } else {
        // Tight micro-damping so Lenis drives smooth inertia without swampy double-lag,
        // while native scrollbar drags and touch still glide cleanly.
        const responsiveness = getLenis() ? 28 : 16
        const damping = 1 - Math.exp(-responsiveness * dt)
        currentProgress += diff * damping
      }

      scrollYProgress.set(currentProgress)

      const totalFrames = frames.length
      if (totalFrames === 0) return

      const frameIndex = mapProgressToPoseIndex(currentProgress, totalFrames)
      loader.setTarget(frameIndex)
      const image = loader.nearest(frameIndex)

      if (!image) {
        if (loader.failed()) setStatus('error')
        if (currentProgress !== targetProgress && !disposed) {
          raf = requestAnimationFrame(renderLoop)
        }
        return
      }

      const exposure = lighting.correction(image, loader.reference())
      const expStr = exposure.toFixed(4)
      if (lastExposure !== expStr) {
        canvas.style.filter = `brightness(${expStr})`
        lastExposure = expStr
      }

      const rect = canvas.getBoundingClientRect()
      if (rect.width > 0 && rect.height > 0) {
        const cover = Math.max(rect.width / image.naturalWidth, rect.height / image.naturalHeight)
        const density = Math.min(window.devicePixelRatio || 1, Math.max(1, 1 / cover), 2.5)
        const width = Math.round(rect.width * density)
        const height = Math.round(rect.height * density)
        const resized = canvas.width !== width || canvas.height !== height

        if (image !== previousImage || resized) {
          if (resized) {
            canvas.width = width
            canvas.height = height
            context.imageSmoothingEnabled = true
            context.imageSmoothingQuality = 'high'
          }
          const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight)
          const dw = image.naturalWidth * scale
          const dh = image.naturalHeight * scale
          context.drawImage(image, (width - dw) / 2, (height - dh) / 2, dw, dh)
          previousImage = image
        }
      }

      if (!firstDraw) {
        firstDraw = true
        setStatus('ready')
      }

      if (currentProgress !== targetProgress && !disposed) {
        raf = requestAnimationFrame(renderLoop)
      }
    }

    const schedule = lenis => {
      updateTargetProgress(lenis && typeof lenis === 'object' && 'scroll' in lenis ? lenis : undefined)
      if (!raf && !disposed) {
        raf = requestAnimationFrame(renderLoop)
      }
    }

    const observer = new ResizeObserver(() => schedule())
    observer.observe(canvas)
    if (containerRef.current) observer.observe(containerRef.current)

    const unsubscribeLenis = subscribeSmoothScroll(lenis => schedule(lenis))
    window.addEventListener('resize', schedule, { passive: true })
    window.addEventListener('scroll', schedule, { passive: true })

    fetch(`${import.meta.env.BASE_URL}hero/manifest.json`, { signal: abort.signal })
      .then(response => {
        if (!response.ok) throw new Error('Manifesto indisponível')
        return response.json()
      })
      .then(manifest => {
        if (disposed) return
        const uniqueFrames = extractUniqueFrames(manifest.frames)
        if (!uniqueFrames.length) throw new Error('Sequência vazia')

        frames = uniqueFrames
        setCount(frames.length)
        loader = createFrameLoader(frames, () => schedule(), {
          mobile: matchMedia('(max-width: 767px)').matches,
          onDecode: image => lighting.warm(image),
        })
        schedule()
      })
      .catch(error => {
        if (error.name !== 'AbortError' && !disposed) setStatus('error')
      })

    return () => {
      disposed = true
      abort.abort()
      loader?.dispose()
      observer.disconnect()
      unsubscribeLenis()
      window.removeEventListener('resize', schedule)
      window.removeEventListener('scroll', schedule)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [canvasRef, containerRef, scrollYProgress])

  return { status, count, progress: scrollYProgress }
}
