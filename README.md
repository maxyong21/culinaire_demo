# Culinaire Malaysia — Website Revamp Prototype

A working demo of the proposed new Culinaire Malaysia website. It covers the public conference site, Shopee-style online registration with a simulated payment gateway, a participant area, and a full admin back-office that manages each biennial edition.

> **Unofficial pitch prototype.** This project is not affiliated with or endorsed by the Culinaire Malaysia organiser. All organisations, people, judges, results and sponsors are **fictional** demo data. No real payments are processed and no real emails are sent.

The design direction is "Hybrid Premium": dark cinematic sections alternate with light editorial ones, using Fraunces and Inter type and restrained champagne-gold accents. Photography is from Unsplash; see `public/seed/CREDITS.md`.

## Run it locally

Requirements: Node.js 20+.

```bash
cp .env.example .env   # then set AUTH_SECRET to any long random string
npm install        # also generates the Prisma client
npm run db:reset   # creates prisma/dev.db (SQLite) and loads demo data
npm run dev        # http://localhost:3000
```

For a production-mode run, use `npm run build && npm start`.

To reset the demo data at any time, run `npm run db:seed` (it works while the server is running), or go to **Admin → Settings → Reset demo data**.

## Demo accounts (password `Demo@2027`)

These are also shown on the `/login` page with one-click fill.

| Role | Email | Notes |
|---|---|---|
| Admin (secretariat) | `admin@demo.culinaire.my` | Full back-office |
| Hotel coordinator | `chef@grandmeridian.demo` | Has existing orders in every status |
| New hotel | `newhotel@demo.culinaire.my` | Empty, for a live registration demo |

Mock payment: on the SecurePay **Sandbox** page, click Success, Failure or Timeout.
- Test card `4242 4242 4242 4242` is approved.
- Test card `4000 0000 0000 0002` is declined.

## 5-minute demo script

1. **Home.** Show the live countdown and the registration banner. Sponsors are curated (top tiers only), and the archive is one click away.
2. **Competition.** Show the 6 categories and 30 classes with live slot meters. MX-03 is *Fully booked*, and LC-01 shows *1 slot left*.
3. Log in as **New hotel**. Add CA-01 and LC-03 (a team class) to the cart, then check out.
   - Assign chefs from the roster.
   - Billing details are prefilled.
   - Pay by FPX and simulate a **Failure**. Then retry and simulate **Success**.
4. **My Account.** Show the entry statuses and order detail. Alternatively, choose *Pay by Invoice* and upload a proof of payment.
5. Log in as **Admin**.
   - **Dashboard:** KPIs and slot fill.
   - **Applications:** filter, approve or reject per entry with a reason, bulk approve, verify a payment proof, and export to Excel/CSV.
6. **Mailbox.** Every email the system would send is visible here.
7. **Results.** Enter scores for a class and publish. They appear instantly in the **Hall of Fame**, which you can search by year, class and hotel.
8. **Editions.** Clone CM2027 to CM2029 (draft). The edition switcher scopes all content, and "Set active" or "Archive" moves the old edition to the archive.
9. **Content.** Edit judges, committee, schedule, sponsors (tiers) and news without a developer.
10. **Language.** Toggle **EN / BM** in the header.

## Tech

- Next.js 15 (App Router, Server Actions) with TypeScript
- Tailwind CSS v4
- Prisma ORM, with SQLite locally (switch the provider to PostgreSQL / Neon for hosting)
- Sessions are signed JWT cookies (`jose`), with route protection in `src/middleware.ts`
- `qrcode` for entry passes and tickets, and `exceljs` for exports

```
prisma/schema.prisma      data model (editions, classes, orders, entries, payments, results …)
src/server/seed.ts        deterministic demo seed
src/server/*.ts           domain logic (slot usage, registration, mail, audit)
src/app/actions/*.ts      server actions (shop, tickets, admin, auth)
src/app/(site)/…          public site + participant account
src/app/admin/…           admin back-office
```

## Deploying a shareable link (Vercel + Neon)

1. In `prisma/schema.prisma`, set `provider = "postgresql"`.
2. Create a free Neon database and set `DATABASE_URL`, `AUTH_SECRET` and `DEMO_MODE=true` in Vercel.
3. Run `npx prisma db push && npm run db:seed` against Neon once.
4. Deploy. The site sends `noindex` while it is a demo.

Proof-of-payment uploads are stored inline (as data URLs) for the demo. In production, use Vercel Blob or S3.
