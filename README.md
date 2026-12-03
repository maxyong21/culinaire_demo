# Culinaire Malaysia — Website Revamp Prototype

A working demo of the proposed new Culinaire Malaysia website. It covers the public conference site, Shopee-style online registration with a simulated payment gateway, a participant area, and a full admin back-office that manages each biennial edition.

> **Unofficial pitch prototype.** This project is not affiliated with or endorsed by the Culinaire Malaysia organiser. All organisations, people, judges, results and sponsors are **fictional** demo data. No real payments are processed and no real emails are sent.

The design direction is "Hybrid Premium": dark cinematic sections alternate with light editorial ones, using Fraunces and Inter type and restrained champagne-gold accents. Photography is from Unsplash; see `public/seed/CREDITS.md`.

**Live demo:** https://maxyong21.github.io/culinaire_demo/ (redirects to `/docs/`)

## How this version works (static, no database)

This branch is a **fully static site** hosted on GitHub Pages: there is no server and no database.

- All demo data is hardcoded in `src/data/demo.json`.
- Logins, the cart, checkout, the mock payments, approvals and every other admin change run in the browser. They are saved in that visitor's `localStorage`.
- Each visitor starts from the same fresh demo data. **Admin → Settings → Reset demo data** restores it.

The original full-stack version (Next.js server actions, Prisma and SQLite) is preserved on the `fullstack` branch.

## Run it locally

Requirements: Node.js 20+.

```bash
npm install
npm run dev        # http://localhost:3000
```

`npm run build` produces the static site in `out/`.

## Deploy (GitHub Pages)

The site is published from the `master` branch with **Settings → Pages → Deploy from a branch → `master` / `(root)`**.

- `docs/` holds the built static site.
- The root `index.html` redirects visitors to `docs/`.
- `.nojekyll` makes GitHub serve the files as-is.

After changing the code, rebuild and push:

```bash
npm run build:pages        # rebuilds docs/
git add -A && git commit -m "Rebuild site" && git push
```

`.github/workflows/deploy.yml` is an optional manual alternative. To use it, switch Pages to the "GitHub Actions" source.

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

- Next.js 15 (App Router, `output: "export"`) with TypeScript
- Tailwind CSS v4
- `qrcode` for entry passes and tickets

```
src/data/demo.json        hardcoded demo data (editions, classes, orders, results …)
src/lib/demo/store.ts     browser store (hardcoded data + this visitor's changes in localStorage)
src/lib/demo/queries.ts   read helpers (slot usage, medal table, …)
src/lib/demo/actions.ts   business rules: cart, checkout, payment, approvals, cloning, CMS
src/app/(site)/…          public site + participant account
src/app/admin/…           admin back-office
```
