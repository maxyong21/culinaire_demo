# Culinaire Malaysia — Website Revamp Demo: Implementation Plan

> **Build status (3 Dec 2026): Phase 1 demo MVP is built.** See README.md for run instructions and the demo script.
>
> The build differs from this plan in a few places, each chosen so the demo runs locally with no setup:
> - **SQLite locally** via Prisma. Switch the provider to PostgreSQL/Neon for hosting.
> - **Signed-JWT cookie sessions** (`jose`) instead of Auth.js. The demo logins are the same, with fewer moving parts.
> - **Cookie-based EN/BM toggle** instead of `/en` and `/ms` URL prefixes. URL-based i18n with hreflang moves to Phase 2.
> - **News editor:** a plain paragraph editor instead of Tiptap.
> - **Proof-of-payment uploads:** stored inline as data URLs instead of in Vercel Blob.

## 0. Context

Culinaire Malaysia (biennial since 1993, run by a hotel industry association) has an outdated site: stale 2023 content, broken archive links, no online registration (walk-in only), logo-heavy homepage with no alt text, weak mobile. The goal is a **clickable, end-to-end working prototype** to win the revamp contract. It should show:

- a premium, conference-style public site
- Shopee-style registration: browse → cart → checkout → fake payment → confirmation
- an admin back office that manages everything per edition, including cloning an edition and archiving it

All data is mock. Payment is simulated. Emails are captured in an in-app mail preview.

**Demo timeline assumption:** today is 3 Dec 2026. CM2023 and CM2025 are archived. **CM2027 is active**, with registration open, which makes the countdown and "Registration Open" banner meaningful in the meeting.

---

## 1. Tech Stack (recommended)

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 15 (App Router) + TypeScript** | One codebase for public site, participant area, admin and API. Server Components and Server Actions mean no separate backend. SSG/ISR gives fast, SEO-friendly public pages. Free on Vercel. |
| Styling | **Tailwind CSS v4 + shadcn/ui** (Radix primitives) | Accessible components (dialogs, tables, forms) out of the box. Easy to restyle to a premium brand. Fast to build admin screens. |
| DB / ORM | **Prisma + PostgreSQL on Neon (free tier)** | SQLite files don't persist on serverless hosts. Neon is free and has instant DB branching, so a "demo reset" is easy. Prisma gives typed queries, migrations and a seed script. Local dev uses the same Neon DB (or Docker Postgres), so dev and prod behave the same. |
| Auth | **Auth.js (NextAuth v5), Credentials provider**, JWT sessions | Simple demo logins, role-based (ADMIN / PARTICIPANT). Can swap to email magic link or Google later. |
| Validation / forms | **Zod + React Hook Form** | Same schemas validate on server and client. |
| i18n | **next-intl** (`/en`, `/ms` routes) | Bilingual routing, translated UI strings, SEO `hreflang`. |
| Data tables (admin) | **TanStack Table** | Filter, sort, paginate and bulk-select entries. |
| Rich text (news / pages) | **Tiptap** (store HTML, sanitise on render) | Lets non-developers edit content. |
| QR codes | `qrcode` | Entry passes and visitor tickets. |
| Export | **ExcelJS** (XLSX) + CSV | Entry exports. |
| PDF (Phase 2) | `@react-pdf/renderer` | Certificates and tickets. |
| Images | `next/image`, stored in `/public/seed` (curated free-licence food photos) + **Vercel Blob** for admin uploads | Fast, optimised, works on free tier. |
| Email (mock) | `EmailLog` DB table + **in-app "Mailbox" preview** (also `console.log`) | Visible in the deployed demo, unlike a console-only approach. Can switch to Resend later with one adapter. |
| Charts (admin dashboard) | Recharts | Entries by category/status. |
| Hosting | **Vercel (Hobby) + Neon** | Free, shareable URL, preview deploys per branch. |

**Why not Supabase?** It's a good fit too (Auth + DB + Storage in one). But Prisma + Auth.js keeps the codebase portable and vendor-neutral, which helps when the client later wants self-hosting or a different host. Neon also has the simplest "reset demo" story.

---

## 2. Design Direction

**Mood:** "Fine-dining editorial." It should feel like a Michelin guide or a luxury hotel menu, not a trade-show flyer. Lots of whitespace, large food photography, restrained gold accents, and a confident serif type. Malaysian warmth comes through a saffron/chilli accent and subtle batik-inspired line motifs used sparingly as section dividers.

### Palette (WCAG AA checked for text pairs)
| Token | Hex | Use |
|---|---|---|
| `ink` | `#16130F` | Primary text, dark sections, footer |
| `ivory` | `#FAF7F2` | Page background |
| `cream` | `#F1EBE0` | Cards, alternating sections |
| `gold` | `#B8893A` | Accents, dividers, icons, large display text only (not body text on ivory) |
| `gold-deep` | `#8A6424` | Gold text/links on light backgrounds (AA compliant) |
| `chilli` | `#A8322A` | Primary CTA ("Register", "Checkout"), "closing soon" alerts |
| `pandan` | `#3F5E4A` | Success states, "Approved", "Registration Open" |
| `stone` | `#6B645B` | Secondary text |
| Status | amber `#B7791F` pending · red `#B42318` rejected · slate waitlist | Admin badges |

### Typography
- **Display / headings:** *Fraunces* (variable serif, elegant at large sizes). Alternative: Playfair Display.
- **Body / UI:** *Inter* (or *Plus Jakarta Sans*, which is Malaysian-friendly and modern).
- **Numerals / class codes:** Inter tabular figures, e.g. `CA-03`.
- Scale: 14 / 16 / 18 / 24 / 32 / 48 / 72px. Generous line-height (1.6 body).

### UI Language
- Rounded-sm (4px) corners, hairline gold borders, soft shadows only on hover
- Photography in full-bleed hero, duotone overlay on dark sections
- Motion: subtle fade/slide on scroll (respects `prefers-reduced-motion`), animated countdown digits
- Mobile-first: sticky bottom bar on mobile showing "Cart (3) · RM 1,250 → Checkout"

### Key Page Layouts
1. **Home**
   - Full-bleed hero video/photo with "Culinaire Malaysia 2027 · 14–17 July 2027 · MITEC KL", a live **countdown**, and two CTAs (Register to Compete / Buy Visitor Ticket)
   - Top **registration status banner** (Open / Closing in X days / Closed)
   - Highlights strip (Est. 1993 · 17th edition · 1,500+ competitors · 30 classes)
   - Category cards (6, photo tiles)
   - Schedule teaser, latest news (3), judges carousel
   - **Sponsors: only Platinum/Gold logos plus a "View all partners" link.** This fixes the logo overload.
   - Past editions strip, newsletter / social links
2. **Competition (category → classes)**: Shopee-like catalogue
   - Left filter rail: category, individual/team, availability
   - Class cards: code, name, fee, team size, **slot meter** ("12 of 40 slots left"), "Add to cart"
   - Class detail drawer: rules summary, rule book PDF, judging criteria
3. **Cart / Checkout**: 3-step stepper
   - (1) Review entries & assign participants
   - (2) Organisation & billing details
   - (3) Payment method (FPX / Card / e-Wallet / Invoice + proof upload)
   - Order summary sidebar with per-line fees and total
4. **Hall of Fame**: search bar plus filters (year, category, class, hotel, medal). Results grid with medal badges, and hotel leaderboard (medal table).
5. **Archive / Edition page** (`/editions/2025`): hero, results by class, winners, gallery masonry, sponsors of that year.
6. **Admin**: left sidebar layout, **edition switcher** in the top bar (CM2027 ▾), KPI cards, data tables, slide-over edit panels.

---

## 3. Sitemap

All public routes are prefixed with locale: `/en/...` and `/ms/...`.

### Public
```
/                          Home (active edition)
/about                     About Culinaire & the association, history since 1993
/competition               Categories overview
/competition/[category]    Classes in a category (catalogue)
/competition/class/[code]  Class detail, rules, slots
/schedule                  Event programme (day tabs)
/judges                    Judges panel
/committee                 Organising committee
/sponsors                  Sponsors by tier
/news, /news/[slug]        News & announcements
/tickets                   Visitor tickets (RM15 general / RM10 student)
/hall-of-fame              Searchable winners
/editions                  Archive index (all editions)
/editions/[year]           Edition archive: results, winners, gallery, sponsors
/editions/[year]/gallery   Gallery
/rules                     Rule books & downloads
/faq, /contact             FAQ, venue map, contact form (mock submit)
/cart                      Cart (login required at checkout)
/checkout                  Checkout stepper
/checkout/pay/[orderId]    Mock payment gateway screen
/checkout/result/[orderId] Success / failure page
/login, /register          Auth (demo credentials shown)
```

### Participant area (`/account`, role PARTICIPANT, usually a hotel coordinator)
```
/account                   Dashboard: orders, entry statuses, alerts
/account/orders/[orderNo]  Order detail, payment status, upload proof, invoice
/account/entries/[id]      Entry pass with QR, status timeline
/account/participants      Manage team roster (chefs of the hotel)
/account/documents         Rule books, certificates (Phase 2)
/account/tickets           Purchased visitor tickets with QR
/account/profile           Organisation profile
```

### Admin (`/admin`, role ADMIN; all scoped to selected edition)
```
/admin                     Dashboard: KPIs, entries by category, slot fill, revenue, recent activity
/admin/applications        Orders / applications table: review, approve/reject, bulk actions, export
/admin/applications/[id]   Detail: entries, participants, payment, proof, notes, audit trail
/admin/entries             Per-class entry list, slot usage, waitlist
/admin/payments            Payment verification (proof-of-payment queue)
/admin/tickets             Visitor ticket sales, QR check-in (Phase 2)
/admin/results             Results entry per class → publish to archive
/admin/content/
    categories, classes    CRUD with fees, slot limits, open/close
    judges, committee
    schedule, news, sponsors, gallery, faq
/admin/editions            List editions, create, **clone**, set active, archive
/admin/editions/[id]       Edition settings: dates, venue, registration window, banner text
/admin/organisations       Hotels / institutions
/admin/users               Users & roles
/admin/mailbox             Mock email outbox preview
/admin/settings            Site settings, demo reset
```

---

## 4. Data Model (Prisma schema outline)

Translatable fields use paired columns (`nameEn`, `nameMs`) for the handful of public-facing strings. This is simple, queryable and easy to edit in admin forms. Money is stored as **integer sen** (RM15.00 → `1500`).

```prisma
enum Role            { ADMIN PARTICIPANT }
enum EditionStatus   { DRAFT ACTIVE ARCHIVED }
enum EntryType       { INDIVIDUAL TEAM }
enum OrderStatus     { DRAFT PENDING_PAYMENT SUBMITTED UNDER_REVIEW APPROVED PARTIALLY_APPROVED REJECTED CANCELLED }
enum EntryStatus     { PENDING APPROVED REJECTED WAITLISTED WITHDRAWN }
enum PaymentMethod   { FPX CARD EWALLET INVOICE }
enum PaymentStatus   { PENDING SUCCESS FAILED AWAITING_VERIFICATION VERIFIED REFUNDED }
enum SponsorTier     { TITLE PLATINUM GOLD SILVER BRONZE MEDIA SUPPORTING }
enum Award           { GOLD SILVER BRONZE DIPLOMA BEST_IN_CLASS GRAND_CHAMPION }

model Edition {
  id, year Int @unique, slug "cm2027", name, theme?, status EditionStatus
  startDate, endDate, venueName, venueAddress, mapUrl?
  regOpensAt, regClosesAt, regManualOverride Boolean? // force open/closed
  bannerMessageEn/Ms?, heroImage, summaryEn/Ms
  ticketPriceGeneral Int @default(1500), ticketPriceStudent Int @default(1000)
  clonedFromId?  → Edition
  categories, classes, judges(EditionJudge), committee, schedule, sponsors(EditionSponsor),
  news, galleryAlbums, orders, results, ticketOrders
}

model Category { id, editionId, slug, nameEn, nameMs, descriptionEn/Ms, image, sortOrder, classes }

model CompetitionClass {
  id, editionId, categoryId, code "CA-01" (@@unique[editionId, code]), nameEn, nameMs
  descriptionEn/Ms, entryType, minTeamSize, maxTeamSize
  feeMember Int, feeNonMember Int, slotLimit Int, maxEntriesPerOrg Int?
  ruleBookUrl?, judgingCriteria Json?, isOpen Boolean, sortOrder
}

model Organization { id, name, type (HOTEL|RESTAURANT|INSTITUTION|INDIVIDUAL), isMember Boolean,
  city, state, logo?, contactEmail, phone, users, participants, orders }

model User { id, email @unique, passwordHash, name, role, organizationId?, locale, createdAt }

model Participant { id, organizationId, fullName, icOrPassport, dob?, position, email?, phone?,
  photo?, nationality, entryMembers }

model Cart     { id, userId @unique, editionId, items, updatedAt }
model CartItem { id, cartId, classId, quantity Int /* number of entries */, notes? }
  // participant assignment happens at checkout step 1, stored on Entry

model Order {   // = an "application" / one checkout
  id, orderNo "CM27-000123" @unique, editionId, userId, organizationId
  status OrderStatus, subtotal, discount, total, billingName, billingEmail, billingAddress
  submittedAt?, reviewedAt?, reviewedById?, adminNotes?
  entries, payments, auditLogs
}

model Entry {   // one competitor/team slot in one class
  id, orderId, classId, entryNo "CA-01-017"?, status EntryStatus, fee Int
  qrToken @unique, rejectionReason?, members EntryMember[], result Result?
}
model EntryMember { entryId, participantId, isCaptain Boolean  @@id([entryId, participantId]) }

model Payment { id, orderId, method, status, amount, gatewayRef "MOCK-FPX-8F2A",
  bank?/wallet?, proofUrl?, failureReason?, verifiedById?, paidAt? }

model Judge { id, name, title, countryCode, bioEn/Ms, photo, credentials }   // reusable across editions
model EditionJudge { editionId, judgeId, role ("Chief Judge"|...), categoryId?, sortOrder }

model CommitteeMember { id, editionId, name, position, organisation, photo?, sortOrder }

model ScheduleItem { id, editionId, day Date, startTime, endTime, titleEn/Ms, location, categoryId?, type (COMPETITION|CEREMONY|TALK|BREAK) }

model Sponsor { id, name, logo, logoAlt, website }   // reusable across editions
model EditionSponsor { editionId, sponsorId, tier SponsorTier, sortOrder }

model NewsPost { id, editionId?, slug, titleEn/Ms, excerptEn/Ms, bodyEn/Ms (HTML), cover, coverAlt, publishedAt?, isPinned }

model GalleryAlbum { id, editionId, title, cover, images GalleryImage[] }
model GalleryImage { id, albumId, url, alt, caption?, sortOrder }

model Result {
  id, editionId, classId, entryId?   // entryId null for legacy (2023) imports
  award Award, score Decimal?, rank Int?
  winnerName, organizationName, organizationId?   // denormalised for Hall of Fame search
  publishedAt?
  @@index([editionId, classId]) @@index([organizationName])
}

model TicketOrder { id, editionId, buyerName, buyerEmail, userId?, status, total, payments(method/status inline), tickets }
model Ticket { id, ticketOrderId, type (GENERAL|STUDENT), qrToken @unique, checkedInAt? }

model EmailLog { id, to, subject, template, html, payload Json, createdAt }   // mock mailbox
model AuditLog { id, actorId, entity, entityId, action, diff Json?, createdAt }
model SiteSetting { key @id, value Json }   // contact info, socials, active edition id
model Faq { id, editionId?, questionEn/Ms, answerEn/Ms, sortOrder }
```

**Slot logic**
- `slotsUsed(class)` = count of Entries with status ∈ {PENDING, APPROVED} whose order is not CANCELLED/DRAFT. REJECTED/WITHDRAWN free the slot.
- Checked at **add-to-cart** (soft, UI warning) and enforced at **order submit** inside a DB transaction (`SELECT … FOR UPDATE` on the class row), so slots can't be oversold.
- If a class is full, the user is offered the **waitlist** (Phase 2). Admin can raise `slotLimit`.
- `maxEntriesPerOrg` caps one hotel's entries per class.

---

## 5. User Flows

### 5.1 Participant registration (hotel multi-entry)
1. Browse `/competition` → category → class cards with live slot meter.
2. Click **Add to cart** and pick the quantity (e.g. 3 entries in CA-01 for the hotel's chefs). Toast + cart badge. Guests can build a cart, kept in localStorage and merged on login.
3. `/cart`: line items grouped by category, fee × qty, remove/edit qty, slot warnings.
4. **Checkout (login required)**
   - Step 1 **Assign participants:** for each entry, pick from the hotel roster or add a new chef inline. Team classes need min/max members. Validation: one person can't be in two time-clashing classes (Phase 2), and the org cap applies.
   - Step 2 **Organisation & billing:** prefilled from the org profile. Member vs non-member pricing is applied automatically.
   - Step 3 **Payment method:** FPX (bank list) / Card / e-Wallet (TNG, GrabPay, Boost) / **Pay by Invoice**.
5. Submit → transaction: slots re-checked → `Order` (PENDING_PAYMENT) + `Entry` rows (PENDING) created → cart cleared.
6. **Mock gateway page** (`/checkout/pay/[orderId]`), styled as a neutral "SecurePay Sandbox" (deliberately not imitating any real bank or brand). It has buttons **Simulate Success / Simulate Failure / Simulate Timeout**. Card form accepts test numbers: `4242…` succeeds, `4000…0002` declines.
   - Success → Payment SUCCESS, Order SUBMITTED → confirmation page with order no. and entry list → "Application received" email logged.
   - Failure → Payment FAILED, order stays PENDING_PAYMENT → retry/change method page. Slots are held for 30 minutes, then auto-released (lazy check on read).
   - Invoice → Order SUBMITTED with Payment AWAITING_VERIFICATION, proforma invoice shown → hotel uploads proof later in `/account/orders/[no]`.
7. `/account` shows statuses. Once approved, each entry gets an entry number + **QR entry pass**.

### 5.2 Admin review
1. `/admin/applications`: filter by status/category/hotel/payment. Badges show anything needing action.
2. Open an application to see entries, members, payment record and proof image, plus audit trail.
3. Actions:
   - **Approve all**, or approve/reject per entry with a reason (leading to `PARTIALLY_APPROVED`)
   - **Verify payment** (for invoice/proof)
   - Request info (adds a note and sends an email)
   - Waitlist
4. Each action writes an `AuditLog` and sends an email (logged to the Mailbox). Entry numbers are assigned sequentially per class on approval.
5. Bulk select → approve / export XLSX/CSV.

### 5.3 New edition cloning
1. `/admin/editions` → **Clone CM2027 → CM2029** wizard. Choose what to copy:
   - ☑ categories & classes (fees/slots)
   - ☑ judges panel
   - ☑ committee
   - ☑ sponsors
   - ☑ schedule template (dates shifted +2 years)
   - ☐ FAQ
2. The new edition is created as **DRAFT**. Entries, orders, results, news and gallery are never copied.
3. Admin edits dates, venue, registration window → **Publish as Active**. The previous active edition must be archived first, or is auto-archived with confirmation.
4. **Archive** flips status to ARCHIVED. The edition then appears in `/editions`. Results entered in `/admin/results` + "Publish" show up immediately in the archive and Hall of Fame (`revalidatePath`).

### 5.4 Visitor tickets (Phase 1-lite, full in Phase 2)
Choose qty general/student → name/email (student needs institution) → mock pay → ticket page with QR per ticket → email logged.

---

## 6. Project Structure

```
culinaire/
├─ prisma/
│  ├─ schema.prisma
│  ├─ seed.ts                    # orchestrates seeders
│  └─ seed/                      # editions.ts, categories-classes.ts, hotels.ts, people.ts,
│                                #  sponsors.ts, registrations.ts, results.ts, news.ts, gallery.ts
├─ public/seed/                  # curated food/event photos, placeholder logos (SVG), rule-book PDFs
├─ messages/en.json, ms.json     # UI strings
├─ src/
│  ├─ app/
│  │  ├─ [locale]/
│  │  │  ├─ (public)/            # home, competition, schedule, judges, hall-of-fame, editions, tickets…
│  │  │  ├─ (shop)/cart, checkout/
│  │  │  ├─ (auth)/login, register/
│  │  │  └─ account/             # participant area
│  │  ├─ admin/                  # admin area (English only, own layout)
│  │  └─ api/                    # auth route, export endpoints, mock-gateway webhook, upload
│  ├─ components/
│  │  ├─ ui/                     # shadcn primitives
│  │  ├─ site/                   # Header, Footer, Countdown, RegBanner, SponsorWall, ClassCard, SlotMeter
│  │  ├─ shop/                   # CartDrawer, CheckoutStepper, ParticipantPicker, OrderSummary
│  │  └─ admin/                  # DataTable, StatusBadge, EditionSwitcher, forms/*
│  ├─ server/
│  │  ├─ db.ts                   # Prisma client
│  │  ├─ auth.ts                 # Auth.js config + role guards
│  │  ├─ services/               # edition.ts (current/clone/archive), registration.ts (slots, submit),
│  │  │                          #  payment.ts (mock gateway), review.ts, results.ts, tickets.ts, export.ts
│  │  ├─ actions/                # Server Actions per domain (thin; call services)
│  │  └─ mail/                   # sendMail() → EmailLog; templates/*.tsx (React Email)
│  ├─ lib/                       # money.ts, dates.ts (Asia/Kuala_Lumpur), validators (zod), qr.ts, utils
│  ├─ i18n/                      # next-intl routing/config
│  └─ middleware.ts              # locale + auth/role protection
├─ .env.example
├─ IMPLEMENTATION_PLAN.md
└─ README.md                     # setup, demo accounts, demo script
```

Principle: business rules live in `server/services/*` (testable, UI-agnostic). Pages and actions stay thin.

---

## 7. Milestones & Task Checklist

### Phase 1: Demo MVP for the client meeting (~6–8 working days)

**M1 Foundation (day 1)**
- [ ] Scaffold Next.js + TS + Tailwind + shadcn, fonts, design tokens, ESLint/Prettier
- [ ] Prisma schema, Neon DB, first migration
- [ ] Auth.js credentials, roles, middleware guards, login page with demo accounts
- [ ] next-intl with EN/MS routing, language switcher (main UI strings translated; long content EN with sample MS)

**M2 Seed data (day 1–2)**
- [ ] Full seed script (see §8), idempotent `npm run db:reset`

**M3 Public site (day 2–4)**
- [ ] Layout: header (sticky, mobile menu), footer, reg-status banner, countdown
- [ ] Home, About, Competition catalogue + class detail, Schedule, Judges, Committee, Sponsors (tiered), News list/detail, FAQ/Contact
- [ ] Editions archive index + edition page (results, winners, gallery, sponsors)
- [ ] Hall of Fame search (year/category/class/hotel/medal, URL-synced filters) + hotel medal table
- [ ] SEO: metadata per page, OG images, sitemap.xml, robots, JSON-LD `Event`; alt text everywhere

**M4 Registration & checkout (day 4–5)**
- [ ] Cart (guest localStorage → DB on login), slot meter, add/remove/qty
- [ ] Checkout stepper: participant assignment, billing, payment method
- [ ] Transactional submit with slot enforcement
- [ ] Mock gateway (success/failure/timeout), invoice + proof upload
- [ ] Confirmation page, participant dashboard, order detail, entry QR pass
- [ ] Mock emails → Mailbox

**M5 Admin (day 5–7)**
- [ ] Dashboard KPIs + charts, edition switcher
- [ ] Applications table + detail, approve/reject (per entry & bulk), payment verification, audit log
- [ ] CRUD: categories/classes, judges, committee, schedule, news, sponsors, gallery
- [ ] Editions: create, **clone wizard**, set active, archive
- [ ] Results entry per class → publish to archive / Hall of Fame
- [ ] Export applications/entries to XLSX & CSV
- [ ] Mailbox preview, "Reset demo data" button

**M6 Polish & deploy (day 7–8)**
- [ ] Mobile pass, Lighthouse ≥ 90 (perf/a11y/SEO), keyboard nav, contrast check
- [ ] Deploy to Vercel + Neon, smoke test all flows on the live URL
- [ ] README demo script (5-minute walkthrough for the meeting)

### Phase 2: Full product (post-contract)
- [ ] Visitor tickets full flow with check-in scanner (`/admin/tickets/scan` using camera)
- [ ] Certificates PDF auto-generated for results (participation + medal), downloadable in account
- [ ] Waitlist with auto-promotion when slots free up
- [ ] Time-clash validation, per-person entry limits, member-number verification
- [ ] Full BM translation of all content and admin-managed translations
- [ ] Real email (Resend/SES), real payment gateway (e.g. a Malaysian FPX provider) behind the existing `PaymentProvider` interface
- [ ] Granular admin roles (Super Admin, Secretariat, Finance, Judge-results entry)
- [ ] Judges' scoring portal (score sheets per entry → auto-rank → results)
- [ ] Media library, image cropping, scheduled news publishing
- [ ] Legacy data import (CSV) for pre-2019 Hall of Fame records
- [ ] Analytics (Plausible/GA4), cookie consent, PDPA privacy notice
- [ ] Automated tests: Vitest for services (slots, cloning, pricing), Playwright e2e for checkout & approval

---

## 8. Seed / Mock Data Strategy

- **Deterministic**: hand-written fixtures for "story" data, plus `@faker-js/faker` with a **fixed seed** for volume. Each run produces identical data, so the demo is predictable.
- **Editions:**
  - CM2023 (ARCHIVED, 15th ed.)
  - CM2025 (ARCHIVED, 16th ed.)
  - **CM2027 (ACTIVE, 17th ed.)**: 14–17 Jul 2027, MITEC Kuala Lumpur; registration open 1 Dec 2026 → 31 May 2027
- **Categories (6) → ~30 classes**, with codes, fees RM150–RM800 (member/non-member), slots 10–60:
  - Culinary Arts (CA-01…06: e.g. Plated Appetiser, Main Course Fusion, Malaysian Heritage Cuisine, Vegetarian, Seafood, Team Gastronomy)
  - Pastry & Bakery (PB-01…05: Plated Dessert, Wedding Cake, Artisan Bread, Chocolate Pralines, Entremet)
  - Live Cooking (LC-01…06: Nasi Goreng, Noodle Wok, Satay, Western Main, Asian Fusion, Young Chef Challenge)
  - Mixology Challenge (MX-01…04: Classic Cocktail, Mocktail, Flair, Local Spirit Signature)
  - Coffee Connoisseur (CC-01…04: Latte Art, Barista, Brewers Cup, Coffee Mocktail)
  - Artistic Displays (AD-01…05: Fruit & Vegetable Carving, Sugar Showpiece, Chocolate Showpiece, Butter Sculpture, Ice Carving)
  - Some CM2027 classes seeded **nearly full** (e.g. 38/40) and one **full** to demo slot limits.
- **Hotels (~25 Malaysian participants):** use **fictionalised hotel names** in real Malaysian cities (e.g. "Grand Meridian Kuala Lumpur", "Pearl Bay Resort Penang", "Borneo Highlands Hotel Kota Kinabalu"). This avoids implying real hotels entered or won. Plus 3 culinary institutions for student entries.
- **People:** ~150 participants with multicultural Malaysian names. 12 judges (fictional, international and local with WACS-style titles). 10 committee members. All photos are illustrated avatars or neutral placeholders, not real faces of real people.
- **Sponsors:** ~20 fictional brands with generated SVG logos across tiers (1 Title, 2 Platinum, 4 Gold, 6 Silver, media/supporting). All have alt text.
- **Registrations (CM2027):** ~40 orders across statuses: draft, pending payment, failed payment, submitted, under review, approved, partially approved, rejected, invoice awaiting verification (with a sample proof image).
- **Results (2023, 2025):** medals for every class (gold/silver/bronze/diploma + Best in Class + Grand Champion hotel), enough for a meaningful Hall of Fame and hotel medal table.
- **News:** ~8 posts (CM2027 launch, registration open, judge announcements, CM2025 recap). **Gallery:** 2 albums per archived edition, ~24 curated free-licence food photos stored locally.
- **Visitor tickets:** ~30 sample ticket orders.
- `npm run db:reset` = migrate reset + seed. Admin "Reset demo" button runs the same seeders (guarded by `DEMO_MODE=true`).

---

## 9. Auth Approach

- Auth.js v5 Credentials provider, bcrypt-hashed passwords, JWT session carrying `role` and `organizationId`.
- `middleware.ts` protects `/account/*` (PARTICIPANT or ADMIN) and `/admin/*` (ADMIN only). Server actions re-check the role (defence in depth).
- **Demo accounts shown on the login page** in a "Demo access" card with **one-click fill buttons**:
  - Admin: `admin@demo.culinaire.my` / `Demo@2027`
  - Hotel coordinator (has existing orders): `chef@grandmeridian.demo` / `Demo@2027`
  - Fresh hotel (empty, for a live registration demo): `newhotel@demo.culinaire.my` / `Demo@2027`
- Self-registration creates a PARTICIPANT + Organisation (works in demo).
- `DEMO_MODE` flag shows a slim "Demo environment, no real payments" ribbon.

---

## 10. Deployment Plan

1. Push to a private GitHub repo.
2. Create a Neon project (free) and copy `DATABASE_URL` (pooled) + `DIRECT_URL`.
3. Import the repo into Vercel and set env vars: `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, `DEMO_MODE=true`, `BLOB_READ_WRITE_TOKEN`, `NEXT_PUBLIC_SITE_URL`.
4. Build command: `prisma migrate deploy && next build`. Seed once via `npm run db:reset` against Neon from local.
5. Shareable URL: `culinaire-demo.vercel.app`. Optionally add a custom subdomain later.
6. Add `noindex` (robots + meta) while it's a demo, so it never competes with the real site in search.
7. Before the meeting: reset the demo data and run through the demo script on mobile and desktop.

---

## 11. Risks, Assumptions & Client Questions

### Risks / mitigations
| Risk | Mitigation |
|---|---|
| Demo could be mistaken for the official site or imply real sponsors/hotels | Fictional hotels/sponsors/judges, "Demo" ribbon, `noindex`. Use the Culinaire name/logo only in the private pitch link. Confirm with the client before sharing more widely. |
| Free-tier cold starts (Neon autosuspend) | Open the site ~1 minute before the meeting to warm it up. Neon free resumes in under a second. |
| Slot overselling under concurrency | Transactional submit with row locks. Slots are held only for unpaid orders for 30 minutes. |
| Scope creep before the pitch | Phase 1 is fixed to the checklist. Everything else goes in the Phase 2 roadmap slide. |
| BM translation quality | Translate UI strings fully. Mark content translations as "sample", with professional translation in Phase 2. |
| Image licensing | Only free-licence (Unsplash/Pexels) photos, credited in a credits page. Replace with the client's own photos later. |
| Uploads on serverless | Vercel Blob (free tier). Falls back to base64 in DB for tiny demo proofs if needed. |

### Assumptions
- One active edition at a time. Admin UI in English only. Prices in MYR, timezone Asia/Kuala_Lumpur.
- A "participant account" is typically a **hotel/organisation coordinator** registering many chefs. Individual chefs can also register as "Independent".
- Member vs non-member pricing exists (association members pay less). This is a guess and should be confirmed.
- Approval is manual by the secretariat. Payment is required before approval (except invoice route).

### Questions to ask the client
1. Who registers: hotel coordinators only, or individual chefs/students too? Do participants need their own logins?
2. Are there member/non-member fees, early-bird pricing, or group discounts?
3. Should slots be held when added to cart, at submission, or only after payment/approval? Do you want a waitlist?
4. Which payment gateway do you use today (or plan to)? What share of hotels pay by invoice / bank transfer?
5. What's the approval workflow? Who approves, are there multiple admin roles (finance vs secretariat), and what are the rejection reasons?
6. What per-person or per-hotel limits apply (e.g. a chef can enter max 2 classes, a hotel max 3 per class)?
7. Do you have historical results before 2019 for the Hall of Fame? In what format?
8. Who will maintain content, and do they need BM content for everything or only key pages?
9. Do judges need a scoring portal, or are results entered by the secretariat?
10. Visitor tickets: online only, or also at the door with scan check-in? Any group/school pricing?
11. Do you need certificates generated automatically? Are there official templates and signatories?
12. Domain, hosting and email ownership: who controls `culinairemalaysia.com` DNS and the mailbox?
13. PDPA: what participant data (IC numbers, photos) must be collected, and for how long can it be kept?
14. CM2027 key dates: event dates, venue, registration window and the competition rule book.
15. Brand assets: official logo files, brand colours, photo library from past editions.

---

## Verification (after build)
- `npm run db:reset` seeds cleanly. `npm run build` passes with no type errors.
- Manual e2e on the deployed URL:
  - fresh-hotel login → add 3 classes (incl. team class) → checkout → simulated FPX failure → retry → success → confirmation → email in Mailbox
  - invoice flow + proof upload
  - admin approves part of an order → participant sees updated status + QR
  - full class blocks checkout
  - clone CM2027 → CM2029 draft
  - enter + publish a result → appears in Hall of Fame
  - XLSX export opens in Excel
  - EN/MS switch
  - mobile viewport check
- Lighthouse ≥ 90 on Home, Competition, Hall of Fame.
- Phase 2: Vitest for services (slots/pricing/clone), Playwright for checkout + approval.
