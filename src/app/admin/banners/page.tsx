"use client";
import { useEffect, useState } from "react";

export default function AdminBannersPage() {
  const [banners, setBanners] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // new-banner form
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [sort, setSort] = useState(0);
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Homepage hero background photo
  const [heroImageUrl, setHeroImageUrl] = useState("");
  const [heroUploading, setHeroUploading] = useState(false);
  const [heroMsg, setHeroMsg] = useState("");

  async function load() {
    try {
      const [res, heroRes] = await Promise.all([
        fetch("/api/admin/banners"),
        fetch("/api/admin/hero"),
      ]);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not load banners");
      setBanners(data.banners || []);
      setHeroImageUrl((await heroRes.json()).heroImageUrl || "");
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleHeroFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setHeroUploading(true); setError(""); setHeroMsg("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("kind", "public");
      const up = await (await fetch("/api/upload", { method: "POST", body: fd })).json();
      if (!up.url) throw new Error(up.error || "Upload failed");
      const save = await fetch("/api/admin/hero", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageUrl: up.url }),
      });
      if (!save.ok) throw new Error("Could not save hero image");
      setHeroImageUrl(up.url);
      setHeroMsg("Homepage hero photo updated. Refresh the home page to see it.");
    } catch (e: any) { setError(e.message); } finally { setHeroUploading(false); }
  }

  async function resetHero() {
    if (!confirm("Remove the photo and go back to the Mount Kenya illustration?")) return;
    await fetch("/api/admin/hero", { method: "DELETE" });
    setHeroImageUrl(""); setHeroMsg("Reverted to the Mount Kenya illustration.");
  }

  useEffect(() => {
    load();
  }, []);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("kind", "public");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      setImageUrl(data.url);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setUploading(false);
    }
  }

  async function createBanner(e: React.FormEvent) {
    e.preventDefault();
    if (!title || !imageUrl) return setError("Add a title and an image before saving.");
    setSaving(true);
    setError("");
    const res = await fetch("/api/admin/banners", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, subtitle, imageUrl, linkUrl, sort }),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) return setError(data.error || "Could not save banner");
    setTitle("");
    setSubtitle("");
    setLinkUrl("");
    setImageUrl("");
    setSort(0);
    load();
  }

  async function updateBanner(id: string, patch: any) {
    await fetch("/api/admin/banners", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    load();
  }

  async function deleteBanner(id: string) {
    if (!confirm("Delete this banner? It won't appear on the landing page any more.")) return;
    await fetch("/api/admin/banners", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    load();
  }

  if (loading) return <p className="text-sm text-emerald-950/60">Loading banners…</p>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Homepage banners</h1>
        <p className="mt-1 text-sm text-emerald-950/60">
          Health campaigns, promotions and seasonal reminders shown on the AfyaYetu landing page. Active
          banners appear in sort order (lowest first).
        </p>
      </div>

      {error && <div className="card border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
      {heroMsg && <div className="card border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">{heroMsg}</div>}

      {/* Homepage hero background photo */}
      <div className="card space-y-3 p-6">
        <p className="font-display text-xl font-semibold text-[var(--pine-deep)]">Homepage hero photo</p>
        <p className="text-sm text-emerald-950/60">
          The big background image behind the landing-page headline. Upload your own Mount Kenya photo (landscape,
          at least 1600px wide, JPG/PNG/WEBP). Leave it empty to use the built-in Mount Kenya illustration.
          You must have the rights to any photo you upload.
        </p>
        {heroImageUrl ? (
          <div className="space-y-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={heroImageUrl} alt="Current hero" className="h-40 w-full rounded-xl object-cover" />
            <div className="flex flex-wrap gap-2">
              <label className={`inline-flex cursor-pointer ${heroUploading ? "opacity-60" : ""}`}>
                <input type="file" accept=".jpg,.jpeg,.png,.webp" className="hidden" onChange={handleHeroFile} disabled={heroUploading} />
                <span className="btn-ghost text-sm">{heroUploading ? "Uploading…" : "Replace photo"}</span>
              </label>
              <button onClick={resetHero} className="text-sm font-semibold text-red-700 hover:underline">
                Use illustration instead
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex h-40 w-full items-center justify-center rounded-xl bg-[var(--sage)]/50 text-sm text-emerald-950/60">
              Currently showing the Mount Kenya illustration
            </div>
            <label className={`inline-flex cursor-pointer ${heroUploading ? "opacity-60" : ""}`}>
              <input type="file" accept=".jpg,.jpeg,.png,.webp" className="hidden" onChange={handleHeroFile} disabled={heroUploading} />
              <span className="btn-primary text-sm">{heroUploading ? "Uploading…" : "Upload Mount Kenya photo"}</span>
            </label>
          </div>
        )}
      </div>

      <form onSubmit={createBanner} className="card space-y-4 p-6">
        <p className="font-display text-xl font-semibold text-[var(--pine-deep)]">New banner</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="banner-title">Title</label>
            <input id="banner-title" className="input" placeholder="e.g. Free BP screening this Saturday"
              value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div>
            <label className="label" htmlFor="banner-subtitle">Subtitle (optional)</label>
            <input id="banner-subtitle" className="input" placeholder="Nairobi CBD · 08:00–14:00"
              value={subtitle} onChange={(e) => setSubtitle(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="banner-link">Link URL (optional)</label>
            <input id="banner-link" className="input" placeholder="/patient/search?specialty=Cardiology"
              value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="banner-sort">Sort (lower shows first)</label>
            <input id="banner-sort" type="number" className="input"
              value={sort} onChange={(e) => setSort(Number(e.target.value) || 0)} />
          </div>
        </div>

        <div>
          <p className="label">Image (JPG, PNG, WEBP, SVG — up to 10 MB)</p>
          {imageUrl ? (
            <div className="mt-2 space-y-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imageUrl} alt="Banner preview" className="h-40 w-full rounded-xl object-cover" />
              <button type="button" onClick={() => setImageUrl("")} className="text-xs font-semibold text-red-700 hover:underline">
                Remove image
              </button>
            </div>
          ) : (
            <label className={`mt-2 inline-flex cursor-pointer ${uploading ? "opacity-60" : ""}`}>
              <input type="file" accept=".jpg,.jpeg,.png,.webp,.svg" className="hidden"
                onChange={handleFile} disabled={uploading} />
              <span className="btn-ghost text-sm">{uploading ? "Uploading…" : "Choose banner image"}</span>
            </label>
          )}
        </div>

        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? "Saving…" : "Publish banner"}
        </button>
      </form>

      <div className="space-y-4">
        <h2 className="font-display text-xl font-semibold">Current banners</h2>
        {banners.length === 0 && (
          <div className="card p-8 text-center text-sm text-emerald-950/60">
            No banners yet. Create the first one above.
          </div>
        )}
        {banners.map((b) => (
          <div key={b.id} className="card flex flex-col gap-4 p-5 md:flex-row md:items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={b.imageUrl} alt={b.title} className="h-24 w-full rounded-xl object-cover md:w-56" />
            <div className="flex-1">
              <p className="font-display text-lg font-semibold text-[var(--pine-deep)]">{b.title}</p>
              {b.subtitle && <p className="text-sm text-emerald-950/60">{b.subtitle}</p>}
              {b.linkUrl && <p className="text-xs text-emerald-950/50">→ {b.linkUrl}</p>}
              <div className="mt-2 flex flex-wrap items-center gap-4 text-sm">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={b.active}
                    onChange={(e) => updateBanner(b.id, { active: e.target.checked })} />
                  <span>{b.active ? "Active" : "Hidden"}</span>
                </label>
                <label className="flex items-center gap-2">
                  <span className="text-xs text-emerald-950/60">Sort</span>
                  <input type="number" className="input !w-20 !px-2 !py-1 text-sm" defaultValue={b.sort}
                    onBlur={(e) => updateBanner(b.id, { sort: Number(e.target.value) || 0 })} />
                </label>
                <button onClick={() => deleteBanner(b.id)} className="text-sm font-semibold text-red-700 hover:underline">
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
