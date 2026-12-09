export function exposureCorrection(reference, current) {
  if (!Number.isFinite(reference) || !Number.isFinite(current) || current <= 0) return 1
  return Math.max(0.92, Math.min(1.08, reference / current))
}

export function createFrameLighting() {
  const samples = new WeakMap()
  const probe = document.createElement('canvas')
  probe.width = 64
  probe.height = 36
  const context = probe.getContext('2d', { willReadFrequently: true })

  function measure(image) {
    if (samples.has(image)) return samples.get(image)
    context.drawImage(image, 0, 0, probe.width, probe.height)
    const { data } = context.getImageData(0, 0, probe.width, probe.height)
    const values = []
    // Fixed background margins, excluding the central moving person. A whole
    // image average would change as the black shirt turns and cause pumping.
    for (let y = 2; y < 15; y++) {
      for (const start of [2, 56]) {
        for (let x = start; x < start + 6; x++) {
          const i = (y * probe.width + x) * 4
          values.push(0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2])
        }
      }
    }
    values.sort((a, b) => a - b)
    const median = (values[77] + values[78]) / 2
    samples.set(image, median)
    return median
  }

  return {
    warm(image) {
      if (!image) return
      try { measure(image) } catch { /* Ignore probe failures. */ }
    },
    correction(image, reference) {
      if (!reference) return 1
      // Failure to sample must never prevent rendering the original frame.
      try { return exposureCorrection(measure(reference), measure(image)) }
      catch { return 1 }
    },
  }
}
