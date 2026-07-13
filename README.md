# AfyaYetu — Kenya's Digital Healthcare Marketplace

*Afya yako, kila siku.*

A full-stack healthcare marketplace for the Kenyan market: patients find and book
verified practitioners and facilities, pay with **M-Pesa (Daraja STK Push)**, chat
securely (payment-gated), receive e-prescriptions and keep lifelong medical
records. Admins run verification, complaints and user management; the Super Admin
gets an executive dashboard, payment administration, audit trail and system
configuration.

Built from the four AfyaYetu requirement documents: Patient module, Service
Provider & Healthcare Practitioner module, Admin, and Super Admin.

## Recent additions

- **Kenyan flag palette** — primary interactive uses Kenya flag green
  (`#006b3f`), accents in flag red (`#bb0000`); the signature strip is a
  black · white · red · white · green horizontal band echoing the flag.
- **Professional public header + content pages** — shared `PublicHeader`
  with Home / About us / FAQ / Contact / Sign in / Create account. New
  pages: `/about`, `/faq` (grouped, accessible collapsible entries), and
  `/contact` (form + reach-us panel + emergency callout).
- **AI health assistant** — floating gold widget on every patient page.
  Kenyan-context symptom triage, red-flag detection (chest pain, stroke,
  suicidal thoughts, anaphylaxis → immediate 999 / 112 notice), session
  persistence per patient. Runs in simulation by default; set
  `OPENAI_API_KEY` for live responses. Every red-flag exchange is
  audit-logged.
- **Business analytics (Admin + Super Admin)** — 12-month revenue and
  bookings trendline, top specialties, patients-by-county heat, revenue
  by product (donut), KPI row (completion / no-show / repeat rate).
  Super Admin gets an extra executive summary card.
- **Enhanced provider search** — filter by minimum rating, minimum
  acceptance rate, maximum cancellation rate. Sort by rating, reviews,
  acceptance, reliability, distance or fee. "Use my location" button
  activates geolocation and switches to distance-based sort. Every card
  shows a recent review preview.
- **Map view with pins** — toggle between list and map on the search
  page. Leaflet + OpenStreetMap drops one pin per verified practitioner
  labelled with fee; popups show rating and a "View & book" link. Map is
  code-swappable for Google Maps at go-live (see `ProviderMap.tsx`
  comment).
- **Personalised recommendations** — `/api/recommendations` scores
  verified providers by patient's county, past specialty history and
  chronic-condition keywords, and surfaces the top six.
- **Online / offline presence** — every dashboard session pings
  `/api/presence` every 60 seconds; messages show green / amber / grey
  dots on each contact (online < 2 min, away < 15 min, otherwise
  offline), plus "Online" chip on the active thread header.
- **Patient medical images & documents** — upload referrals, scan
  images, lab reports, insurance and SHA cards; shared automatically
  with the clinician treating them during an active appointment.
- **Practitioner onboarding & compliance wizard** — progress %, per-doc
  upload with expiry tracking, admin per-document approval in the
  Verification centre.
- **Admin homepage banners** — upload landing-page banners; active ones
  appear on the public home in sort order.

## Stack

| Layer | Technology |
|---|---|
| Frontend + backend | Next.js 14 (App Router) + TypeScript |
| Styling | Tailwind CSS 3 |
| Database | Prisma ORM — SQLite locally, PostgreSQL in production |
| Auth | JWT (jose) in httpOnly cookies, bcrypt password hashing, role-based middleware |
| Payments | Safaricom Daraja M-Pesa STK Push + callback verification, with a built-in simulation mode until keys are configured |

## Run it locally

```bash
npm install
npx prisma db push      # creates prisma/dev.db
npm run db:seed         # counties, specialties, demo accounts
npm run dev             # http://localhost:3000
```

### Demo accounts (password for all: `Afya@2026`)

| Role | Email |
|---|---|
| Patient | patient@demo.co.ke |
| Doctor (verified) | amina@demo.co.ke |
| Doctor (pending verification) | newdoc@demo.co.ke |
| Facility | facility@demo.co.ke |
| Admin | admin@afyayetu.co.ke |
| Super Admin | superadmin@afyayetu.co.ke |

### M-Pesa modes

- **Simulation (default)** — no Daraja credentials in `.env`; STK pushes are
  simulated and complete automatically after ~8 seconds so every flow
  (booking, payment-gated chat, receipts, earnings) works end-to-end.
- **Live** — fill `MPESA_*` in `.env` (sandbox or production) and set
  `MPESA_CALLBACK_BASE_URL` to a publicly reachable HTTPS URL. Payment state
  then changes **only** via the signed Daraja callback — never from the client.

See **GOING-LIVE.md** for the full path to production in Kenya.

## Module map

| Area | Routes |
|---|---|
| Public | `/` landing, `/login`, `/register` (patient / practitioner / facility) |
| Patient | `/patient` dashboard, `/patient/search`, `/patient/providers/[id]` (book + pay), `/patient/appointments`, `/patient/records`, `/patient/messages` |
| Provider | `/provider` appointments workflow, `/provider/profile` fees & availability, `/provider/earnings`, `/provider/messages` |
| Admin | `/admin` overview, `/admin/verification` licence approvals, `/admin/users`, `/admin/complaints` |
| Super Admin | `/superadmin` executive dashboard, `/superadmin/payments`, `/superadmin/audit`, `/superadmin/settings` |

## Key guarantees

- Providers appear in patient search **only after** an admin verifies their
  licence (KMPDC / NCK / COC / PPB / KMLTTB registration captured at signup).
- Appointments confirm **only after** server-verified payment.
- Chat is locked until payment is verified server-side (24h window, configurable).
- Every login, payment, record access, verification decision and setting change
  is written to the immutable audit log (Kenya Data Protection Act, 2019).
