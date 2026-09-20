import { useEffect, useState } from 'react'
import { useMotionValue, useReducedMotion } from 'motion/react'
import { createFrameLoader } from '../utils/frameLoader.js'
import { createFrameLighting } from '../utils/frameLighting.js'

export default function useFrameSequence(containerRef, canvasRef) {
  const reduced = useReducedMotion()
  const [status, setStatus] = useState('loading')
  const [count, setCount] = useState(0)
  const scrollYProgress = useMotionValue(0)

  useEffect(() => {
    const abort = new AbortController()
    const canvas = canvasRef.current
    if (!canvas) return
    const context = canvas.getContext('2d', { alpha: false, desynchronized: true })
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
    let currentProgress = 0
    let targetProgress = 0

    function updateTargetProgress() {
      if (reduced) {
        targetProgress = 0
        return
      }
      const track = containerRef.current
      if (!track || !canvas) return
      const range = track.offsetHeight - canvas.clientHeight
      if (range <= 0) {
        targetProgress = 0
      } else {
        const top = track.getBoundingClientRect().top
        targetProgress = Math.max(0, Math.min(1, -top / range))
      }
    }

    function renderLoop() {
      raf = 0
      if (!loader || disposed || !canvas || !context) return

      // Smooth interpolation (lerp) towards target progress
      if (reduced) {
        currentProgress = 0
      } else {
        const diff = targetProgress - currentProgress
        if (Math.abs(diff) < 0.0005) {
          currentProgress = targetProgress
        } else {
          // Smooth damping
          currentProgress += diff * 0.14
        }
      }

      scrollYProgress.set(currentProgress)

      const totalFrames = frames.length
      if (totalFrames === 0) return

      const frameIndex = reduced
        ? 0
        : Math.min(totalFrames - 1, Math.max(0, Math.round(currentProgress * (totalFrames - 1))))

      loader.setTarget(frameIndex)
      const image = loader.nearest(frameIndex)

      if (!image) {
        if (loader.failed()) setStatus('error')
        if (currentProgress !== targetProgress && !disposed) {
          raf = requestAnimationFrame(renderLoop)
        }
        return
      }

      // Exposure correction with cached style update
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

      // If progress hasn't reached target yet, keep animating smoothly
      if (currentProgress !== targetProgress && !disposed) {
        raf = requestAnimationFrame(renderLoop)
      }
    }

    const schedule = () => {
      updateTargetProgress()
      if (!raf && !disposed) {
        raf = requestAnimationFrame(renderLoop)
      }
    }

    const observer = new ResizeObserver(schedule)
    observer.observe(canvas)
    if (containerRef.current) observer.observe(containerRef.current)

    window.addEventListener('resize', schedule, { passive: true })
    window.addEventListener('scroll', schedule, { passive: true })

    fetch(`${import.meta.env.BASE_URL}hero/manifest.json`, { signal: abort.signal })
      .then(response => {
        if (!response.ok) throw new Error('Manifesto indisponível')
        return response.json()
      })
      .then(manifest => {
        if (disposed) return
        if (!manifest.frames?.length) throw new Error('Sequência vazia')

        // Keep all frames to preserve the intended pacing and timing
        frames = manifest.frames
        setCount(frames.length)
        loader = createFrameLoader(frames, schedule, {
          mobile: matchMedia('(max-width: 767px)').matches,
          reduced,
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
      window.removeEventListener('resize', schedule)
      window.removeEventListener('scroll', schedule)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [canvasRef, containerRef, reduced, scrollYProgress])

  return { status, count, progress: scrollYProgress, reduced }
}

