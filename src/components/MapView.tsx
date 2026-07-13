"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";

export interface MapMarker {
  lat: number;
  lng: number;
  label: string;
  sub?: string;
  href?: string;
  kind?: "practitioner" | "facility" | "emergency";
}

export interface MapViewProps {
  markers: MapMarker[];
  center?: [number, number];
  zoom?: number;
  height?: number | string;
  className?: string;
}

/**
 * Leaflet map (OpenStreetMap tiles — no API key needed).
 * Client-only; import normally from client OR server components — it handles
 * its own ssr:false dynamic loading.
 */
const InnerMap = dynamic(() => import("./MapViewInner"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full grid place-items-center bg-mint rounded-card text-ink/50 text-sm">
      Loading map…
    </div>
  ),
});

export default function MapView({
  markers,
  center,
  zoom = 12,
  height = 420,
  className = "",
}: MapViewProps) {
  const resolvedCenter = useMemo<[number, number]>(() => {
    if (center) return center;
    if (markers.length > 0) return [markers[0].lat, markers[0].lng];
    return [-1.2864, 36.8172]; // Nairobi
  }, [center, markers]);

  return (
    <div className={`rounded-card overflow-hidden border border-mint-deep ${className}`} style={{ height }}>
      <InnerMap markers={markers} center={resolvedCenter} zoom={zoom} />
    </div>
  );
}
