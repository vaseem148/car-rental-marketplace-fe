# Sayyara web

The Next.js front end of **Sayyara**, a multi-vendor car rental marketplace for the UAE. Rental companies list cars; customers search, hold, pay and track their deposit; vendors run pickups, returns, damage checks and pricing; admins approve vendors and watch the ledger.

API (Python / FastAPI): https://github.com/vaseem148/car-rental-marketplace-be

![Home](docs/screenshots/01-home.png)

## Highlights

- **Search and book**: hub, dates and times in Dubai time, filters, a two-month availability calendar with daily rates and event pricing, and a live quote (VAT, delivery, one-way fee, cover, extras).
- **15-minute hold and checkout**: the car is reserved while you pay (countdown), payments use an `Idempotency-Key`, and test scenarios show declined cards. Double booking is blocked by a PostgreSQL exclusion constraint in the API; the UI shows the `CAR_UNAVAILABLE` error and refreshes the calendar.
- **AI licence scan**: upload a licence photo (or the bundled, obviously fake sample), check the extracted fields, then see the eligibility checks for each car (age, expiry, years held, class, country).
- **Deposit you can follow**: held, captured and released amounts, Salik tolls, fines, extra km and fuel charges, payments and a full event timeline.
- **Vendor console**: dashboard with utilisation and revenue charts, fleet timeline with maintenance blocks, booking operations (pickup, return, charges, AI damage check with confirm or dismiss, deposit settlement), and demand-based price suggestions to accept or reject.
- **Admin**: approvals, trial balance of the double-entry ledger, commission, market events, job queue.
- **English and Arabic** with a full right-to-left layout, Latin digits, 24-hour times, light and dark themes, responsive down to phones.

## Stack

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript (strict) · Tailwind CSS 4 · Radix UI · TanStack Query · next-intl · next-themes · Motion · Recharts · Leaflet · Vitest · ESLint · Prettier.

API types are generated from the FastAPI OpenAPI schema with `openapi-typescript` (`src/lib/api/schema.ts`). The browser calls `/api/*` on the same origin and Next.js rewrites it to the API, so the refresh-token cookie stays first-party.

```
src/
  app/[locale]/      routes (home, cars, checkout, bookings, licence, vendor/*, admin)
  components/        ui/, layout/, cars/, booking/, vendor/, admin/, charts/, map/ ...
  lib/api/           fetch client (token refresh, typed errors), generated schema
  lib/queries/       TanStack Query hooks per area
  lib/               Dubai time, formatting, search params, calendar helpers (+ tests)
messages/            en.json, ar.json (key parity is tested)
```

## Run locally

Start the API first (see its README; it listens on port 4004 and seeds demo data on first start). Then:

```bash
pnpm install
cp .env.example .env.local   # API_URL=http://localhost:4004
pnpm dev                     # http://localhost:3004
```

Demo accounts (password `Demo@123`), also one click away on the sign-in page:

| Role     | Email                 |
| -------- | --------------------- |
| Customer | customer@sayyara.demo |
| Vendor   | vendor@sayyara.demo   |
| Admin    | admin@sayyara.demo    |

## Scripts

| Command             | What it does                                          |
| ------------------- | ----------------------------------------------------- |
| `pnpm dev`          | Dev server on port 3004                               |
| `pnpm build`        | Production build                                      |
| `pnpm start`        | Serve the build on port 3004                          |
| `pnpm lint`         | ESLint                                                |
| `pnpm typecheck`    | Route types + `tsc --noEmit`                          |
| `pnpm test`         | Vitest unit tests                                     |
| `pnpm format:check` | Prettier check                                        |
| `pnpm gen:api`      | Regenerate API types from `$API_URL/api/openapi.json` |

## Deploy

- **Vercel**: import the repo and set `API_URL` to the deployed API (for example the Render service) and `NEXT_PUBLIC_SITE_URL`. The `/api` rewrite is resolved at build time.
- **Docker**: `docker build --build-arg API_URL=https://your-api -t sayyara-web .` then `docker run -p 3004:3004 sayyara-web` (standalone server).

CI (`.github/workflows/ci.yml`) runs install, format check, lint, typecheck, tests, build and a Docker build.

## Screenshots

|                                                               |                                                       |
| ------------------------------------------------------------- | ----------------------------------------------------- |
| ![Arabic](docs/screenshots/02-home-ar.png)                    | ![Search](docs/screenshots/03-search.png)             |
| ![Car](docs/screenshots/04-car-detail.png)                    | ![Checkout](docs/screenshots/11-checkout.png)         |
| ![Deposit](docs/screenshots/09-trip-deposit.png)              | ![Licence scan](docs/screenshots/10-licence-scan.png) |
| ![Vendor dashboard](docs/screenshots/12-vendor-dashboard.png) | ![Fleet](docs/screenshots/13-vendor-fleet.png)        |
| ![Damage check](docs/screenshots/14-vendor-damage-check.png)  | ![Pricing](docs/screenshots/15-vendor-pricing.png)    |
| ![Admin](docs/screenshots/16-admin.png)                       | ![Dark](docs/screenshots/06-home-dark.png)            |

## Limitations

- Vendors cannot yet add or edit cars from the UI (the API supports it; demo cars are seeded).
- Payments are mocked (Stripe test mode is supported by the API); AI features run in demo mode unless the API has an Anthropic key.
- All data is fictional demo data.

## License

MIT
