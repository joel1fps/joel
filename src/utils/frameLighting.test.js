import test from 'node:test'
import assert from 'node:assert/strict'
import { exposureCorrection } from './frameLighting.js'

test('normalizes mild exposure differences toward the reference', () => {
  assert.equal(exposureCorrection(220, 220), 1)
  assert.ok(Math.abs(210 * exposureCorrection(220, 210) - 220) < 1e-8)
  assert.ok(Math.abs(230 * exposureCorrection(220, 230) - 220) < 1e-8)
})
test('limits corrections and safely handles invalid samples', () => {
  assert.equal(exposureCorrection(220, 100), 1.08)
  assert.equal(exposureCorrection(100, 220), 0.92)
  assert.equal(exposureCorrection(220, 0), 1)
  assert.equal(exposureCorrection(NaN, 220), 1)
})
