# AfyaYetu — System Documentation

*Afya yako, kila siku* — "Your health, every day."

AfyaYetu is a digital healthcare marketplace and care-coordination platform
built for the Kenyan market. It connects patients with **licence-verified**
doctors, nurses, clinics, hospitals, pharmacies, laboratories, ambulance
operators and home/aged/child-care providers across all 47 counties — with
**M-Pesa payments**, telehealth, electronic records, and a full administrative
back office.

- **Repository:** https://github.com/gicheruharrisonw-dot/afyayetu
- **Status:** Working MVP / prototype (runs locally end-to-end in simulation mode)
- **Live at (dev):** http://localhost:3000

---

## 1. What the system is

AfyaYetu is a **two-sided marketplace plus care-request platform**:

- **Demand side** — patients (and the family members they care for) search,
  book, pay, consult, request services, and keep health records.
- **Supply side** — practitioners and facilities register, upload compliance
  documents, get verified, appear in search, and fulfil bookings and requests.
- **Operator side** — AfyaYetu admins verify providers, manage the platform,
  and monitor the whole ecosystem; a super admin has system-wide control.

Everything a provider does is gated by **admin verification** — no unverified
doctor or facility can appear to patients — and every sensitive action is
written to an immutable **audit log**.

---

## 2. Technology

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) — one app for frontend + API |
| Language | TypeScript (strict) |
| UI | React 18, Tailwind CSS 3, custom design system (Kenyan-flag palette) |
| Database | Prisma ORM — SQLite in dev, PostgreSQL in production (one-line swap) |
| Auth | JWT (jose) in httpOnly cookies, bcrypt password hashing, role-based middleware |
| Payments | Safaricom Daraja **M-Pesa STK Push** with a built-in **simulation mode** |
| Files | Local upload store with access-control (public bucket + secure/ACL bucket) |
| AI | AI health assistant (OpenAI-optional, with an offline rule-based fallback) |
| Maps/geo | 47-county centroid table for distance/"near me" ranking |

**Simulation mode:** with no external keys configured, M-Pesa payments
auto-complete and the AI assistant uses a rule-based responder, so the entire
product works end-to-end for demos and testing. Adding real keys switches each
subsystem to live with no code changes.

---

## 3. Roles

| Role | Who | Home |
|---|---|---|
| **PATIENT** | Individuals and families | `/patient` |
| **PRACTITIONER** | Doctors, nurses, clinical officers, pharmacists, etc. | `/provider` |
| **FACILITY** | Hospitals, clinics, pharmacies, labs, ambulance/home-care agencies… | `/provider` |
| **ADMIN** | AfyaYetu operations team | `/admin` |
| **SUPER_ADMIN** | Platform owner / national administrator | `/superadmin` |

Routes are protected by middleware; each protected prefix checks the JWT role.
Suspended accounts are rejected at the session layer.

---

## 4. Modules

### 4.1 Public site
- **Landing page** — Mount Kenya hero (illustration, or an admin-uploaded
  photo), verified-provider count, featured providers, admin-managed **banners**
  (health campaigns), a **Service Finder** (search by service + county), and a
  compliance/trust section.
- **About, FAQ, Contact** pages with a shared professional header/footer.
- **Register / Login / Forgot / Reset** — role-based sign-up (patient /
  practitioner / facility). Sign-up collects only the basics; licence, fee and
  business details are collected afterward in onboarding.

### 4.2 Patient portal (`/patient`)
- **Dashboard** — health summary (upcoming, completed, active prescriptions,
  outstanding KES), **health alerts**, next appointment, **medication reminders**,
  quick actions, profile summary, and an **Emergency SOS** button.
- **Find care** — search verified practitioners by specialty, county,
  telemedicine, home visits, max fee, **rating, acceptance & cancellation
  rates**, and **distance / near-me**; list and **map** views.
- **eHealth hub** — a filterable **telehealth doctor** search (specialty, name,
  home-visits) and a filterable **facility service-provider** search
  (pharmacy, lab, radiology, DNA, ambulance, home nursing…) by location,
  availability (24/7), rating and reliability; plus referral quick-actions and
  a pharmacy-delivery entry.
- **Appointments** — book, pay (M-Pesa), reschedule, cancel (with policy), rate
  completed visits, report a concern, and see payment/acceptance status.
- **Records & prescriptions** — medical records timeline, prescriptions, and
  **medical images & documents** (upload referrals/scans/lab reports; shared
  automatically with the practitioner during an active booking).
- **Other services** — request ambulance hire, patient transport, home nursing,
  childcare, aged-care, **pharmacy delivery** (prescription upload), lab tests,
  radiology and DNA tests; each routed to a **verified facility** with a
  provider picker (rating / acceptance / 24-7 / nearest) and search.
- **Request care** — a full care catalogue across 8 categories: Home Care,
  Personal Care, Community Care, Emergency Care, Rehabilitation, Specialist Care,
  Diagnostics, and Care Packages — each request routed to matching verified
  providers.
- **Child & maternal care** — register children, track the Kenya **KEPI
  immunisation schedule** (due vs upcoming), and book paediatric/midwifery/
  maternity/nutrition specialists.
- **Aged care** — register elders (conditions, mobility) and book doctor visits
  or home nursing on their behalf.
- **Family care** — next of kin & emergency contacts; care recipient details.
  Any appointment or service can be booked **for a family member**.
- **Messages** — payment-gated 1:1 chat with practitioners, with online/offline
  presence.
- **My profile** — personal info, address, care recipient, health & insurance
  (allergies, chronic conditions, SHA number), and **profile-photo upload**.
- **Emergency SOS** — 999/112 one-tap call, a responder **medical card** (blood
  group, allergies, conditions, SHA), tappable emergency contacts, and
  "book an ambulance". Reachable from the dashboard and the mobile bottom bar.
- **Mobile bottom quick-actions bar** — SOS · Find care · Book · Messages ·
  Profile (phones only).
- **AI Health Assistant** — floating chat bot for symptom guidance and
  when-to-see-a-doctor advice (never diagnoses; escalates red-flag symptoms to
  999/112).

### 4.3 Practitioner / Facility portal (`/provider`)
- **Dashboard & appointments** — verification banner if pending; confirm /
  check-in / start / complete workflow; issue prescriptions; view the patient's
  shared medical documents.
- **Onboarding & compliance** — a guided wizard: enter professional/facility
  details (registration & licence numbers, fees, experience / business
  registration, MOH licence, KRA PIN), then **upload compliance evidence**
  (KMPDC / NCK / COC / PPB / KMLTTB / KNDI licences for practitioners; MOH
  licence, business registration and type-specific licences — pharmacy, lab,
  childcare, aged-care — for facilities). Shows a progress %, per-document
  status (pending/approved/rejected/expired) with **expiry tracking**.
- **Profile & availability** — bio, languages, fees, telemedicine/home-visit
  flags, weekly availability, services.
- **Earnings** — completed-payment transactions, platform commission, net payable.
- **Messages** and **My profile**.

Facilities additionally receive **service/care requests** routed to them and
can move them DISPATCHED → IN_PROGRESS → COMPLETED.

### 4.4 Admin console (`/admin`)
- **Overview** — operational data-viz (bookings by weekday, providers by
  specialty, after-hours share, revenue).
- **Business analytics** — revenue trends, top specialties, patients by county,
  utilisation, repeat rate, completion/no-show rates.
- **Verification centre** — per-document approval of practitioner & facility
  compliance evidence, then a profile-level VERIFY / REJECT / UNDER-REVIEW /
  SUSPEND decision. Verified providers appear in patient search immediately.
- **Users** — search, suspend, activate (admins are protected).
- **Banners** — upload/manage homepage banners and the **homepage hero photo**.
- **Complaints** and **Support tickets** workflows.

### 4.5 Super Admin (`/superadmin`)
- **Executive dashboard** — live platform intelligence.
- **Control centre** — the full system-wide capability map (users, orgs,
  providers, patients, appointments, master data, finance, analytics, content,
  security, integrations, AI, global admin); live links + roadmap labels.
- **Business analytics**, **Payments** (full M-Pesa ledger), **Audit logs**,
  **System settings** (commission %, chat fee, cancellation window…).
- **Master data** — manage **medical specialties** (add / rename / delete with
  in-use guard; renames cascade to practitioners) and view the 47 counties.
  Mutations are **SUPER_ADMIN-only**.

---

## 5. Data model (Prisma)

Core entities (SQLite dev / PostgreSQL prod):

- **User** (role, name, email, phone, photo, status, lastSeen) with one of
  **PatientProfile / PractitionerProfile / FacilityProfile**.
- **Appointment** (patient ↔ provider, type, for-member, date/time, fee,
  status machine) → **Payment** (M-Pesa), **Prescription** (+ items),
  **Review**.
- **ComplianceDocument** (provider licence evidence, status, expiry),
  **MedicalDocument** (patient-owned images/docs, ACL-checked).
- **ServiceRequest** (ambulance, pharmacy, lab, radiology, DNA, home/personal/
  community/emergency/rehab/specialist/diagnostic care & packages) → routed to a
  verified **facility**, with status and optional prescription upload.
- **Child** (KEPI immunisation), **Elder** (aged care), **NextOfKin**.
- **Conversation / Message** (payment-gated chat), **Notification**.
- **Banner**, **Ticket**, **Complaint**, **AuditLog**, **SystemSetting**,
  **County**, **Specialty**, **AiChatSession / AiChatMessage**.

---

## 6. Key flows

**Booking & payment**
1. Patient books a verified practitioner (optionally *for a family member*).
2. Appointment created `PENDING_PAYMENT`; an **M-Pesa STK Push** is initiated.
3. Payment verified server-side (or simulated) → appointment moves to `PENDING`.
4. Practitioner confirms → checks in → completes → issues a prescription.

**Provider verification**
1. Practitioner/facility registers with basics, then completes onboarding
   (details + document uploads).
2. Admin reviews each document, approves/rejects, then verifies the profile.
3. Only `VERIFIED` providers appear in patient search & matching.

**Service / care request**
1. Patient picks a service or care type → sees **matching verified facilities**
   ranked by rating / acceptance / 24-7 / distance.
2. Request created and routed to the chosen facility (or left for coordinator
   assignment); facility advances the status.

**Payment-gated chat**
- Messaging opens only after a booking relationship exists; the model supports
  an unlock window (configurable) after which it becomes read-only.

**Emergency**
- SOS surfaces 999/112, the patient's medical card and emergency contacts, and
  a one-tap ambulance request.

---

## 7. Security & compliance

- JWT httpOnly cookies, bcrypt hashing, role-based route middleware.
- **Secure file bucket** with per-file access control: medical documents are
  viewable only by the owner, uploader, an admin, or a practitioner with an
  active booking; compliance docs only by their owner + admins; prescription
  uploads only by the patient + assigned pharmacy. Every secure read is
  audit-logged.
- Immutable **audit log** on logins, payments, verification decisions, record
  access, setting changes, service requests, and more.
- Built for the **Kenya Data Protection Act, 2019**; provider verification is
  checked against KMPDC / NCK / COC / PPB / KMLTTB / KNDI registers before
  approval. The platform is explicitly **not for emergencies** (directs to
  999/112).

---

## 8. Running it locally

```bash
npm install
npx prisma db push        # create the SQLite database
npm run db:seed           # counties, specialties, demo accounts & data
npm run dev               # http://localhost:3000
```

Production build: `npm run build && npm start`.
See **GOING-LIVE.md** for the full path to production (PostgreSQL on Neon,
hosting on Render, Daraja go-live, ODPC registration, etc.).

### Demo accounts (password: `Afya@2026`)

| Role | Email |
|---|---|
| Patient | patient@demo.co.ke |
| Doctor (verified) | amina@demo.co.ke |
| Doctor (pending verification) | newdoc@demo.co.ke |
| Facility | facility@demo.co.ke |
| Admin | admin@afyayetu.co.ke |
| Super Admin | superadmin@afyayetu.co.ke |

### Environment (all optional in dev)
- `DATABASE_URL` — SQLite locally; PostgreSQL in prod.
- `JWT_SECRET` — set a long random value before going live.
- `MPESA_*` — Daraja credentials; without them, payments simulate.
- `OPENAI_API_KEY` — for live AI; without it, the assistant uses the rule-based fallback.

---

## 9. Project structure

```
src/
  app/
    page.tsx                 landing
    about|faq|contact/       public content
    login|register|...       auth
    patient/                 patient portal (dashboard, search, ehealth,
                             appointments, records, services, request-care,
                             childcare, agedcare, family, messages, profile)
    provider/                practitioner & facility portal
    admin/                   admin console
    superadmin/              super admin (control centre, master data, …)
    api/                     all REST endpoints (auth, appointments, payments,
                             providers, service-providers, service-requests,
                             medical-docs, compliance, admin/*, ai-chat, …)
  components/                Shell, PublicHeader, Illustrations, EmergencySOS,
                             MobileQuickBar, AIHealthBot, ProfilePage, …
  lib/                       db, auth, mpesa, files, aichat, kenya-geo, audit
prisma/                      schema.prisma, seed, dev.db
uploads/                     public/ (banners, photos) & secure/ (medical, compliance)
```

---

## 10. Roadmap (not yet built)

Larger items from the national-scale vision, extensible on the current
foundation: SHA/NHIF claims integration, ICD-10/11 diagnoses & full EMR,
video-consultation calls, SMS/WhatsApp/email channels, remote patient
monitoring & wearables, national health ID & cross-hospital record sharing,
disease surveillance, insurance/billing & refunds, developer tools (API keys,
webhooks), and admin dispatch tooling (caregiver assignment, live tracking,
care plans). The Super Admin **Control Centre** maps all of these with clear
live/roadmap labels.

---

*Built with the Kenyan patient in mind — verified care, M-Pesa payments, and
lifelong records, from Mombasa to Mandera.*
