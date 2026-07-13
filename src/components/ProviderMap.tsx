"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";

/**
 * Provider map view — drops a pin per verified practitioner and shows a
 * popup with name, specialty, rating and "View & book" link.
 *
 * Uses OpenStreetMap tiles via Leaflet (free, no API key, Kenya coverage
 * is good). At go-live, swap L.tileLayer(...) for a Google Maps loader:
 *   const g = await loadGoogleMaps(process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY!);
 *   const map = new g.maps.Map(...); new g.maps.Marker(...);
 * The rest of this file stays unchanged.
 */
export default function ProviderMap({ providers, center }: {
  providers: any[];
  center?: { lat: number; lng: number } | null;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<any>(null);
  const layerRef = useRef<any>(null);

  // Load Leaflet from CDN once
  useEffect(() => {
    if ((window as any).L) return;
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(css);
    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.async = true;
    document.head.appendChild(script);
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      // Wait for Leaflet script to be present.
      let tries = 0;
      while (!(window as any).L && tries < 60) {
        await new Promise((r) => setTimeout(r, 100));
        tries++;
      }
      if (cancelled || !(window as any).L || !containerRef.current) return;
      const L = (window as any).L;

      if (!mapRef.current) {
        mapRef.current = L.map(containerRef.current, { scrollWheelZoom: false }).setView(
          center ? [center.lat, center.lng] : [-0.5, 37.5],
          center ? 10 : 6
        );
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "&copy; OpenStreetMap contributors",
          maxZoom: 18,
        }).addTo(mapRef.current);
      }

      if (layerRef.current) mapRef.current.removeLayer(layerRef.current);
      const group = L.featureGroup();
      const pinHtml = (label: string, active: boolean) => `
        <div style="
          background:${active ? "#f0b429" : "#006b3f"};
          color:${active ? "#0b0b0b" : "#fff"};
          border:2px solid #fff;
          border-radius:999px;
          box-shadow:0 2px 6px rgba(0,0,0,.3);
          font:600 12px 'Plus Jakarta Sans',system-ui;
          padding:4px 8px;
          white-space:nowrap;
        ">${label}</div>`;

      for (const p of providers) {
        if (p.lat == null || p.lng == null) continue;
        const icon = L.divIcon({
          className: "afyayetu-pin",
          html: pinHtml(`KES ${Number(p.consultationFee || 0).toLocaleString()}`, false),
          iconSize: null as any,
          iconAnchor: [30, 12],
        });
        const marker = L.marker([p.lat, p.lng], { icon }).bindPopup(
          `<div style="min-width:220px;font-family:'Plus Jakarta Sans',system-ui">
             <div style="font-weight:700;color:#0a3d33">${escapeHtml(p.name)}</div>
             <div style="font-size:12px;color:#0c1f1c99">${escapeHtml(p.specialty)} · ${escapeHtml(p.county)} County</div>
             <div style="margin-top:6px;font-size:12px">★ ${p.ratingAvg.toFixed(1)} · ${p.ratingCount} reviews</div>
             <div style="font-size:12px;color:#0c1f1c99">Accepts ${p.acceptanceRate}% · Cancels ${p.cancellationRate}%</div>
             <div style="margin-top:8px">
               <a href="/patient/providers/${p.userId}" style="display:inline-block;padding:6px 12px;border-radius:8px;background:#006b3f;color:#fff;text-decoration:none;font-weight:600;font-size:12px">View & book</a>
             </div>
           </div>`
        );
        group.addLayer(marker);
      }

      if (center) {
        L.circleMarker([center.lat, center.lng], {
          radius: 8, color: "#bb0000", weight: 3, fillColor: "#bb0000", fillOpacity: 0.7,
        }).addTo(group).bindPopup("You are here");
      }

      layerRef.current = group.addTo(mapRef.current);
      if (group.getLayers().length > 0) {
        try {
          mapRef.current.fitBounds(group.getBounds().pad(0.25), { maxZoom: 11 });
        } catch { /* single-marker edge case */ }
      }
    }
    init();
    return () => { cancelled = true; };
  }, [providers, center]);

  useEffect(() => {
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  return (
    <div className="card overflow-hidden">
      <div ref={containerRef} className="h-[520px] w-full" />
      <div className="flex items-center justify-between border-t border-emerald-900/10 bg-[var(--msafi)] px-4 py-2 text-xs text-emerald-950/60">
        <span>{providers.filter((p) => p.lat != null).length} of {providers.length} providers pinned</span>
        <span>Map data © OpenStreetMap</span>
      </div>
    </div>
  );
}

function escapeHtml(s: string) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}
