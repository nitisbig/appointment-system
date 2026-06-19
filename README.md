# BrightSmile Dental — Landing Page + Appointment System

A demo dentist website built around a real, working online appointment system.

**Stack:** Next.js 14 (App Router) · TypeScript · Tailwind CSS · Supabase (Postgres)

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in your Supabase URL + anon key
npm run dev                  # http://localhost:3000
```

The schema and seed data already live in Supabase (see **Database** below), so
there is no local DB to create — just point `.env.local` at the project.

## Environment

| Variable                    | Required | Purpose                                              |
| --------------------------- | -------- | ---------------------------------------------------- |
| `SUPABASE_URL`              | yes      | Project URL (Project Settings → API)                 |
| `SUPABASE_ANON_KEY`         | yes      | Anon/public key — used **server-side only**          |
| `SUPABASE_SERVICE_ROLE_KEY` | no       | If set, bypasses RLS (recommended for production)    |

All Supabase access happens in API routes and server components, so keys are
never shipped to the browser (note: no `NEXT_PUBLIC_` prefix).

## Pages

| Route    | What it is                                                            |
| -------- | --------------------------------------------------------------------- |
| `/`      | Marketing landing page (hero, services, dentists, testimonials, CTA)  |
| `/book`  | 5-step booking flow: service → dentist → date/time → details → done   |
| `/admin` | Dashboard to search, filter, and cancel appointments                  |

## Appointment engine (the focus)

- **Business hours** are configured in `lib/businessHours.ts` (per weekday, plus
  a late night and a Saturday half-day).
- **Slot generation** lives in `lib/slots.ts` — it builds bookable slots sized to
  the chosen service's duration, skips past times, and removes slots that overlap
  the selected dentist's existing appointments.
- **`GET /api/availability`** returns live open slots for a date + service + dentist.
- **`POST /api/appointments`** validates the request and inserts the booking. A
  Postgres **GiST exclusion constraint** guarantees no two `BOOKED` appointments
  for the same dentist can overlap, so the insert itself is the atomic
  conflict check — a collision returns `409` (no transaction needed).
- **`PATCH /api/appointments/:id`** cancels (or restores) a booking.

## Database

The app runs inside an isolated **`dental` schema** in a Supabase Postgres
project, keeping its tables namespaced away from anything else in the database.

```
dental.dentists       id · name · title · bio · photo_url
dental.services       id · name · description · duration_minutes · price_cents
dental.appointments   id · patient_* · notes · start_time · end_time · status
                      → FK service_id, dentist_id
                      → EXCLUDE constraint: no overlapping BOOKED slots per dentist
```

Postgres columns are `snake_case`; `lib/db.ts` maps rows to the app's
`camelCase` types (`lib/types.ts`) so the UI components are storage-agnostic.
RLS is enabled on all tables.

## Quick verification

With the dev server running:

```bash
npm run test:e2e   # node scripts/e2e-test.mjs
```

This books a slot, confirms a duplicate booking is rejected (409), confirms the
slot disappears from availability, and confirms invalid input is rejected (400).

## Key files

```
lib/supabase.ts               Supabase client (targets the `dental` schema)
lib/db.ts                     row types, snake_case→camelCase mappers, fetch helpers
lib/businessHours.ts          clinic hours + slot config
lib/slots.ts                  slot generation + overlap logic
app/api/availability/route.ts live availability
app/api/appointments/route.ts create + admin list (conflict-safe via DB constraint)
components/booking/            multi-step booking UI
components/admin/              admin dashboard
```
