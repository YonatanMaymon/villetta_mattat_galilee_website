# Villetta: project notes

Marketing site and online booking for a villa (Villetta Mattat Galilee). Hebrew-first (RTL), English under
`/en`. Guests pick free dates in a popup and leave a credit card as a deposit; once the card is saved, the
reservation lands in the owner's (Sharon's) Smoobu calendar.

## Commands

- `npm run dev`: site (Vite, :5173) and API (Node, :8787) together; Vite proxies `/api`.
- `npm run dev:api` / `npm start`: API only. With no Smoobu credentials it serves an in-memory DEMO calendar.
- `npm run dev:worker`: build, then `wrangler dev`. Site and API on one origin, like production. Reads `.dev.vars`.
- `npm run check:live`: read-only check of the real Smoobu / iCal / Resend credentials. Run it after any change
  to `server/smoobu.ts`. `-- --email you@example.com` sends one test email.
- `npm test` (vitest), `npm run typecheck`, `npm run build` (tsc, client, SSR, prerender), `npm run deploy`.
- `npm run dev` and `npm run build` first run `scripts/images.mjs` (predev/prebuild), which resizes the
  photos. The first run on a fresh clone takes about two minutes; after that it only handles new or changed
  photos.

## Architecture

- **Frontend:** Vite, React 19, strict TypeScript, Tailwind v4 (tokens in `@theme` in `src/index.css`),
  react-router 7. `scripts/prerender.mjs` writes one static HTML file per page per language, plus sitemap,
  robots and 404. Adding an entry to `NAV_LINKS` (the menu) or `FOOTER_LINKS` (footer only) adds a
  prerendered page automatically. Also give it a `PAGE_SEO` entry and a `pageCopy` case in `src/seo/meta.ts`.
- **Photos:** `scripts/images.mjs` writes AVIF and WebP copies (480/960/1600 px) of each photo in
  `public/assets/` into `public/assets/img/`, plus the manifest `src/generated/images.json`. Both are
  git-ignored. Show photos with `<Picture sizes=...>` (`src/components/Picture.tsx`), not `<img>`; places
  that take one URL (a CSS background, a video poster) use `largestWebp()` (`src/lib/images.ts`).
  `public/assets/` is the only image folder. The prerender step fails without the manifest, and writes
  `dist/_headers` so browsers cache `/assets/img/*` for a year (each name carries a hash of its original).
- **i18n:** language comes from the URL (`src/i18n/paths.ts`). Page copy lives in `src/data/*.ts` (Hebrew,
  the source of truth) and `src/data/en/*.ts` (English overlays). UI labels live in `src/i18n/strings.ts`,
  where `en: Strings` is compile-checked against `he`. Components hold no copy: add every string in both
  languages.
- **SEO:** each page's Google title and description live in `src/data/seo.ts` (and `en/seo.ts`), written
  with the words people search for (צימר זוגי, ג'קוזי, סאונה, גליל); the page headings are separate.
  `src/seo/meta.ts` builds the head tags, plus JSON-LD on the home pages: `LodgingBusiness`, from the
  contact, price and social data, and on `/` only `WebSite`, which gives Google the site name. Every other
  page gets a `BreadcrumbList` (home > page, from the menu labels), and `/faq` also a `FAQPage` built from
  `FAQ_ITEMS` (`src/data/faq.ts`), the same answers the page shows. The sitemap's `<lastmod>` comes from the
  last commit touching each page's data file (`PAGE_SOURCES` in `scripts/prerender.mjs`). Never mark up
  the site's own testimonials as ratings: Google treats reviews a business publishes about itself as spam.
- **Booking API:** `server/` (Hono, runtime-agnostic) with two entries: `server/index.ts` (Node, local) and
  `worker/index.ts` (Cloudflare Worker: `/api/*` here, everything else served from `dist/` as static assets).
  Routes: `GET /api/availability`, `GET /api/quote`, `POST /api/booking`, `POST /api/booking/card`,
  `POST /api/contact`,
  `GET /api/payment/return`, `POST /api/payment/webhook`. `shared/` holds
  code used by both browser and server.
- **No database.** Smoobu is the only source of truth. Availability is cached 10 minutes in memory, cleared
  after a booking; `POST /api/booking` re-checks uncached. The one other piece of state is the date holds.
- **Date holds** (`server/holds.ts`): a 15-minute note that a guest opened the card page. **A hold blocks no
  nights** (decided 2026-12-27: blocking locked guests who went back, changed dates or closed the dialog out
  of their own dates). Two guests may type a card for the same nights; whoever's card is saved first is
  booked, and the other gets the "dates taken" emails (see the booking flow). Protection against a double
  booking is the uncached Smoobu check in `reserveForCard` plus Smoobu refusing overlapping nights (400,
  "There exists already a reservation"). The hold is released once the reservation is in Smoobu, or when the
  same dialog retries (`heldRef`). A guest (same email or same phone) has one hold at a time: a new one
  replaces it and a booking ends it, or a guest who refreshed the page and then booked would also be told
  "your booking was not completed". Node keeps holds in memory; the Worker keeps them in the `DATE_HOLDS`
  Durable Object (`worker/holds.ts`, one instance for the site). Trouble with the hold store is logged and
  the booking goes ahead unheld.
- **Unfinished bookings:** a hold carries the card page id and the guest's details. Every minute
  (`followUpExpiredHolds`: a cron trigger in `wrangler.toml`, a timer in `server/index.ts`) holds that ran
  out unreleased are collected. If Cardcom shows a saved card after all, the stay is booked; otherwise the
  owner gets a plain-Hebrew "guest started and didn't finish" email to call them, and the guest a "your booking
  was not completed" one in their language. The privacy policy says so.
- **Review emails:** a daily cron (08:00 UTC, `REVIEW_CRON` in `worker/index.ts`, listed in `wrangler.toml`)
  runs `sendReviewRequests` (`server/app.ts`): guests whose stay ended yesterday, on Smoobu channels 70
  (Homepage, where the site's bookings land) and 13 (Direct booking), get one thank-you email with a button
  to `GOOGLE_REVIEW_URL` (`src/data/content.ts`; empty means none are sent). Airbnb and Booking.com guests
  are left out. Replies go to the owner. The Node server has no such timer, so a dev machine never emails
  real guests. Smoobu returns guest emails only if the API key has "Guest Data (PII)" ticked;
  `npm run check:live` reports it. The privacy policy mentions this email.
- **Worker vs Node:** the Worker has no demo fallback, so missing secrets mean a 503 and the popup offers the
  phone. Never show invented availability on a deployed site.

## Booking flow (`src/components/BookingModal.tsx`)

Steps with `StepIndicator`: dates (calendar, lazy-loaded) -> details -> confirm -> card (only when Cardcom
is configured: `takesCard` in `/api/availability`).

- **No card fields on the site.** The card step is Cardcom's hosted Low Profile page in an iframe
  (`server/cardcom.ts`, API v11): `CreateTokenOnly` with a J2 check, so the card is verified and saved as a
  token, and nothing is charged or held. The owner charges the token from the Cardcom dashboard.
- Order: confirm opens the Cardcom page and emails nobody; nothing is in Smoobu yet and the nights stay open
  to everyone, so a guest who leaves without a card holds nothing (after 15 minutes both the owner and the
  guest are emailed, see above). Once Cardcom reports the card saved, the server creates the Smoobu
  reservation and only then emails the owner (with the card's holder and expiry) and the guest ("confirmed").
  If the dates were taken meanwhile, nothing is booked: the owner gets a plain
  Hebrew email telling her to call the guest about other dates, and the guest one saying there was a problem
  and to contact us. If Cardcom fails to open the page, the reservation is made at once and the
  owner's email says to take the card by phone.
- Two reports of a saved card, both handled by `bookWithCard` (`server/app.ts`): the webhook, and the dialog's
  `POST /api/booking/card` after the iframe `postMessage`s ok. Both trust only a `LowProfileId` and read the
  outcome back with `GetLpResult`. One attempt per id per instance; across instances `findByReference` and
  Smoobu refusing overlapping nights prevent a double booking. Everything booked comes from Cardcom's record:
  `ReturnValue` (`ref arrival departure lang`) and `UIValues` (name, email, phone, prefilled from the dialog).
- The dialog always asks the server once the iframe ends, even on Cardcom's failure address. `GetLpResult`
  counts as success on `ResponseCode` 0, 700 or 701 (Cardcom's codes for a successful J2 or J5 check) with a
  token. Why a card counted as not saved is logged (`card not saved:`, codes only) and kept in the Worker's logs
  in the Cloudflare dashboard.
- The reservation's `notice` holds `Ref: <ref>` (how `findByReference` finds it), with `priceStatus: 0`.
- The price is Smoobu's quote, decided server-side, never taken from the browser. Totals can be fractional:
  format with `formatShekels` (`shared/money.ts`).
- The confirm step has a required "I accept the terms" checkbox linking to `/terms`, and the server refuses a
  booking without `acceptedTerms: true` (`bookingSchema`). Cardcom's acquirer requires both; keep them.
- Abuse protection: honeypot field `website`, 50 booking attempts/hour per IP (in memory, per instance; raised
  from 3 on 2026-12-27 at the owner's request, so guests who keep changing dates are not locked out),
  Cloudflare Turnstile (skipped when `TURNSTILE_SECRET` is unset). A booking blocks real dates, so keep these.

## Smoobu gotchas

- Auth is HMAC (`X-API-Key`, `X-Timestamp`, `X-Nonce`, `X-Signature`). Smoobu switches the legacy `Api-Key`
  header off on 2026-09-25, so never use it.
- **Query strings must be percent-encoded in both the signature and the URL** (`apartments%5B%5D=`, not
  `apartments[]=`), or Smoobu answers 401 "Authentication required". Always use `encodeQuery()` in
  `server/smoobu.ts`; never build a query string by hand.
- A 401 on one endpoint while `/api/me` returns 200 means signing or encoding, not bad credentials.
- `POST /booking/checkApartmentAvailability` needs `SMOOBU_CUSTOMER_ID` and returns `prices: []` when the
  apartment has no nightly rates set.
- The `/price` table (`src/data/price.ts`) is typed in by hand and must match Smoobu's rates: 4,200 weekday,
  5,000 Friday/Saturday, 25% off 2 nights, 35% off 3+. After a rate change, compare with live
  `GET /api/quote` answers. Smoobu's quote is what guests are charged.
- To debug: write a throwaway script in the scratchpad that prints only status codes and field names.

## Conventions

- No semicolons, single quotes, 2-space indent, lines about 110 columns. One default-exported component per
  file, `Props` interface above it. Tailwind utilities inline, repeated class strings hoisted to consts,
  conditional classes via template literals (no clsx).
- RTL: use logical properties (`ps-`, `pe-`, `start-`, `text-start`), never left/right. Wrap phone numbers and
  references in `<bdi>` or set `dir`. Explicit `cursor-pointer` on every interactive element. Squared design:
  no `rounded-*` except circles. Icons from `lucide-react` (brand logos such as WhatsApp from `react-icons`).
- Accessibility: anything that moves by itself gets a pause button and starts paused under reduced motion
  (`useAutoplay` + `AutoplayToggle`); dialogs keep focus inside with `useFocusTrap`. The owner wants the
  pause buttons out of sight: they are invisible (`index.css`) until keyboard focus reaches them, or always
  shown once the visitor ticks the setting in the accessibility statement (`src/lib/pauseButtons.ts`, saved
  in localStorage). Don't hide them from the keyboard or screen readers (`display: none`, `visibility`,
  `aria-hidden`): that would leave no way to stop the motion (WCAG 2.2.2). The accessibility statement
  (`src/data/legal.ts`) describes all this, so keep it true when changing it.
- Comments explain why, in plain language. No non-null assertions; narrow the value instead.

## Secrets

- Values live in `.env.local` (Vite/Node), `.dev.vars` (wrangler dev) and Cloudflare secrets
  (`wrangler secret put`). All are gitignored except `.env.example`.
- **Never print, log or commit a value.** When debugging, print only lengths, booleans or status codes.
- Git history is clean: an old stash and unpushed commits that held real credentials were purged from the
  owner's clone on 2026-09-20. If a credential ever does reach a commit, treat it as leaked and rotate it.
- `VITE_TURNSTILE_SITE_KEY` is public and baked in at build time from the committed `.env.production`;
  `TURNSTILE_SECRET` is a Worker secret. Tokens carry the action `TURNSTILE_ACTION` (`shared/reservation.ts`),
  which the server checks, and are single-use, so the dialog remounts the widget after a failed attempt.

## Status and open items

- **Hosting:** everything on Cloudflare Workers, on `mattat-galilee.co.il` (DNS at Cloudflare).
- **Email:** Resend, sending from the verified subdomain `updates.mattat-galilee.co.il`. Setting
  `RESEND_API_KEY`, `MAIL_FROM` and `NOTIFY_TO_EMAIL` turns email on in both the Node server and the Worker;
  without all three, mail is only logged via `server/logMail.ts` (on Cloudflare: `wrangler tail`).
- **Owner tasks:** set the Smoobu weekend rate to 5,000, to match `/price`. In Search Console, submit
  `/sitemap.xml` and request indexing of the home page (search results still showed old-site pages in
  September 2026). Set up a Google Business Profile, where the map results for "צימר במתת" come from, and
  ask guests for Google reviews there. Have a lawyer check the accessibility statement and the privacy
  policy.
- **Terms (תקנון):** `/terms` (`TERMS` in `src/data/legal.ts`), linked from the footer and the booking dialog.
  Cardcom's acquirer approves the site only with: the business name, address and phone on `/contact`, and in
  the terms a service delivery policy (with days), the age limit (couples only, 18+, no children or pets),
  cancellation under the Consumer Protection Law 1981, and a promise not to pass details to third parties.
  The cancellation tiers are written twice, in `TERMS` and `BOOKING.terms`: change both. The business details
  come from Sharon's VAT certificate (`business` in `CONTACT_DETAILS`).
- **Accessibility and privacy:** the statement is at `/accessibility`, the policy at `/privacy` (copy in
  `src/data/legal.ts`), both linked from the footer. The floating accessibility button links to the
  statement. The booking and contact forms each carry a line linking to the policy. The policy names the
  services that receive guest data (Smoobu, Resend, Cardcom, Cloudflare); update it when that changes. The only thing
  the site keeps in the browser is the pause-button setting, which the policy mentions. The villa's own
  accessibility is described only as "partly accessible, call us": the owner gives details by phone.
- **Analytics:** Cloudflare Web Analytics with automatic setup: Cloudflare adds its script (cookieless, with
  single-page navigation tracking) to the pages at the edge, so the code has none. Don't add the snippet by
  hand as well, or it would load twice. Numbers: Cloudflare dashboard > Analytics > Web analytics.
- **WhatsApp:** a floating button (`WhatsAppButton`) and a column on `/contact`, both from `WHATSAPP_HREF`,
  which is derived from `PHONE_HREF`.
- **Domain:** `mattat-galilee.co.il` is served by the Worker (www redirects to it). `VITE_SITE_URL` is set
  in the committed `.env.production`; the build fails if it is missing, rather than shipping example.com.
- **Redirects:** the build writes `dist/_redirects` (Cloudflare static assets): 301 from each page's
  trailing-slash address to the canonical one without it, plus two pre-redesign addresses Google still knows:
  the press page's Hebrew address (`/כתבו-עלינו/`, since outside articles may link to it) and the old
  WordPress menu PDF. Cloudflare matches the percent-encoded path, so non-ASCII sources go through
  `encodeURI`. Other old WordPress addresses (`/hello-world/`, `/author/admin/`) answer 404 on purpose.
- **Card deposit:** Cardcom (see the booking flow). Needs `CARDCOM_TERMINAL_NUMBER` (wrangler `[vars]`) and
  the `CARDCOM_API_NAME` secret; the webhook only reaches a public address, not localhost. **Open (2026-10-31):**
  Cardcom refuses saved cards with attempt code 60000303: the acquirer has not allowed card-not-present
  transactions on terminal 199960. The owner must ask the credit card company to open this; no code fixes it.
- **Not done yet:** recording the card in the Smoobu reservation (today only the owner's email says so).

## Working notes

- Windows with Git Bash. Node 24. Scripts run through `tsx`.
- Writing `\n` through a Python heredoc can turn into a real newline inside a string literal; check the file
  after such an edit, or use the Edit tool.
- `main` is updated by pull requests merged on GitHub. Start every new change on a new branch off an
  up-to-date `main`, unless the owner names a branch to use. Commit or push only when the owner asks.
