# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A Next.js storefront for **Shipdons Logistics** (branded in-app as "SHIPDONS LOGISTICS"; formerly Loop Logistics), a Ghana-based import/pre-order business sourcing products from China. Airtable is the entire backend — there is no other database. There is no test suite and no `tsc`/typecheck script; correctness is checked via `next build`/`next lint` and manual verification.

The README.md describes an idealized/generic Airtable schema (simple `Products`/`Orders`/`Customers` tables). **The real schema, baked into `lib/airtable.ts`, is different and messier — treat `lib/airtable.ts` as the source of truth for field names, not the README.**

## Commands

```bash
npm install       # install dependencies
npm run dev       # start dev server at http://localhost:3000
npm run build     # production build (also the closest thing to a type/lint check)
npm run start     # run the production build
npm run lint      # next lint (eslint-config-next)
```

There are no unit/integration tests in this repo. There's no standalone `tsc` script — TypeScript errors surface via `npm run build` or your editor.

The app runs without any Airtable credentials configured: `lib/airtable.ts` falls back to demo products and no-ops order writes when `AIRTABLE_API_KEY`/`AIRTABLE_BASE_ID` are unset, so `npm run dev` works out of the box for UI work.

## Environment variables

Set in `.env.local` (see `.env.local.example`):

- `AIRTABLE_API_KEY`, `AIRTABLE_BASE_ID` — required for real data; without both, `base` in `lib/airtable.ts` is `null` and everything falls back to demo mode.
- `AIRTABLE_PRODUCTS_TABLE` (default `'Products'`), `AIRTABLE_ORDERS_TABLE` (default `'Order Table'`), `AIRTABLE_CUSTOMERS_TABLE` (default `'Customer Table'`), `AIRTABLE_CHECKOUT_TABLE` (default `'Checkout Table'`).
  - Note the inconsistent fallback in `app/api/images/[recordId]/route.ts` — it defaults to `'Product'` (singular), not `'Products'` like everywhere else. If products/images tables are renamed, update both.
- `NEXT_PUBLIC_TALLY_FORM_URL` — embed URL for the Tally customer-registration form on `/profile`.
- `CALLMEBOT_PHONE`, `CALLMEBOT_API_KEY` — optional; if both are set, a WhatsApp order-notification is sent to this number via [CallMeBot](https://www.callmebot.com/blog/free-api-whatsapp-messages/) whenever a checkout succeeds. Without both, this silently no-ops (see `lib/whatsapp.ts`).

## Architecture

### Airtable is the data model — and the real field names are non-obvious

All reads/writes go through `lib/airtable.ts`. The actual Airtable base uses field names that don't match the README's documented schema:

- **Products table**: `Product Name`, `Product INFO` (description), `Unit Price`, `Product Type` (a linked/array field — code takes `productType[0]`), `Product Id` (a separate human-readable ID, distinct from the Airtable record `id`), `images` (lowercase, attachment field), `Include ship?`, `shipping`. There is no "in stock" field — `inStock` is always hardcoded to `true`.
- **Customer Table**: customer lookup (`getCustomerRecordId`) tries several possible field name variants (`Customer Id`, `Customer ID`, `customer id`, `ID`) since the exact casing isn't guaranteed — this is a defensive workaround, not speculative.
- **Order Table**: one record is created **per product per checkout**, linking `Customer Idd` (note the typo — this is the actual field name in the base) and `Product Id`, plus `Order Quantity`, `Checkout Number`, `comments`.
- **Checkout Table**: a single summary record per checkout with `Checkout Number`, `Customer Id`, `Total Amount`, `Total  Shipping` (literally two spaces in the field name), `Products` (joined product name string). This is created as a best-effort second step after the Order Table records — if it fails, the checkout still succeeds (see the try/catch in `createOrders`).

When adjusting Airtable integration code, match these exact field name strings rather than "cleaning them up" — they must match the live base.

### Customer identity is external to this app

There's no signup/login flow. Customers fill out a **Tally form** (embedded on `/profile`, driven by `NEXT_PUBLIC_TALLY_FORM_URL`) that writes directly into Airtable's Customer Table and emails the customer their Customer ID out-of-band. The checkout form (`/checkout`) just asks the user to type in that Customer ID, which is then resolved to an Airtable record ID via `getCustomerRecordId`. If that lookup fails, the order is silently skipped (logged, not surfaced to the UI beyond a generic error).

### Product images: three-layer pipeline because Airtable attachment URLs expire

Airtable's attachment URLs (`dl.airtable.com`) are short-lived, so images can't just be cached at build time:

1. `hooks/useDynamicImages.ts` — client hook that fetches fresh URLs for a single record from `/api/images/[recordId]` on mount.
2. `app/api/images/[recordId]/route.ts` — server route that re-fetches the Airtable record live and returns current attachment URLs.
3. `app/api/image-proxy/route.ts` — streams/caches the actual image bytes through this app's origin (with long `Cache-Control`), so `next/image`'s `remotePatterns` allowlist and browser caching work even though the underlying Airtable URL keeps rotating.

`components/AirtableImage.tsx` and `components/CartItemImage.tsx` both call into this pipeline independently per product — each `ProductCard` and each cart line item does its own `useDynamicImages` fetch (no batching/shared cache across cards). Prefer keeping this pattern consistent rather than introducing a partial optimization for just one call site.

### Category field doubles as a routing mechanism

There's no dedicated "region" or "availability" field — the app uses the literal string value `'Available In Ghana'` in the `category` field as a magic marker:
- `app/page.tsx` (home) filters products **out** where `category === 'Available In Ghana'`.
- `app/available-in-ghana/page.tsx` filters products **in** where `category === 'Available In Ghana'`.

Both pages otherwise duplicate the same fetch/search/loading logic against `/api/products`. If you add a third "bucket" page, follow this same filter-on-category pattern rather than adding new API endpoints.

### Cart and checkout

- `context/CartContext.tsx` is a client-side `CartProvider` (wraps the whole app in `app/layout.tsx`) backed by `localStorage` (key: `"cart"`). There's no server-side cart.
- Shipping logic reads `includeShip` (a free-text Airtable field) case-insensitively: strings containing `"includes shipping"` add `shipping * quantity` to the total; strings containing `"estimate"` mark the item as "shipping estimate on arrival" (excluded from the total, called out separately in cart/checkout UI via `hasEstimateOnArrival()`).
- `createOrders` in `lib/airtable.ts` handles fan-out into per-product Order Table records plus the Checkout Table summary, and returns a single human-facing `checkoutNumber` (auto-incremented by reading the max existing `Checkout Number`, not an Airtable autonumber field). `app/api/orders/route.ts` (direct create, no payment) still exists but checkout no longer calls it — see below.
- After `createOrders` succeeds, `sendOrderWhatsAppNotification` (`lib/whatsapp.ts`) notifies the business owner via WhatsApp (CallMeBot). This is best-effort — wrapped in try/catch so a notification failure never fails the checkout response — and no-ops entirely if `CALLMEBOT_PHONE`/`CALLMEBOT_API_KEY` aren't set.

### Payment: Paystack hosted checkout, orders only written after verify

There's no direct-create checkout anymore — payment happens first, Airtable writes happen only once Paystack confirms the money moved. Order fulfillment logic (`lib/orderFulfillment.ts`'s `fulfillPaystackOrder`) is shared by two independent triggers, since either one alone can fail to fire:

1. `app/checkout/page.tsx` submits the cart to `POST /api/paystack/initialize`, which recomputes the total from the submitted line items (not a client-supplied total, so a tampered request body can't undercharge — though per-item prices are still client-supplied, since there's no Airtable price re-lookup), calls Paystack's `transaction/initialize` via `lib/paystack.ts` with the whole order (customerId, comments, products, totals) stuffed into Paystack's `metadata` field, and returns an `authorizationUrl`.
2. The browser does a full navigation (`window.location.href`, not a client-side route change) to that Paystack-hosted page. The cart stays in `localStorage` untouched during this trip.
3. **Fast path**: Paystack redirects the browser back to `app/api/paystack/callback/route.ts` (a `GET`), which calls `verifyTransaction` (server-side, using `PAYSTACK_SECRET_KEY`) and, if `status === 'success'`, calls `fulfillPaystackOrder`. It then redirects to `/checkout?status=success&checkoutNumber=N` or `/checkout?status=failed`; `CheckoutPageInner` reads that via `useSearchParams` (wrapped in `Suspense`, required for `useSearchParams` in the app router) to show the existing success screen or a failure alert, then strips the query string with `router.replace('/checkout')`.
4. **Reliable fallback**: `app/api/paystack/webhook/route.ts` (a `POST`, called by Paystack's servers directly — not the customer's browser) fires on `charge.success` regardless of whether the browser ever made it back to the callback route (closed tab, network drop mid-redirect). It verifies the `x-paystack-signature` header (HMAC-SHA512 of the raw body using `PAYSTACK_SECRET_KEY`) before trusting the payload, then also calls `fulfillPaystackOrder`. This must be registered as the Webhook URL in the Paystack dashboard (Settings > API Keys & Webhooks) — it's never called automatically just by deploying the route.
5. Whichever of the two fires first does the real work; `fulfillPaystackOrder` calls `orderExistsForReference` (in `lib/airtable.ts`) first and no-ops if an order for that Paystack reference already exists — the reference is appended into the Order Table `comments` field as `[paystack:<reference>]` specifically so this lookup works. This closes the common double-fire case (both callback and webhook eventually fire for one payment) but not a same-instant race between the two, since Airtable has no create-if-not-exists primitive to lock on — acceptable at this app's order volume.
6. `PAYSTACK_SECRET_KEY` is server-only — there's no public key anywhere in this flow since Paystack's hosted page (not client-side inline JS) collects card details.

### Styling — SHIPDONS brand system

Tailwind with the Shipdons brand tokens in `tailwind.config.ts` — use these rather than introducing new ad hoc colors:

- **Palette**: `ink-{600-950}` (Ink Navy #0E1B2A, primary ground/text), `beacon-{50-900}` (#F5541D signal orange), `steel-{50-700}` (greys), `fog`/`fog-light` (page ground), `paper`/`paper-light` (document surfaces — waybill/manifest panels only).
- **Contrast rules** (measured, documented in the config comment): `steel-500` is only legible on ink grounds — use `steel-600` for secondary text on light grounds; beacon text on light grounds uses `beacon-700`; beacon fills carry ink text, never white. Beacon is a signal, not a ground — keep it under ~10% of any composition.
- **Type**: `font-display` (Big Shoulders Display — headings, uppercase only), `font-mono` (IBM Plex Mono — labels/prices/data), `font-sans` (IBM Plex Sans — body). Loaded via `next/font` variables in `app/layout.tsx`; `h1-h3` are auto-styled display/uppercase in `globals.css`.
- **Shared component classes** in `globals.css`: `.eyebrow`/`.eyebrow-num` (numbered section labels), `.label-mono`, `.stamp`/`.stamp-ink`/`.stamp-beacon` (consignment-tag chips), `.btn-ink`/`.btn-beacon`/`.btn-outline`/`.btn-outline-light`, `.field`, `.panel`, plus `.blueprint` (beacon grid texture on ink) and `.corrugated`. Ink-ground sections take the `on-ink` wrapper class so eyebrows recolor correctly.
- **Brand marks**: `components/ShipdonsMark.tsx` (the seal icon — geometry is fixed, never rotate/stretch/recolor) and `components/ShipdonsLockup.tsx` (mark + wordmark, `tone="light"` on ink grounds). Master SVGs in `public/shipdons-*.svg`; favicon is `app/icon.svg`.
- Interior pages open with `components/PageHeader.tsx` (numbered ink band). Radii are deliberately small ("stamped, not soft") — the config overrides Tailwind's default radius scale.

Path alias `@/*` maps to the repo root (`tsconfig.json`).
