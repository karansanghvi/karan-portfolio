/**
 * Warm-up window: Monday–Friday, 08:00 ≤ time < 20:00 US Pacific, with
 * daylight saving handled. Times below are given in UTC.
 * Run: npm test
 */
import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { inWarmWindow, scheduleEnabled } from './window.ts'

const at = (iso: string) => inWarmWindow(new Date(iso))

describe('inWarmWindow', () => {
  test('weekday inside the window (winter, PST = UTC-8)', () => {
    assert.equal(at('2026-12-16T16:00:00Z'), true) // Wed 08:00 PST
    assert.equal(at('2026-12-16T20:30:00Z'), true) // Wed 12:30 PST
    assert.equal(at('2026-12-17T03:59:00Z'), true) // Wed 19:59 PST
  })

  test('weekday outside the window (winter)', () => {
    assert.equal(at('2026-12-16T15:59:00Z'), false) // Wed 07:59 PST
    assert.equal(at('2026-12-17T04:00:00Z'), false) // Wed 20:00 PST
    assert.equal(at('2026-12-16T10:00:00Z'), false) // Wed 02:00 PST
  })

  test('summer (PDT = UTC-7) shifts the UTC hours', () => {
    assert.equal(at('2027-07-14T15:00:00Z'), true) // Wed 08:00 PDT
    assert.equal(at('2027-07-14T14:59:00Z'), false) // Wed 07:59 PDT
    assert.equal(at('2027-07-15T02:59:00Z'), true) // Wed 19:59 PDT
    assert.equal(at('2027-07-15T03:00:00Z'), false) // Wed 20:00 PDT
  })

  test('weekends are outside, all day', () => {
    assert.equal(at('2026-12-19T20:00:00Z'), false) // Sat 12:00 PST
    assert.equal(at('2026-12-20T20:00:00Z'), false) // Sun 12:00 PST
  })

  test('the Pacific weekday counts, not the UTC one', () => {
    assert.equal(at('2026-12-19T03:55:00Z'), true) // Fri 19:55 PST (Sat in UTC)
    assert.equal(at('2026-12-21T15:55:00Z'), false) // Mon 07:55 PST (Mon in UTC)
    assert.equal(at('2026-12-21T05:00:00Z'), false) // Sun 21:00 PST (Mon in UTC)
  })

  test('spring forward (Sun 14 Mar 2027) and the Monday after', () => {
    assert.equal(at('2027-03-12T16:00:00Z'), true) // Fri 12 Mar 08:00 PST
    assert.equal(at('2027-03-12T15:00:00Z'), false) // Fri 12 Mar 07:00 PST
    assert.equal(at('2027-03-14T18:00:00Z'), false) // Sun 14 Mar, weekend
    assert.equal(at('2027-03-15T15:00:00Z'), true) // Mon 15 Mar 08:00 PDT
    assert.equal(at('2027-03-16T03:00:00Z'), false) // Mon 15 Mar 20:00 PDT
  })

  test('fall back (Sun 7 Nov 2027) and the Monday after', () => {
    assert.equal(at('2027-11-05T15:00:00Z'), true) // Fri 5 Nov 08:00 PDT
    assert.equal(at('2027-11-07T17:00:00Z'), false) // Sun 7 Nov, weekend
    assert.equal(at('2027-11-08T15:00:00Z'), false) // Mon 8 Nov 07:00 PST
    assert.equal(at('2027-11-08T16:00:00Z'), true) // Mon 8 Nov 08:00 PST
    assert.equal(at('2027-11-09T03:59:00Z'), true) // Mon 8 Nov 19:59 PST
  })
})

describe('scheduleEnabled', () => {
  test('on by default and for anything but "false"', () => {
    assert.equal(scheduleEnabled(undefined), true)
    assert.equal(scheduleEnabled(''), true)
    assert.equal(scheduleEnabled('true'), true)
    assert.equal(scheduleEnabled('false'), false)
    assert.equal(scheduleEnabled(' FALSE '), false)
  })
})
