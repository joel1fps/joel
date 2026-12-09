const BASE_URL = typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL ? import.meta.env.BASE_URL : '/'

export function buildLoadPriorityOrder(uniqueUrls, targetUniqueIndex, keyframeSet) {
  const ordered = []
  const seen = new Set()
  const add = url => {
    if (url && !seen.has(url)) {
      seen.add(url)
      ordered.push(url)
    }
  }

  // 1. Exact target pose & first pose (hero opening frame)
  add(uniqueUrls[targetUniqueIndex])
  add(uniqueUrls[0])

  // 2. Immediate neighbors in unique-pose space (both ahead and behind)
  for (let dist = 1; dist <= 5; dist++) {
    add(uniqueUrls[targetUniqueIndex + dist])
    add(uniqueUrls[targetUniqueIndex - dist])
  }

  // 3. Sparse keyframes evenly covering the entire sequence for instant scrubbing
  for (const url of keyframeSet) add(url)

  // 4. Remaining unique poses expanding outward from target
  for (let dist = 6; dist < uniqueUrls.length; dist++) {
    add(uniqueUrls[targetUniqueIndex + dist])
    add(uniqueUrls[targetUniqueIndex - dist])
  }

  return ordered
}

export function createFrameLoader(frames, onLoad, { mobile = false, baseUrl = BASE_URL, onDecode } = {}) {
  const cache = new Map()
  const active = new Map()
  const failures = new Map()
  const urls = frames.map(frame => `${baseUrl}hero/${frame.image}`)
  const uniqueUrls = [...new Set(urls)]
  const uniqueIndexByUrl = new Map(uniqueUrls.map((url, idx) => [url, idx]))

  // Keep ~9 evenly spaced keyframes pinned so rapid scrubbing always has a close pose
  const keyframeSet = new Set()
  if (uniqueUrls.length > 0) {
    const stride = Math.max(1, Math.floor((uniqueUrls.length - 1) / 8))
    for (let i = 0; i < uniqueUrls.length; i += stride) keyframeSet.add(uniqueUrls[i])
    keyframeSet.add(uniqueUrls[0])
    keyframeSet.add(uniqueUrls[uniqueUrls.length - 1])
  }

  const concurrency = mobile ? 4 : 6
  const maxCache = mobile ? 28 : uniqueUrls.length
  let target = 0
  let disposed = false

  function getTargetUniqueIndex() {
    const url = urls[target] || urls[0]
    return uniqueIndexByUrl.get(url) ?? 0
  }

  function touchCache(url, image) {
    // Refresh insertion order for LRU eviction on constrained mobile devices
    if (cache.has(url)) cache.delete(url)
    cache.set(url, image)
  }

  function evictIfNeeded() {
    if (cache.size <= maxCache) return
    const center = getTargetUniqueIndex()
    for (const [url] of cache) {
      if (cache.size <= maxCache) break
      if (keyframeSet.has(url)) continue
      const idx = uniqueIndexByUrl.get(url) ?? 0
      if (Math.abs(idx - center) <= 6) continue
      cache.delete(url)
    }
  }

  function cancelDistantLowPriority() {
    if (active.size < concurrency) return
    const center = getTargetUniqueIndex()
    for (const [url, entry] of active) {
      if (entry.priority === 'high' || url === urls[0]) continue
      const idx = uniqueIndexByUrl.get(url) ?? 0
      if (Math.abs(idx - center) > 10 && !keyframeSet.has(url)) {
        entry.image.onload = null
        entry.image.onerror = null
        entry.image.src = ''
        active.delete(url)
      }
    }
  }

  function request(url, priority = 'low') {
    if (disposed || cache.has(url) || active.has(url) || (failures.get(url) || 0) >= 3) return
    const image = new Image()
    image.decoding = 'async'
    if ('fetchPriority' in image) image.fetchPriority = priority
    active.set(url, { image, priority })

    image.onload = async () => {
      try {
        if (typeof image.decode === 'function') await image.decode()
      } catch {
        // onload is sufficient if decode fails or is not supported
      }
      const current = active.get(url)
      if (disposed || !current || current.image !== image) return
      active.delete(url)
      if (onDecode) onDecode(image)
      touchCache(url, image)
      evictIfNeeded()
      onLoad()
      pump()
    }

    image.onerror = () => {
      const current = active.get(url)
      if (disposed || !current || current.image !== image) return
      active.delete(url)
      failures.set(url, (failures.get(url) || 0) + 1)
      onLoad()
      pump()
    }

    image.src = url
  }

  function pump() {
    if (disposed || uniqueUrls.length === 0) return

    const center = getTargetUniqueIndex()
    const currentTargetUrl = urls[target] || urls[0]
    const order = buildLoadPriorityOrder(uniqueUrls, center, keyframeSet)

    for (let i = 0; i < order.length; i++) {
      if (active.size >= concurrency) return
      const url = order[i]
      if (!cache.has(url) && !active.has(url)) {
        const priority = url === currentTargetUrl || url === urls[0] ? 'high' : i < 12 ? 'auto' : 'low'
        request(url, priority)
      }
    }
  }

  // Start preloading immediately
  pump()

  return {
    reference() {
      return cache.get(urls[0]) || null
    },
    setTarget(index) {
      const next = Math.max(0, Math.min(urls.length - 1, index))
      if (next === target) return
      target = next
      cancelDistantLowPriority()
      pump()
    },
    nearest(index) {
      if (!urls.length) return null
      const clamped = Math.max(0, Math.min(urls.length - 1, index))
      const targetUrl = urls[clamped]
      if (cache.has(targetUrl)) {
        const image = cache.get(targetUrl)
        touchCache(targetUrl, image)
        return image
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
    totalUnique() {
      return uniqueUrls.length
    },
    failed() {
      return !cache.size && (failures.get(urls[0]) || 0) >= 3
    },
    dispose() {
      disposed = true
      active.forEach(({ image }) => {
        image.onload = null
        image.onerror = null
        image.src = ''
      })
      active.clear()
      cache.clear()
    },
  }
}
