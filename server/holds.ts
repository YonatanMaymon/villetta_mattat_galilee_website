import type { IsoDate } from '../shared/dates'
import type { Lang } from '../shared/reservation'

/**
 * A note that a guest opened Cardcom's card page, kept for 15 minutes. It blocks nothing: the nights stay
 * free on the website's calendar, so a guest who goes back, changes dates or closes the dialog can pick
 * them again at once. (An earlier version blocked them, which locked guests out of their own dates.) Two
 * guests can therefore type a card for the same nights; Smoobu is checked again, uncached, before the
 * reservation is made, and refuses overlapping nights, so the second one is told the dates were taken.
 *
 * A note that runs out without being released means the guest never finished: it is collected by
 * `takeExpired` (every minute) so the owner can be told and call them. A guest has one note at a time, so
 * one who refreshes the page and starts over is not reported as having left.
 */
export const HOLD_MS = 15 * 60_000
/** Expired holds nobody collected (no scheduled job running) are dropped after this long. */
const KEEP_EXPIRED_MS = 24 * 60 * 60_000

export interface Stay {
  /** The booking reference the hold belongs to. */
  ref: string
  arrival: IsoDate
  departure: IsoDate
}

/** Who is booking, kept until the hold ends so the owner can call a guest who did not finish. */
export interface HoldGuest {
  name: string
  phone: string
  email: string
  lang: Lang
  amount: number
}

/** What tells one guest from another. */
export type GuestContact = Pick<HoldGuest, 'phone' | 'email'>

export interface HoldRequest extends Stay {
  /** Cardcom's card page, to ask at expiry whether a card was saved after all. */
  cardId: string
  guest: HoldGuest
}

export interface Hold extends HoldRequest {
  expires: number
}

export interface DateHolds {
  /** Notes the stay for 15 minutes, in place of this guest's earlier note. Other guests are not affected. */
  hold(request: HoldRequest): Promise<void>
  /**
   * Ends a hold that did its job (booked, refused, or replaced by a retry). It is not reported. With `guest`,
   * ends that guest's other hold too: they booked, so an attempt left open in another tab is no news.
   */
  release(ref: string, guest?: GuestContact): Promise<void>
  /** Removes and returns the holds that ran out without being released. */
  takeExpired(): Promise<Hold[]>
}

const live = (h: Hold, now: number) => h.expires > now

/** The last nine digits, so 052-1234567 and +972 52-123-4567 count as the same phone. */
const phoneDigits = (phone: string) => phone.replace(/\D/g, '').slice(-9)

/** The same email or the same phone: a guest starting over may retype one of them differently. */
function sameGuest(a: GuestContact, b: GuestContact): boolean {
  const email = a.email.trim().toLowerCase()
  const phone = phoneDigits(a.phone)
  // Too few digits is no real phone number, and must not match someone else's typo.
  return (
    (email !== '' && email === b.email.trim().toLowerCase()) || (phone.length >= 7 && phone === phoneDigits(b.phone))
  )
}

/** The holds without `ref`'s, and without any of `guest`'s when given. */
export function dropHolds(holds: Hold[], ref: string, guest?: GuestContact): Hold[] {
  return holds.filter((h) => h.ref !== ref && !(guest && sameGuest(h.guest, guest)))
}

/**
 * The holds with `request` added, replacing the same guest's earlier one. Different guests' holds may
 * overlap: a hold never blocks anyone. Expired holds stay in the list until `takeExpired` collects them.
 */
export function addHold(holds: Hold[], request: HoldRequest, now: number): Hold[] {
  const others = dropHolds(holds, request.ref, request.guest).filter((h) => h.expires > now - KEEP_EXPIRED_MS)
  return [...others, { ...request, expires: now + HOLD_MS }]
}

/** Splits the holds into those that ran out and those still running. */
export function splitExpired(holds: Hold[], now: number): { expired: Hold[]; kept: Hold[] } {
  return { expired: holds.filter((h) => !live(h, now)), kept: holds.filter((h) => live(h, now)) }
}

/**
 * Holds in this process's memory: right for the Node server, which is one process. A Worker runs as many
 * instances, so it keeps them in a Durable Object instead (worker/holds.ts).
 */
export function createMemoryHolds(now: () => number = Date.now): DateHolds {
  let holds: Hold[] = []
  return {
    async hold(request) {
      holds = addHold(holds, request, now())
    },
    async release(ref, guest) {
      holds = dropHolds(holds, ref, guest)
    },
    async takeExpired() {
      const { expired, kept } = splitExpired(holds, now())
      holds = kept
      return expired
    },
  }
}
