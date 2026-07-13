"use client";
import { useEffect, useState } from "react";
import { StatusBadge } from "@/components/Shell";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const defaultAvailability = () =>
  DAYS.map(() => ({ enabled: false, startTime: "08:00", endTime: "17:00" }));

export default function ProviderProfilePage() {
  const [me, setMe] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  const [biography, setBiography] = useState("");
  const [languages, setLanguages] = useState("");
  const [consultationFee, setConsultationFee] = useState("0");
  const [telemedicineFee, setTelemedicineFee] = useState("0");
  const [homeVisitFee, setHomeVisitFee] = useState("0");
  const [offersTelemedicine, setOffersTelemedicine] = useState(false);
  const [offersHomeVisits, setOffersHomeVisits] = useState(false);
  const [availability, setAvailability] = useState<any[]>(defaultAvailability());

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/me");
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not load your profile");
        setMe(data.user);
        const p = data.user?.practitionerProfile;
        if (p) {
          setBiography(p.biography || "");
          setLanguages(p.languages || "");
          setConsultationFee(String(p.consultationFee ?? 0));
          setTelemedicineFee(String(p.telemedicineFee ?? 0));
          setHomeVisitFee(String(p.homeVisitFee ?? 0));
          setOffersTelemedicine(!!p.offersTelemedicine);
          setOffersHomeVisits(!!p.offersHomeVisits);
          const existing = data.user?.availability || p.availability || [];
          if (existing.length > 0) {
            setAvailability(
              DAYS.map((_, day) => {
                const row = existing.find((a: any) => a.dayOfWeek === day);
                return row
                  ? { enabled: true, startTime: row.startTime, endTime: row.endTime }
                  : { enabled: false, startTime: "08:00", endTime: "17:00" };
              })
            );
          }
        }
      } catch (e: any) {
        setError(e.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  function updateDay(index: number, field: string, value: any) {
    setAvailability((prev) => prev.map((d, i) => (i === index ? { ...d, [field]: value } : d)));
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setSaved(false);
    setError("");
    const res = await fetch("/api/provider/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        biography,
        languages,
        consultationFee: Number(consultationFee) || 0,
        telemedicineFee: Number(telemedicineFee) || 0,
        homeVisitFee: Number(homeVisitFee) || 0,
        offersTelemedicine,
        offersHomeVisits,
        availability: availability
          .map((d, i) => ({ ...d, dayOfWeek: i }))
          .filter((d) => d.enabled)
          .map((d) => ({ dayOfWeek: d.dayOfWeek, startTime: d.startTime, endTime: d.endTime })),
      }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setError(data.error || "Could not save your profile");
    setSaved(true);
  }

  if (loading) return <p className="text-sm text-emerald-950/60">Loading your profile…</p>;

  const facility = me?.facilityProfile;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Profile &amp; availability</h1>
        <p className="mt-1 text-sm text-emerald-950/60">
          Keep your public profile and working hours up to date so patients can find and book you.
        </p>
      </div>

      {error && <div className="card border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}

      {facility ? (
        <div className="card p-6">
          <h2 className="font-display text-xl font-semibold">Facility profile</h2>
          <p className="mt-1 text-sm text-emerald-950/60">
            Facility details are set during registration. Contact support to change them.
          </p>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-4 border-t border-emerald-900/5 pt-3">
              <dt className="text-emerald-950/60">Facility type</dt>
              <dd className="font-semibold">{facility.facilityType}</dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-emerald-900/5 pt-3">
              <dt className="text-emerald-950/60">Registration number</dt>
              <dd className="font-semibold">{facility.registrationNumber}</dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-emerald-900/5 pt-3">
              <dt className="text-emerald-950/60">Facility licence</dt>
              <dd className="font-semibold">{facility.facilityLicence}</dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-emerald-900/5 pt-3">
              <dt className="text-emerald-950/60">County</dt>
              <dd className="font-semibold">{facility.county}</dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-emerald-900/5 pt-3">
              <dt className="text-emerald-950/60">Verification</dt>
              <dd><StatusBadge status={facility.verification} /></dd>
            </div>
          </dl>
        </div>
      ) : (
        <form onSubmit={save} className="space-y-6">
          <div className="card space-y-4 p-6">
            <h2 className="font-display text-xl font-semibold">About you</h2>
            <div>
              <label className="label" htmlFor="biography">Biography</label>
              <textarea
                id="biography"
                rows={4}
                className="input"
                value={biography}
                onChange={(e) => setBiography(e.target.value)}
                placeholder="A short introduction patients will see on your profile"
              />
            </div>
            <div>
              <label className="label" htmlFor="languages">Languages</label>
              <input
                id="languages"
                className="input"
                value={languages}
                onChange={(e) => setLanguages(e.target.value)}
                placeholder="English, Kiswahili"
              />
            </div>
          </div>

          <div className="card space-y-4 p-6">
            <h2 className="font-display text-xl font-semibold">Fees &amp; services</h2>
            <p className="text-sm text-emerald-950/60">
              Fees are in KES. Changing fees affects new bookings only.
            </p>
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label className="label" htmlFor="consultationFee">Consultation fee</label>
                <input
                  id="consultationFee"
                  type="number"
                  min={0}
                  className="input"
                  value={consultationFee}
                  onChange={(e) => setConsultationFee(e.target.value)}
                />
              </div>
              <div>
                <label className="label" htmlFor="telemedicineFee">Telemedicine fee</label>
                <input
                  id="telemedicineFee"
                  type="number"
                  min={0}
                  className="input"
                  value={telemedicineFee}
                  onChange={(e) => setTelemedicineFee(e.target.value)}
                />
              </div>
              <div>
                <label className="label" htmlFor="homeVisitFee">Home visit fee</label>
                <input
                  id="homeVisitFee"
                  type="number"
                  min={0}
                  className="input"
                  value={homeVisitFee}
                  onChange={(e) => setHomeVisitFee(e.target.value)}
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-6">
              <label className="flex items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={offersTelemedicine}
                  onChange={(e) => setOffersTelemedicine(e.target.checked)}
                />
                Offers telemedicine
              </label>
              <label className="flex items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={offersHomeVisits}
                  onChange={(e) => setOffersHomeVisits(e.target.checked)}
                />
                Offers home visits
              </label>
            </div>
          </div>

          <div className="card space-y-3 p-6">
            <h2 className="font-display text-xl font-semibold">Weekly availability</h2>
            <p className="text-sm text-emerald-950/60">
              Tick the days you work and set your hours. Only ticked days are bookable.
            </p>
            <div className="space-y-2">
              {DAYS.map((day, i) => (
                <div key={day} className="flex flex-wrap items-center gap-3 rounded-xl bg-[var(--msafi)] px-4 py-2">
                  <label className="flex w-32 items-center gap-2 text-sm font-semibold">
                    <input
                      type="checkbox"
                      checked={availability[i].enabled}
                      onChange={(e) => updateDay(i, "enabled", e.target.checked)}
                    />
                    {day}
                  </label>
                  <input
                    type="time"
                    aria-label={`${day} start time`}
                    className="input !w-32"
                    value={availability[i].startTime}
                    onChange={(e) => updateDay(i, "startTime", e.target.value)}
                    disabled={!availability[i].enabled}
                  />
                  <span className="text-xs text-emerald-950/50">to</span>
                  <input
                    type="time"
                    aria-label={`${day} end time`}
                    className="input !w-32"
                    value={availability[i].endTime}
                    onChange={(e) => updateDay(i, "endTime", e.target.value)}
                    disabled={!availability[i].enabled}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button className="btn-primary" disabled={busy}>{busy ? "Saving…" : "Save profile"}</button>
            {saved && <span className="text-sm font-semibold text-[var(--pine)]">Saved</span>}
          </div>
        </form>
      )}
    </div>
  );
}
