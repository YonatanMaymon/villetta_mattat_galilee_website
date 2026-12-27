import { lazy, Suspense, useEffect, useState, type FormEvent, type ReactNode } from 'react'
import Modal from './Modal'
import StepIndicator from './StepIndicator'
import Turnstile, { turnstileEnabled } from './Turnstile'
import { PHONE_DISPLAY, PHONE_HREF } from '../data/content'
import { useAvailability } from '../hooks/useAvailability'
import { useQuote } from '../hooks/useQuote'
import { useLanguage } from '../i18n/LanguageContext'
import { ApiRequestError, completeCardBooking, submitBooking } from '../lib/api'
import { EMPTY_SELECTION, nightsBetween, type Selection } from '../../shared/dates'
import { TURNSTILE_ACTION, type Lang } from '../../shared/reservation'

// The calendar and its stylesheet are only fetched once someone opens the dialog.
const DateRangePicker = lazy(() => import('./DateRangePicker'))

interface BookingModalProps {
  open: boolean
  onClose: () => void
}


const inputClass =
  'w-full border border-neutral-300 bg-white px-4 py-3 text-base outline-none focus:border-black'
const primaryButtonClass =
  'cursor-pointer bg-black px-6 py-3 text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60'
const backButtonClass =
  'cursor-pointer border border-black px-6 py-3 transition hover:bg-black hover:text-white'

type Step = 1 | 2 | 3 | 4
type FormError =
  | 'datesTaken'
  | 'rateLimited'
  | 'sendFailed'
  | 'calendarError'
  | 'bookingUnavailable'
  | 'botCheckFailed'
  | 'cardNotSaved'

interface Guest {
  name: string
  email: string
  phone: string
}

const EMPTY_GUEST: Guest = { name: '', email: '', phone: '' }

function formatDay(iso: string, lang: Lang): string {
  return new Intl.DateTimeFormat(lang === 'he' ? 'he-IL' : 'en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(new Date(`${iso}T00:00:00Z`))
}

/** Maps a server error code onto the message the guest sees. */
function errorFor(error: unknown): FormError {
  if (!(error instanceof ApiRequestError)) return 'sendFailed'
  switch (error.code) {
    case 'dates_unavailable':
      return 'datesTaken'
    case 'rate_limited':
      return 'rateLimited'
    case 'bot_check_failed':
      return 'botCheckFailed'
    case 'calendar_unavailable':
      return 'calendarError'
    case 'booking_unavailable':
      return 'bookingUnavailable'
    case 'card_not_saved':
      return 'cardNotSaved'
    default:
      return 'sendFailed'
  }
}

/**
 * Booking in three screens: pick the dates, leave your details, confirm; plus Cardcom's card page when it
 * is set up. The reservation reaches Smoobu once the card is saved (or on confirm, without Cardcom).
 * Nothing is charged.
 */
export default function BookingModal({ open, onClose }: BookingModalProps) {
  const {
    t,
    lang,
    dir,
    localize,
    data: {
      content: { BOOKING },
    },
  } = useLanguage()

  const [step, setStep] = useState<Step>(1)
  const [selection, setSelection] = useState<Selection>(EMPTY_SELECTION)
  const [guest, setGuest] = useState<Guest>(EMPTY_GUEST)
  const [website, setWebsite] = useState('')
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null)
  // A token is spent the moment the server checks it, so every failed attempt needs a new widget.
  const [attempt, setAttempt] = useState(0)
  const [error, setError] = useState<FormError | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null)
  // Step 4: Cardcom's card page is showing. Nothing is booked until the card is saved.
  const [card, setCard] = useState<{ id: string; url: string } | null>(null)
  // While the card page is open the server keeps a note of it (it blocks no dates), so the owner hears of a
  // guest who leaves without a card. A retry (or reopening the dialog) sends this back to drop the earlier
  // note, since the guest is still here; it is deliberately kept when the dialog closes.
  const [heldRef, setHeldRef] = useState<string | undefined>(undefined)

  const availability = useAvailability(open)
  const ready = availability.status === 'ready'
  const canBook = ready && availability.canBook
  const takesCard = ready && availability.takesCard
  const quote = useQuote(selection.arrival, selection.departure, open && canBook)

  // A complete stay: both ends chosen. Narrowing it here keeps the rest of the component free of checks.
  const stay =
    selection.arrival && selection.departure
      ? { arrival: selection.arrival, departure: selection.departure }
      : null
  const nights = stay ? nightsBetween(stay.arrival, stay.departure) : 0

  const handleClose = () => {
    onClose()
    // Reopening starts a fresh booking rather than resuming a half-filled one.
    setStep(1)
    setSelection(EMPTY_SELECTION)
    setGuest(EMPTY_GUEST)
    setWebsite('')
    setAcceptedTerms(false)
    setTurnstileToken(null)
    setError(null)
    setSubmitting(false)
    setConfirmedRef(null)
    setCard(null)
  }

  const goToDates = () => {
    setStep(1)
    availability.reload()
  }

  /** Back to the confirm screen (or the calendar, if the dates were taken) with a fresh bot check. */
  const handleFailure = (caught: unknown) => {
    const code = errorFor(caught)
    setError(code)
    setCard(null)
    setTurnstileToken(null)
    setAttempt((n) => n + 1)
    // Someone else took the dates while this guest was filling in the form: send them back to choose again.
    if (code === 'datesTaken') goToDates()
    else setStep(3)
  }

  // Cardcom's iframe ends on our /api/payment/return page, which reports back here. Whichever way it ended,
  // only the server can tell: it reads the outcome from Cardcom itself and makes the reservation (Cardcom's
  // webhook may beat it to that).
  useEffect(() => {
    if (!card) return
    const onMessage = (event: MessageEvent) => {
      const data = event.data as { source?: unknown } | null
      if (event.origin !== window.location.origin || data?.source !== 'cardcom') return
      setSubmitting(true)
      completeCardBooking(card.id)
        .then((booking) => setConfirmedRef(booking.ref))
        .catch(handleFailure)
        .finally(() => setSubmitting(false))
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [card])

  const handleConfirm = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    // The checkbox is `required`, so the browser stops the form first; this keeps the type honest.
    if (!stay || !acceptedTerms || submitting) return

    setSubmitting(true)
    setError(null)
    try {
      const booking = await submitBooking({
        name: guest.name,
        email: guest.email,
        phone: guest.phone,
        arrival: stay.arrival,
        departure: stay.departure,
        lang,
        website,
        acceptedTerms,
        turnstileToken: turnstileToken ?? undefined,
        heldRef,
      })
      if (booking.card) {
        setHeldRef(booking.ref)
        setCard(booking.card)
        setStep(4)
      } else {
        setConfirmedRef(booking.ref)
      }
    } catch (caught) {
      handleFailure(caught)
    } finally {
      setSubmitting(false)
    }
  }

  const priceLine =
    quote.status === 'ready' ? t.money(quote.amount) : quote.status === 'loading' ? t.loadingPrice : null

  return (
    <Modal open={open} onClose={handleClose} label={BOOKING.title} className="max-w-lg bg-linen-texture p-6 sm:p-8">
      <h2 className="mb-4 text-center text-3xl font-light">{BOOKING.title}</h2>

      {confirmedRef ? (
        <div className="py-8 text-center">
          <p className="text-lg">{t.bookingReceived}</p>
          <p className="mt-4 text-[15px] leading-6 text-neutral-700">{t.bookingConfirmedNote}</p>
          <p className="mt-6 text-[15px]">
            {t.bookingRef}: <bdi className="font-medium">{confirmedRef}</bdi>
          </p>
        </div>
      ) : (
        <>
          <StepIndicator total={takesCard ? 4 : 3} current={step} />

          {availability.status === 'error' ? (
            <CalendarDown onRetry={availability.reload} />
          ) : (
            <>
              {step === 1 && (
                <section>
                  <div className="border border-neutral-300 bg-white p-3">
                    {ready ? (
                      <Suspense fallback={<Loading text={t.loadingCalendar} />}>
                        <DateRangePicker busy={availability.busy} value={selection} onChange={setSelection} />
                      </Suspense>
                    ) : (
                      <Loading text={t.loadingCalendar} />
                    )}
                  </div>

                  <div className="mt-3 flex min-h-8 flex-wrap items-center justify-between gap-2 text-sm">
                    {selection.arrival ? (
                      <>
                        <p aria-live="polite">
                          {t.arrival}: <strong>{formatDay(selection.arrival, lang)}</strong>
                          {selection.departure && (
                            <>
                              {' · '}
                              {t.departure}: <strong>{formatDay(selection.departure, lang)}</strong>
                              {' · '}
                              {t.nightsN(nights)}
                            </>
                          )}
                        </p>
                        <button
                          type="button"
                          onClick={() => setSelection(EMPTY_SELECTION)}
                          className="cursor-pointer underline"
                        >
                          {t.clearDates}
                        </button>
                      </>
                    ) : (
                      <p className="text-neutral-600">{t.selectDates}</p>
                    )}
                  </div>

                  {stay && priceLine && (
                    <p className="mt-2 text-center text-lg">
                      {t.total}: <strong>{priceLine}</strong>
                    </p>
                  )}

                  {ready && !canBook ? (
                    <CallToBook note={t.bookingByPhone} callLabel={t.callUs} />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      disabled={!stay || !ready}
                      className={`mt-5 w-full ${primaryButtonClass}`}
                    >
                      {t.reserveNow}
                    </button>
                  )}
                </section>
              )}

              {step === 2 && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    setStep(3)
                  }}
                  className="flex flex-col gap-3"
                >
                  <p className="text-[15px] text-neutral-700">{t.guestDetails}</p>
                  <input
                    className={inputClass}
                    name="name"
                    type="text"
                    // The button that led here is gone; without this, focus would drop out of the dialog.
                    autoFocus
                    autoComplete="name"
                    placeholder={`${t.fullName}*`}
                    aria-label={t.fullName}
                    required
                    value={guest.name}
                    onChange={(e) => setGuest({ ...guest, name: e.target.value })}
                  />
                  <input
                    className={inputClass}
                    name="email"
                    type="email"
                    autoComplete="email"
                    dir="ltr"
                    placeholder={`${t.email}*`}
                    aria-label={t.email}
                    required
                    value={guest.email}
                    onChange={(e) => setGuest({ ...guest, email: e.target.value })}
                  />
                  <input
                    className={inputClass}
                    name="tel"
                    type="tel"
                    autoComplete="tel"
                    dir={dir}
                    placeholder={`${t.phone}*`}
                    aria-label={t.phone}
                    required
                    value={guest.phone}
                    onChange={(e) => setGuest({ ...guest, phone: e.target.value })}
                  />

                  {/* Honeypot: invisible to people, tempting to bots. */}
                  <input
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    className="absolute -left-[9999px] h-0 w-0 opacity-0"
                  />

                  <p className="text-[13px] leading-5 text-neutral-700">
                    {t.bookingPrivacy}{' '}
                    {/* A new tab, so reading it doesn't lose the booking in progress. */}
                    <a href={localize('/privacy')} target="_blank" rel="noopener" className="cursor-pointer underline">
                      {t.privacyMore}
                    </a>
                  </p>

                  <Actions onBack={() => setStep(1)} backLabel={t.back} submitLabel={t.continue} />
                </form>
              )}

              {/* Only reachable once both dates are chosen, so the summary can rely on `stay`. */}
              {step === 3 && stay && (
                <form onSubmit={handleConfirm} className="flex flex-col gap-4">
                  <dl className="divide-y divide-neutral-300 border border-neutral-300 bg-white px-4">
                    <Row label={t.arrival} value={formatDay(stay.arrival, lang)} />
                    <Row label={t.departure} value={formatDay(stay.departure, lang)} />
                    <Row label={t.nights} value={t.nightsN(nights)} />
                    {quote.status === 'ready' && <Row label={t.total} value={t.money(quote.amount)} />}
                    <Row label={t.fullName} value={guest.name} />
                    <Row label={t.phone} value={<bdi>{guest.phone}</bdi>} />
                    <Row label={t.email} value={<bdi>{guest.email}</bdi>} />
                  </dl>

                  <p className="text-[13px] leading-5 text-neutral-700">{BOOKING.terms}</p>
                  <p className="border-s-2 border-brown ps-3 text-[13px] leading-5 text-neutral-800">
                    {takesCard ? t.cardDepositNote : t.securityDepositNote}
                  </p>

                  <label className="flex cursor-pointer items-start gap-3 text-[14px] leading-5">
                    <input
                      type="checkbox"
                      required
                      checked={acceptedTerms}
                      onChange={(e) => setAcceptedTerms(e.target.checked)}
                      className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-brown"
                    />
                    <span>
                      {t.acceptTerms}{' '}
                      {/* A new tab, so reading it doesn't lose the booking in progress. */}
                      <a href={localize('/terms')} target="_blank" rel="noopener" className="cursor-pointer underline">
                        {t.termsLink}
                      </a>
                    </span>
                  </label>

                  {/* Renders nothing when Turnstile is not configured; the API skips the check to match. */}
                  <Turnstile key={attempt} action={TURNSTILE_ACTION} onToken={setTurnstileToken} />

                  <Actions
                    onBack={() => setStep(2)}
                    backLabel={t.back}
                    submitLabel={submitting ? t.sending : takesCard ? t.continueToCard : t.confirmBooking}
                    // Wait for the bot check, or the booking would be refused for a missing token.
                    disabled={submitting || (turnstileEnabled && !turnstileToken)}
                  />
                </form>
              )}

              {/* The card page is tied to the details already sent, so there is no way back: card, or close. */}
              {step === 4 && card && (
                <section>
                  {submitting ? (
                    <Loading text={t.confirmingBooking} />
                  ) : (
                    <>
                      <p className="mb-3 text-[15px] leading-6 text-neutral-700">{t.cardStepNote}</p>
                      {/* Cardcom's own page: the card number never passes through this site. */}
                      <iframe
                        src={card.url}
                        title={t.cardFrameTitle}
                        allow="payment"
                        className="block h-[40rem] w-full border border-neutral-300 bg-white"
                      />
                    </>
                  )}
                </section>
              )}

              {error && (
                <p role="alert" className="mt-4 text-center text-red-700">
                  {t[error]}
                </p>
              )}
            </>
          )}
        </>
      )}
    </Modal>
  )
}

function Loading({ text }: { text: string }) {
  return <p className="py-16 text-center text-neutral-600">{text}</p>
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2.5 text-[15px]">
      <dt className="text-neutral-600">{label}</dt>
      <dd className="text-end font-medium">{value}</dd>
    </div>
  )
}

function Actions({
  onBack,
  backLabel,
  submitLabel,
  disabled,
}: {
  onBack: () => void
  backLabel: string
  submitLabel: string
  disabled?: boolean
}) {
  return (
    <div className="mt-1 flex gap-3">
      <button type="button" onClick={onBack} className={backButtonClass}>
        {backLabel}
      </button>
      <button type="submit" disabled={disabled} className={`flex-1 ${primaryButtonClass}`}>
        {submitLabel}
      </button>
    </div>
  )
}

/** The Smoobu calendar could not be read: offer a retry, and the phone as the way through. */
function CalendarDown({ onRetry }: { onRetry: () => void }) {
  const { t } = useLanguage()
  return (
    <div className="py-8 text-center">
      <p className="text-lg">{t.calendarError}</p>
      <p className="mt-2 text-[15px] leading-6 text-neutral-700">{t.calendarErrorHelp}</p>
      <div className="mt-6 flex flex-col items-center gap-3">
        <button type="button" onClick={onRetry} className={backButtonClass}>
          {t.retry}
        </button>
        <a href={PHONE_HREF} className={primaryButtonClass}>
          {t.callUs} <bdi>{PHONE_DISPLAY}</bdi>
        </a>
      </div>
    </div>
  )
}

/** Availability is readable but the Smoobu API is not configured, so nothing can be booked online yet. */
function CallToBook({ note, callLabel }: { note: string; callLabel: string }) {
  return (
    <div className="mt-5 text-center">
      <p className="text-[15px] leading-6 text-neutral-700">{note}</p>
      <a href={PHONE_HREF} className={`mt-3 inline-block ${primaryButtonClass}`}>
        {callLabel} <bdi>{PHONE_DISPLAY}</bdi>
      </a>
    </div>
  )
}
