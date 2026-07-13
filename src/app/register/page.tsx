"use client";
import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

const CATEGORIES = [
  "Medical Doctor", "Specialist Doctor", "Dentist", "Clinical Officer", "Registered Nurse",
  "Midwife", "Pharmacist", "Laboratory Technologist", "Physiotherapist", "Nutritionist",
  "Clinical Psychologist", "Counsellor", "Optometrist", "Radiographer",
];
const FACILITY_TYPES = [
  "Hospital", "Medical Centre", "Clinic", "Dispensary", "Pharmacy", "Laboratory",
  "Imaging Centre", "Nursing Home", "Home Healthcare Agency", "Ambulance Company", "Patient Transport (Medical Shuttle)",
  "Childcare Centre / Daycare", "Aged Care Facility",
  "Rehabilitation Centre", "Mental Health Centre", "Mortuary", "Funeral Home",
];

function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [type, setType] = useState<"PATIENT" | "PRACTITIONER" | "FACILITY">(
    params.get("type") === "provider" ? "PRACTITIONER" : "PATIENT"
  );
  const [counties, setCounties] = useState<{ id: number; name: string }[]>([]);
  const [specialties, setSpecialties] = useState<{ id: string; name: string }[]>([]);
  const [form, setForm] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/meta").then((r) => r.json()).then((d) => {
      setCounties(d.counties || []);
      setSpecialties(d.specialties || []);
    });
  }, []);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, accountType: type }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setError(data.error || "Registration failed");
    router.push(data.redirect);
  }

  return (
    <main className="min-h-screen bg-[var(--pine-deep)] px-4 py-10">
      <div className="mx-auto w-full max-w-2xl">
        <Link href="/" className="mb-6 block text-center font-display text-3xl font-bold text-white">
          AfyaYetu
        </Link>
        <div className="card p-8">
          <h1 className="font-display text-2xl font-semibold">Create your account</h1>
          <p className="mt-1 text-sm text-emerald-950/60">
            Patients book care. Practitioners and facilities are verified before going live.
          </p>

          <div className="mt-5 grid grid-cols-3 gap-2" role="tablist" aria-label="Account type">
            {([
              ["PATIENT", "Patient"],
              ["PRACTITIONER", "Practitioner"],
              ["FACILITY", "Facility"],
            ] as const).map(([value, label]) => (
              <button
                key={value}
                role="tab"
                aria-selected={type === value}
                onClick={() => setType(value)}
                className={`rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                  type === value
                    ? "bg-[var(--pine)] text-white"
                    : "border border-emerald-900/15 bg-white text-emerald-950/70 hover:bg-[var(--sage)]"
                }`}
                type="button"
              >
                {label}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label">{type === "FACILITY" ? "Facility name" : "Full name"}</label>
                <input required className="input" onChange={set("fullName")} />
              </div>
              <div>
                <label className="label">Email</label>
                <input type="email" required className="input" onChange={set("email")} />
              </div>
              <div>
                <label className="label">Phone (M-Pesa)</label>
                <input required placeholder="07XX XXX XXX" className="input" onChange={set("phone")} />
              </div>
              <div>
                <label className="label">Password</label>
                <input type="password" required minLength={8} className="input" onChange={set("password")} />
              </div>
              <div>
                <label className="label">County</label>
                <select className="input" onChange={set("county")} defaultValue="">
                  <option value="" disabled>Select county</option>
                  {counties.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
                </select>
              </div>
            </div>

            {type === "PATIENT" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">National ID (for KYC)</label>
                  <input className="input" onChange={set("nationalId")} />
                </div>
                <div>
                  <label className="label">Date of birth</label>
                  <input type="date" className="input" onChange={set("dateOfBirth")} />
                </div>
              </div>
            )}

            {type === "PRACTITIONER" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Professional category</label>
                  <select className="input" onChange={set("category")} defaultValue="Medical Doctor">
                    {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Specialty</label>
                  <select className="input" onChange={set("specialty")} defaultValue="General Practice">
                    {specialties.map((s) => <option key={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Registration no. (e.g. KMPDC/12345)</label>
                  <input required className="input" onChange={set("registrationNumber")} />
                </div>
                <div>
                  <label className="label">Practising licence no.</label>
                  <input required className="input" onChange={set("licenceNumber")} />
                </div>
                <div>
                  <label className="label">Consultation fee (KES)</label>
                  <input type="number" min={0} className="input" onChange={set("consultationFee")} />
                </div>
                <div>
                  <label className="label">Years of experience</label>
                  <input type="number" min={0} className="input" onChange={set("yearsExperience")} />
                </div>
              </div>
            )}

            {type === "FACILITY" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Facility type</label>
                  <select className="input" onChange={set("facilityType")} defaultValue="Clinic">
                    {FACILITY_TYPES.map((f) => <option key={f}>{f}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Business registration no.</label>
                  <input required className="input" onChange={set("registrationNumber")} />
                </div>
                <div>
                  <label className="label">Facility licence (MOH)</label>
                  <input required className="input" onChange={set("facilityLicence")} />
                </div>
                <div>
                  <label className="label">KRA PIN</label>
                  <input className="input" onChange={set("kraPin")} />
                </div>
              </div>
            )}

            {type !== "PATIENT" && (
              <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                Your account will show as <strong>Pending verification</strong> until our team confirms your
                licence with the relevant regulator (KMPDC, NCK, COC, PPB, KMLTTB…). You can sign in meanwhile.
              </p>
            )}

            {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
            <button className="btn-primary w-full" disabled={busy}>
              {busy ? "Creating account…" : "Create account"}
            </button>
          </form>
          <p className="mt-4 text-center text-sm text-emerald-950/60">
            Already registered? <Link className="font-semibold text-[var(--pine)]" href="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </main>
  );
}

export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterForm />
    </Suspense>
  );
}
