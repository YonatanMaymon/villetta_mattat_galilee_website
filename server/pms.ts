import type { IsoDate } from '../shared/dates'

/**
 * The property-management system (Smoobu) as the booking flow sees it. The real client is in
 * ./smoobu.ts; ./fakes.ts has an in-memory one for local development and tests.
 */

/** Smoobu answered, and refused (for example the dates are no longer free). Do not retry. */
export class PmsRejectedError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'PmsRejectedError'
  }
}

/** Smoobu could not be reached or answered with a server error. Safe to retry later. */
export class PmsUnavailableError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'PmsUnavailableError'
  }
}

export type Quote =
  | { available: true; amount: number; currency: string }
  | { available: false; reason: 'dates_unavailable' | 'stay_rules' }

export interface NewReservation {
  /** Our booking reference; stored in the reservation's notes so a duplicate submit can find it again. */
  ref: string
  arrival: IsoDate
  departure: IsoDate
  name: string
  email: string
  phone: string
  message?: string
  lang: 'he' | 'en'
  /** The price Smoobu quoted for the stay, in shekels. Nothing has been charged. */
  amount: number
}

/** Smoobu's channel ids for the guests the site asks for a review: Smoobu's own list of channels. */
export const CHANNEL = {
  /** Entered in Smoobu by hand: phone and WhatsApp bookings. */
  direct: 13,
  /** "Homepage": where createReservation's bookings land, since it sends no channel. */
  website: 70,
} as const

/** A stay that has ended, as listDepartures returns it. Cancelled stays and owner blocks are left out. */
export interface Departure {
  id: string
  departure: IsoDate
  /** Smoobu's channel id (see CHANNEL): Airbnb, Booking.com and the rest have their own ids. */
  channelId: number
  name: string
  /** Empty when Smoobu has none, or when the API key lacks its "Guest Data (PII)" permission. */
  email: string
  lang: 'he' | 'en'
}

export interface PropertyManagement {
  /** Nights that cannot be booked, from `from` up to and including `until`. */
  getBusyNights(range: { from: IsoDate; until: IsoDate }): Promise<Set<IsoDate>>
  quote(arrival: IsoDate, departure: IsoDate): Promise<Quote>
  /** Creates the reservation, with our reference in its notes. Returns its id. */
  createReservation(reservation: NewReservation): Promise<string>
  /** Looks for a reservation we created earlier (same `ref`), so a double submit never duplicates it. */
  findByReference(ref: string, arrival: IsoDate): Promise<string | null>
  /** Stays whose departure falls from `from` up to and including `until`, from every channel. */
  listDepartures(range: { from: IsoDate; until: IsoDate }): Promise<Departure[]>
}
