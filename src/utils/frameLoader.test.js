import test from 'node:test'
import assert from 'node:assert/strict'
import { buildLoadPriorityOrder } from './frameLoader.js'

test('prioritizes target frame, opening frame, immediate neighbors, then keyframes', () => {
  const uniqueUrls = Array.from({ length: 20 }, (_, i) => `/hero/frames/frame_${i}.webp`)
  const keyframes = new Set([uniqueUrls[0], uniqueUrls[6], uniqueUrls[12], uniqueUrls[19]])
  const order = buildLoadPriorityOrder(uniqueUrls, 10, keyframes)

  assert.equal(order.length, 20)
  assert.equal(new Set(order).size, 20)
  assert.equal(order[0], uniqueUrls[10])
  assert.equal(order[1], uniqueUrls[0])
  assert.equal(order[2], uniqueUrls[11])
  assert.equal(order[3], uniqueUrls[9])
  // Keyframe 19 should be scheduled ahead of distant non-keyframe 18
  assert.ok(order.indexOf(uniqueUrls[19]) < order.indexOf(uniqueUrls[18]))
})

test('handles boundary target indices without duplicates or out-of-range entries', () => {
  const uniqueUrls = Array.from({ length: 5 }, (_, i) => `/hero/frames/frame_${i}.webp`)
  const order = buildLoadPriorityOrder(uniqueUrls, 0, new Set([uniqueUrls[0], uniqueUrls[4]]))
  assert.deepEqual(order, uniqueUrls)
})
