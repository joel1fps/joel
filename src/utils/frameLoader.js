export function createFrameLoader(frames, onLoad, { mobile = false, reduced = false } = {}) {
  const cache = new Map()
  const active = new Map()
  const failures = new Map()
  const urls = frames.map(frame => `${import.meta.env.BASE_URL}hero/${frame.image}`)
  const uniqueUrls = [...new Set(urls)]
  const concurrency = mobile ? 4 : 6
  let target = 0
  let disposed = false

  function request(url, priority = 'low') {
    if (disposed || cache.has(url) || active.has(url) || (failures.get(url) || 0) >= 3) return
    const image = new Image()
    image.decoding = 'async'
    image.fetchPriority = priority
    active.set(url, image)

    image.onload = async () => {
      try {
        await image.decode()
      } catch {
        // onload is sufficient if decode fails or is not supported
      }
      if (disposed || active.get(url) !== image) return
      active.delete(url)
      cache.set(url, image)
      onLoad()
      pump()
    }

    image.onerror = () => {
      if (disposed) return
      active.delete(url)
      failures.set(url, (failures.get(url) || 0) + 1)
      onLoad()
      pump()
    }

    image.src = url
  }

  function pump() {
    if (disposed) return

    // Priority 1: Current target frame
    const currentTargetUrl = urls[target] || urls[0]
    // Priority 2: Immediate neighbors around target
    const immediate = []
    if (!reduced && urls.length > 0) {
      for (let i = -3; i <= 6; i++) {
        const idx = target + i
        if (idx >= 0 && idx < urls.length && urls[idx]) {
          immediate.push(urls[idx])
        }
      }
    }

    // Priority 3: First frame
    const highPriority = [currentTargetUrl, urls[0], ...immediate]

    // Load high priority items first
    for (const url of new Set(highPriority)) {
      if (active.size >= concurrency) return
      if (!cache.has(url) && !active.has(url)) {
        request(url, url === currentTargetUrl ? 'high' : 'auto')
      }
    }

    // Priority 4: Progressively load all unique frames in background
    if (!reduced) {
      for (const url of uniqueUrls) {
        if (active.size >= concurrency) return
        if (!cache.has(url) && !active.has(url)) {
          request(url, 'low')
        }
      }
    }
  }

  // Initial preload pump
  pump()

  return {
    reference() {
      return cache.get(urls[0]) || null
    },
    setTarget(index) {
      if (index === target) return
      target = Math.max(0, Math.min(urls.length - 1, index))
      pump()
    },
    nearest(index) {
      const clamped = Math.max(0, Math.min(urls.length - 1, index))
      const targetUrl = urls[clamped]
      if (cache.has(targetUrl)) {
        return cache.get(targetUrl)
      }
      // Search outward for nearest loaded frame
      for (let dist = 1; dist < urls.length; dist++) {
        for (const candidate of [clamped - dist, clamped + dist]) {
          if (candidate >= 0 && candidate < urls.length) {
            const url = urls[candidate]
            if (cache.has(url)) {
              return cache.get(url)
            }
          }
        }
      }
      return cache.get(urls[0]) || null
    },
    isLoaded(index) {
      const url = urls[Math.max(0, Math.min(urls.length - 1, index))]
      return cache.has(url)
    },
    totalLoaded() {
      return cache.size
    },
    failed() {
      return !cache.size && (failures.get(urls[0]) || 0) >= 3
    },
    dispose() {
      disposed = true
      active.forEach(image => {
        image.onload = null
        image.onerror = null
        image.src = ''
      })
      active.clear()
      cache.clear()
    },
  }
}

