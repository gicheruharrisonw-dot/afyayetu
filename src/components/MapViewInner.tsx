"use client";

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import type { MapMarker } from "./MapView";

const COLORS: Record<string, string> = {
  practitioner: "#0C7B63",
  facility: "#095F4D",
  emergency: "#C8102E",
};

function pin(kind: string = "practitioner") {
  const color = COLORS[kind] ?? COLORS.practitioner;
  return L.divIcon({
    className: "",
    html: `<svg width="30" height="40" viewBox="0 0 30 40"><path d="M15 0C6.7 0 0 6.7 0 15c0 10 15 25 15 25S30 25 30 15C30 6.7 23.3 0 15 0z" fill="${color}"/><circle cx="15" cy="14" r="6" fill="#fff"/></svg>`,
    iconSize: [30, 40],
    iconAnchor: [15, 40],
    popupAnchor: [0, -38],
  });
}

export default function MapViewInner({
  markers,
  center,
  zoom,
}: {
  markers: MapMarker[];
  center: [number, number];
  zoom: number;
}) {
  return (
    <MapContainer center={center} zoom={zoom} scrollWheelZoom={false}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {markers.map((m, i) => (
        <Marker key={i} position={[m.lat, m.lng]} icon={pin(m.kind)}>
          <Popup>
            <strong>{m.label}</strong>
            {m.sub ? (
              <>
                <br />
                {m.sub}
              </>
            ) : null}
            {m.href ? (
              <>
                <br />
                <a href={m.href}>View &amp; book</a>
              </>
            ) : null}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
