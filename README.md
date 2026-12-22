# Carsgoo Backend

The booking API behind [Carsgoo](https://github.com/TanishSen/Carsgoo-Frontend), a luxury car rental site. It handles accounts, the fleet across eight Indian cities, and bookings from request to completion.

Built with NestJS 11, Prisma and PostgreSQL.

## What it does

- **Accounts:** sign-up and login with bcrypt-hashed passwords and signed tokens that last a day
- **Roles:** customers, workers and admins, checked on every request
- **Bookings:** priced on the server, private to the customer who made them, and managed by staff
- **Fleet:** search and filter cars, upload photos, and import cars from a spreadsheet with row-by-row error reports
- **Docs:** interactive API reference at `/api`

## Who can do what

Every route needs a login unless it is listed as public here.

| | Anyone | Customer | Worker, admin |
| --- | :---: | :---: | :---: |
| Browse cars and cities | ✓ | ✓ | ✓ |
| Create a booking | | ✓ | ✓, for any customer |
| View or cancel a booking | | Their own | ✓ |
| List and update all bookings | | | ✓ |
| Add, edit, import or remove cars | | | ✓ |

Sign-up always creates a customer. The server ignores any role, owner, status or price a customer sends.

## Run it

Needs Node.js 22 or newer, and Docker for the database.

```bash
npm install
```

```bash
cp .env.example .env
```

Set `JWT_SECRET` in `.env`, then:

```bash
docker compose up -d
```

```bash
npx prisma migrate deploy && npm run prisma:seed
```

```bash
npm run start:dev
```

The API runs on http://localhost:3000. The seed adds eight cities, their cars, and three demo accounts with the password `demo123`: `customer@carsgoo.com`, `worker@carsgoo.com` and `admin@carsgoo.com`.

> The seed erases the database first. In production it only runs with `SEED_RESET=yes` and a `SEED_PASSWORD` of your own.

## Main routes

| Route | Purpose |
| --- | --- |
| `POST /auth/register`, `POST /auth/login` | Get a token |
| `GET /auth/me` | The logged-in user |
| `GET /cars`, `GET /cars/:id` | Browse the fleet |
| `POST /cars/validate-csv`, `POST /cars/bulk-upload` | Check, then import, a spreadsheet |
| `POST /bookings`, `PATCH /bookings/:id/cancel` | Book and cancel |
| `GET /bookings/user/:userId` | One customer's bookings |

Send the token as `Authorization: Bearer <token>`.

## How bookings are priced

Each car has a published tariff for its city, and bookings are charged from it:

| Package | Fare before 5% GST |
| --- | --- |
| Local | Base fare for each day |
| Outstation | Per-km rate times the daily minimum, plus the driver's allowance, for each day |
| Airport | One flat fare |

Every fare includes the driver. Extra hours and kilometres are billed after the trip. Cars without a tariff use their daily rate instead. The rules live in [`src/bookings/pricing.ts`](src/bookings/pricing.ts).

## Tests

```bash
npm test
```

```bash
npm run test:e2e
```

The end-to-end tests need a separate PostgreSQL database in `DATABASE_URL`, because they clear it first. They cover logins, access to other people's bookings, server-side pricing and staff-only routes. CI runs everything on each pull request.

## Deploy

[`render.yaml`](render.yaml) describes the API and its database for Render, and [`railway.json`](railway.json) does the same for Railway. Set `CORS_ORIGIN` to the address of the frontend. Migrations run on every start.

Uploaded photos are saved to `uploads/` on disk, so use a host with a persistent disk to keep them between deploys.

## Limits

There is no payment provider. The `Payment`, `Review` and `Document` tables exist, but no routes use them yet.
