# BrightSmile Dental — Landing Page + Appointment System

A demo dentist website built around a real, working online appointment system.

**Stack:** Next.js 14 (App Router) · TypeScript · Tailwind CSS · Prisma · SQLite

## Getting started

```bash
npm install
npm run db:push   # create the SQLite database from the schema
npm run seed      # load sample dentists, services, and one appointment
npm run dev       # http://localhost:3000
```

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
- **`POST /api/appointments`** validates the request and, inside a transaction,
  re-checks for conflicts before inserting — so two people can't grab the same slot.
- **`PATCH /api/appointments/:id`** cancels (or restores) a booking.

## Quick verification

With the dev server running:

```bash
node scripts/e2e-test.mjs
```

This books a slot, confirms a duplicate booking is rejected (409), confirms the
slot disappears from availability, and confirms invalid input is rejected (400).

## Key files

```
lib/businessHours.ts          clinic hours + slot config
lib/slots.ts                  slot generation + overlap logic
app/api/availability/route.ts live availability
app/api/appointments/route.ts create + admin list (conflict-safe)
components/booking/            multi-step booking UI
components/admin/              admin dashboard
prisma/schema.prisma          Dentist / Service / Appointment models
prisma/seed.ts                sample data
```
