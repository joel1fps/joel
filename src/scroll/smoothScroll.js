import Lenis from 'lenis'

let instance = null
const listeners = new Set()

const easeOutQuart = t => 1 - Math.pow(1 - t, 4)

export function initSmoothScroll() {
  if (typeof window === 'undefined') return null
  if (instance) return instance

  instance = new Lenis({
    lerp: 0.088,
    wheelMultiplier: 0.92,
    touchMultiplier: 1.35,
    smoothWheel: true,
    autoRaf: true,
    autoToggle: true,
    allowNestedScroll: true,
    anchors: {
      offset: -96,
      duration: 1.15,
      easing: easeOutQuart,
    },
  })

  instance.on('scroll', lenis => {
    listeners.forEach(listener => listener(lenis))
  })

  return instance
}

export function destroySmoothScroll() {
  if (!instance) return
  instance.destroy()
  instance = null
}

export function getLenis() {
  return instance
}

export function subscribeSmoothScroll(callback) {
  listeners.add(callback)
  return () => {
    listeners.delete(callback)
  }
}

export function smoothScrollTo(target, options = {}) {
  if (instance) {
    instance.scrollTo(target, {
      duration: 1.35,
      easing: easeOutQuart,
      ...options,
    })
    return
  }
  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: 'smooth' })
  } else if (typeof target === 'string') {
    document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' })
  } else if (target instanceof HTMLElement) {
    target.scrollIntoView({ behavior: 'smooth' })
  }
}
