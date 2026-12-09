export function extractUniqueFrames(frames) {
  if (!Array.isArray(frames) || !frames.length) return []
  const unique = []
  const seen = new Set()
  for (const frame of frames) {
    if (frame?.image && !seen.has(frame.image)) {
      seen.add(frame.image)
      unique.push(frame)
    }
  }
  return unique
}

/**
 * Maps normalized hero scroll progress [0, 1] to a unique pose index [0, total - 1].
 * Keeps angular turning velocity steady across the 180-degree rotation (where poses
 * 0..33 are sampled at 2.5-frame intervals and poses 33..52 at 5-frame intervals)
 * and compresses the standing front tail (52..66) into a crisp eye-contact hold.
 */
export function mapProgressToPoseIndex(progress, total) {
  if (total <= 1) return 0
  const p = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0))
  const last = total - 1

  const pTurnMid = 0.44
  const pTurnEnd = 0.84
  const idxMid = last * 0.493
  const idxEnd = last * 0.776

  let poseFloat
  if (p <= pTurnMid) {
    poseFloat = (p / pTurnMid) * idxMid
  } else if (p <= pTurnEnd) {
    poseFloat = idxMid + ((p - pTurnMid) / (pTurnEnd - pTurnMid)) * (idxEnd - idxMid)
  } else {
    poseFloat = idxEnd + ((p - pTurnEnd) / (1 - pTurnEnd)) * (last - idxEnd)
  }

  return Math.max(0, Math.min(last, Math.round(poseFloat)))
}
