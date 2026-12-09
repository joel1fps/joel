import test from 'node:test'
import assert from 'node:assert/strict'
import { extractUniqueFrames, mapProgressToPoseIndex } from './heroSequence.js'

test('extractUniqueFrames removes duplicate frame images while preserving order', () => {
  const input = [
    { frame: 1, image: 'frames/a.webp' },
    { frame: 2, image: 'frames/a.webp' },
    { frame: 3, image: 'frames/b.webp' },
    { frame: 4, image: 'frames/c.webp' },
    { frame: 5, image: 'frames/c.webp' },
  ]
  assert.deepEqual(
    extractUniqueFrames(input).map(f => f.image),
    ['frames/a.webp', 'frames/b.webp', 'frames/c.webp'],
  )
})

test('mapProgressToPoseIndex is monotonic and spans full pose range', () => {
  const total = 67
  assert.equal(mapProgressToPoseIndex(0, total), 0)
  assert.equal(mapProgressToPoseIndex(1, total), 66)
  assert.equal(mapProgressToPoseIndex(-0.5, total), 0)
  assert.equal(mapProgressToPoseIndex(1.5, total), 66)

  let prev = -1
  for (let i = 0; i <= 200; i++) {
    const idx = mapProgressToPoseIndex(i / 200, total)
    assert.ok(idx >= prev, `expected monotonic index at step ${i}: ${idx} >= ${prev}`)
    prev = idx
  }
  // Mid-scroll reaches side profile smoothly and 84% reaches full front pose
  assert.ok(mapProgressToPoseIndex(0.44, total) >= 32 && mapProgressToPoseIndex(0.44, total) <= 34)
  assert.ok(mapProgressToPoseIndex(0.84, total) >= 50 && mapProgressToPoseIndex(0.84, total) <= 53)
})
