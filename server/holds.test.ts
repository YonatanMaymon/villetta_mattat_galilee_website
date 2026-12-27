import { describe, expect, it } from 'vitest'
import { DateHoldsObject, durableHolds, type HoldsNamespace } from '../worker/holds'
import { createMemoryHolds, HOLD_MS, type DateHolds } from './holds'

const GUEST = { name: 'Dana', phone: '052-1234567', email: 'dana@example.com', lang: 'he' as const, amount: 6600 }
const STAY = { ref: 'AAA', arrival: '2026-11-10', departure: '2026-11-13', cardId: 'lp-1', guest: GUEST }
const OTHER = { ...GUEST, name: 'Noa', phone: '054-7654321', email: 'noa@example.com' }
/** Another guest's stay, sharing the night of the 12th with STAY. */
const OTHER_STAY = { ...STAY, ref: 'BBB', arrival: '2026-11-12', departure: '2026-11-14', guest: OTHER }

/** The same rules, run against both stores. */
function behavesAsHolds(make: (now: () => number) => DateHolds) {
  it('blocks nobody: two guests may hold overlapping nights, and a hold may be renewed', async () => {
    let now = 0
    const holds = make(() => now)
    await holds.hold(STAY)
    await holds.hold(OTHER_STAY)
    await holds.hold(STAY)
    now = HOLD_MS + 1
    expect((await holds.takeExpired()).map((h) => h.ref).sort()).toEqual(['AAA', 'BBB'])
  })

  it('hands an expired hold over once, after 15 minutes, for the follow-up', async () => {
    let now = 0
    const holds = make(() => now)
    await holds.hold(STAY)
    expect(await holds.takeExpired()).toEqual([])

    now = HOLD_MS + 1
    expect((await holds.takeExpired()).map((h) => h.ref)).toEqual(['AAA'])
    expect(await holds.takeExpired()).toEqual([])
  })

  it.each([
    ['the same details', GUEST],
    ['another phone', { ...GUEST, phone: '03-5555555' }],
    ['another email, and the phone written differently', { ...GUEST, email: 'd@example.com', phone: '+972 52 123 4567' }],
    ['the email in capitals', { ...GUEST, email: 'Dana@Example.com', phone: '03-5555555' }],
  ])('keeps one hold per guest: starting over with %s replaces the first', async (_, guest) => {
    let now = 0
    const holds = make(() => now)
    await holds.hold(STAY)
    await holds.hold({ ...STAY, ref: 'CCC', guest })
    now = HOLD_MS + 1
    expect((await holds.takeExpired()).map((h) => h.ref)).toEqual(['CCC'])
  })

  it('does not take two guests for one because neither typed a real phone number', async () => {
    let now = 0
    const holds = make(() => now)
    await holds.hold({ ...STAY, guest: { ...GUEST, phone: '-----' } })
    await holds.hold({ ...OTHER_STAY, guest: { ...OTHER, phone: '.....' } })
    now = HOLD_MS + 1
    expect(await holds.takeExpired()).toHaveLength(2)
  })

  it('ends the other hold of a guest who booked, and nobody else\'s', async () => {
    let now = 0
    const holds = make(() => now)
    await holds.hold(STAY)
    await holds.hold(OTHER_STAY)
    await holds.release('an earlier attempt', GUEST)
    now = HOLD_MS + 1
    expect((await holds.takeExpired()).map((h) => h.ref)).toEqual(['BBB'])
  })

  it('does not report a released hold', async () => {
    let now = 0
    const holds = make(() => now)
    await holds.hold(STAY)
    await holds.release('AAA')
    now = HOLD_MS + 1
    expect(await holds.takeExpired()).toEqual([])
  })
}

describe('memory holds', () => behavesAsHolds((now) => createMemoryHolds(now)))

describe('Durable Object holds', () => {
  // The object reads the real clock, so this only checks it applies the same rules over its storage.
  const make = () => {
    const data = new Map<string, unknown>()
    const storage = {
      get: async <T,>(key: string) => data.get(key) as T | undefined,
      put: async <T,>(key: string, value: T) => {
        data.set(key, value)
      },
    }
    const object = new DateHoldsObject({ storage })
    const namespace: HoldsNamespace = { idFromName: (name) => name, get: () => object }
    return { holds: durableHolds(namespace), stored: () => (data.get('holds') as { ref: string }[]).map((h) => h.ref) }
  }

  it('keeps overlapping holds of two guests, and drops a released one', async () => {
    const { holds, stored } = make()
    await holds.hold(STAY)
    await holds.hold(OTHER_STAY)
    expect(stored()).toEqual(['AAA', 'BBB'])
    expect(await holds.takeExpired()).toEqual([])
    await holds.release('AAA')
    expect(stored()).toEqual(['BBB'])
  })

  it('keeps one hold per guest, and ends it when they book', async () => {
    const { holds, stored } = make()
    await holds.hold(OTHER_STAY)
    await holds.hold(STAY)
    await holds.hold({ ...STAY, ref: 'CCC' })
    expect(stored()).toEqual(['BBB', 'CCC'])
    await holds.release('AAA', GUEST)
    expect(stored()).toEqual(['BBB'])
  })
})
