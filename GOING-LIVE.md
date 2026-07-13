# Going Live — AfyaYetu (Kenya)

This is the complete, in-order path from "works on my computer" to "patients
are booking and paying with M-Pesa at my own domain". Follow it top to bottom.
Steps marked 💰 cost money; everything else is free.

**The shape of the setup:** AfyaYetu is one Next.js application — frontend,
API and payment webhooks in a single deployable — plus a PostgreSQL database.
One host runs the app; Safaricom's Daraja API talks to it over HTTPS.

| Piece | What it is | Where it goes |
|---|---|---|
| **App** | This folder — pages, APIs, M-Pesa integration | Render / Railway (free tier to start) |
| **Database** | PostgreSQL (replaces the local SQLite file) | Neon or the host's managed Postgres |
| **Payments** | Safaricom Daraja (M-Pesa) | https://developer.safaricom.co.ke |

---

## Part 1 — Accounts you need (30 minutes)

1. **Safaricom Daraja** — takes the M-Pesa payments → https://developer.safaricom.co.ke
2. **GitHub** — stores the code so the host can deploy it → https://github.com
3. **Render** (or Railway) — runs the app → https://render.com
4. **Neon** — free managed PostgreSQL → https://neon.tech
5. 💰 **A domain name** (~KES 1,000–2,000/year) — e.g. `afyayetu.co.ke` from
   a KeNIC-accredited registrar (Truehost, HostPinnacle, Safaricom Domains…).
   `.co.ke` needs no special paperwork.
6. 💰 **M-Pesa PayBill or Till number** — apply through your bank or at
   https://www.safaricom.co.ke/business (Lipa na M-Pesa). You need a registered
   business (BN or LTD) and KRA PIN. This is the number patients actually pay.

## Part 2 — Prove it works locally first (30 minutes)

Do a full dress rehearsal on your computer. Out of the box the app runs in
**simulation mode** — no Daraja keys needed, payments auto-complete in ~8s.

1. ```bash
   npm install
   npx prisma db push
   npm run db:seed
   npm run dev          # http://localhost:3000
   ```
2. Sign in as the patient (`patient@demo.co.ke` / `Afya@2026`) → Find care →
   pick Dr. Amina → book an appointment → watch the "STK push" complete and
   the receipt appear.
3. Sign in as the doctor (`amina@demo.co.ke`) → Confirm the appointment →
   walk it through Check in → Start consultation → Complete → issue a
   prescription.
4. Back as the patient: the prescription is under **Records & prescriptions**.
5. Sign in as `admin@afyayetu.co.ke` → Verification centre → approve
   Dr. Brian Ochieng (the seeded pending doctor) — he immediately appears in
   patient search.
6. Sign in as `superadmin@afyayetu.co.ke` → check Payments, Audit logs and
   System settings.

If all of that works, everything after this is just moving the same thing
onto the internet.

## Part 3 — Rehearse real M-Pesa on the Daraja sandbox (1 hour)

Still free, still fake money — but now the real Safaricom API is in the loop.

1. In the Daraja portal: **My Apps → Add a new app**, tick *Lipa na M-Pesa
   Sandbox*. Copy the **Consumer Key** and **Consumer Secret**.
2. Get the sandbox **Passkey** from Daraja's *Test Credentials* page
   (shortcode `174379`).
3. Daraja must be able to reach your machine for the payment confirmation
   callback. In a second terminal:
   ```bash
   npx ngrok http 3000     # or: cloudflared tunnel --url http://localhost:3000
   ```
   Copy the `https://…` URL it prints.
4. Fill `.env`:
   ```
   MPESA_ENV="sandbox"
   MPESA_CONSUMER_KEY="..."
   MPESA_CONSUMER_SECRET="..."
   MPESA_SHORTCODE="174379"
   MPESA_PASSKEY="..."
   MPESA_CALLBACK_BASE_URL="https://your-ngrok-url"
   ```
5. Restart `npm run dev`, book again as the patient using the sandbox test
   phone number `254708374149`. The payment now goes through Safaricom's
   sandbox and confirms via the callback — check it under Super Admin →
   Payments (no more "(sim)" tag).

## Part 4 — Put the code on GitHub (15 minutes)

```bash
cd "D:\Afya yetu 1\afyayetu"
git init
git add .
git commit -m "AfyaYetu healthcare marketplace"
```

Create a **private** GitHub repository and push. `.gitignore` already excludes
your secrets (`.env`) and the local database — **never remove those lines**.

## Part 5 — Create the production database (15 minutes)

SQLite is perfect locally but production needs PostgreSQL.

1. Neon → New project (region: closest to Kenya, e.g. Frankfurt/eu-central) →
   copy the connection string (`postgresql://...`).
2. One-line code change — in `prisma/schema.prisma`:
   ```prisma
   datasource db {
     provider = "postgresql"   // was "sqlite"
     url      = env("DATABASE_URL")
   }
   ```
   Commit and push. (Locally you can keep using SQLite by leaving your `.env`
   as is; the provider line only matters where you run against Postgres.)

## Part 6 — Deploy the app to Render (30 minutes)

1. Render Dashboard → **New → Web Service** → connect the GitHub repo.
2. Settings:
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
3. Environment variables (Render → Environment):
   ```
   DATABASE_URL   = the Neon connection string
   JWT_SECRET     = a long random string (run: openssl rand -hex 32)
   MPESA_ENV      = sandbox            (until Part 7)
   MPESA_CONSUMER_KEY / MPESA_CONSUMER_SECRET / MPESA_PASSKEY = sandbox values
   MPESA_SHORTCODE = 174379
   MPESA_CALLBACK_BASE_URL = https://<your-app>.onrender.com
   ```
4. Deploy. `npm run build` runs `prisma db push` automatically, which creates
   the tables in Neon on first deploy.
5. Seed production once (Render → Shell): `npm run db:seed`, then **change
   every demo password immediately** — or delete the demo accounts and
   register fresh ones.
6. Repeat the Part 2 dress rehearsal at the Render URL.

## Part 7 — Switch M-Pesa to production 💰 (1–2 weeks, mostly waiting)

1. In the Daraja portal open your app → **Go Live**. You'll need:
   - Your **PayBill/Till number** (Part 1, step 6)
   - The **M-Pesa administrator letter** from Safaricom business support
   - Company registration documents + KRA PIN
2. Safaricom reviews and issues **production** Consumer Key/Secret and Passkey.
3. Update the Render environment:
   ```
   MPESA_ENV      = production
   MPESA_SHORTCODE = your real PayBill/Till
   MPESA_CONSUMER_KEY / SECRET / PASSKEY = production values
   MPESA_CALLBACK_BASE_URL = https://www.afyayetu.co.ke   (your real domain, Part 8)
   ```
4. Make one **real KES 10 booking** yourself end-to-end, confirm the receipt
   appears in Super Admin → Payments and reconcile it in the M-Pesa
   organisation portal. Refund yourself from there if you like.

## Part 8 — Your own domain (1 hour)

1. Buy `afyayetu.co.ke` (or your name) at a KeNIC registrar.
2. Render → your service → Settings → **Custom Domains** → add it, then create
   the CNAME record the panel shows at your registrar. HTTPS is automatic.
3. Update `MPESA_CALLBACK_BASE_URL` to the new domain and redeploy.

## Part 9 — Kenyan compliance before real patients (important)

- **Register as a data controller/processor with the ODPC** (Office of the
  Data Protection Commissioner — https://www.odpc.go.ke). Mandatory for
  health data under the Data Protection Act, 2019; registration is online
  and inexpensive.
- Health records are **sensitive personal data**: keep the audit log on
  (it already records every record access), publish a privacy policy, and
  obtain patient consent at registration (the registration flow already
  includes T&C acceptance).
- Only list practitioners you have actually verified against the public
  registers: KMPDC (kmpdc.go.ke), NCK, COC, PPB, KMLTTB. The Verification
  centre is built for exactly this — check the register, then click Approve.
- Keep the platform out of emergencies (the site already says "call 999/112").
- Talk to SHA (Social Health Authority) about claims integration only once
  you have volume — the schema already stores SHA numbers and accreditation.

## Part 10 — Go-live checklist

- [ ] `JWT_SECRET` is a fresh random value (not the one in this repo)
- [ ] Demo accounts deleted or passwords rotated
- [ ] `MPESA_ENV=production`, real shortcode, callback on your HTTPS domain
- [ ] One real low-value payment tested and reconciled
- [ ] ODPC registration submitted
- [ ] Neon database backups enabled (Settings → enable point-in-time restore)
- [ ] Super Admin → Settings: commission %, chat fee and chat window set to
      your real business numbers

**Day-to-day once live:** Admin console for verification queues and
complaints; Super Admin → Payments to reconcile against the M-Pesa portal
each evening. Every action is in the audit log if a dispute ever comes up.
