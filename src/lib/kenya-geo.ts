/**
 * Approximate centroid coordinates for Kenya's 47 counties.
 * Used for the "near me" search and the map view. These are county-town
 * centres, accurate enough for sorting by rough distance and dropping a
 * map pin. At go-live, swap in exact practice addresses via geocoding.
 */
export const COUNTY_COORDS: Record<string, { lat: number; lng: number }> = {
  Mombasa: { lat: -4.0435, lng: 39.6682 },
  Kwale: { lat: -4.1747, lng: 39.4602 },
  Kilifi: { lat: -3.5107, lng: 39.9093 },
  "Tana River": { lat: -1.6519, lng: 39.6516 },
  Lamu: { lat: -2.2717, lng: 40.902 },
  "Taita-Taveta": { lat: -3.3163, lng: 38.4837 },
  Garissa: { lat: -0.4533, lng: 39.6403 },
  Wajir: { lat: 1.7471, lng: 40.0629 },
  Mandera: { lat: 3.9366, lng: 41.867 },
  Marsabit: { lat: 2.3284, lng: 37.9899 },
  Isiolo: { lat: 0.3556, lng: 37.5833 },
  Meru: { lat: 0.0464, lng: 37.6559 },
  "Tharaka-Nithi": { lat: -0.297, lng: 37.7256 },
  Embu: { lat: -0.5385, lng: 37.4577 },
  Kitui: { lat: -1.3667, lng: 38.0106 },
  Machakos: { lat: -1.5177, lng: 37.2634 },
  Makueni: { lat: -2.2559, lng: 37.8931 },
  Nyandarua: { lat: -0.3865, lng: 36.3737 },
  Nyeri: { lat: -0.4201, lng: 36.9476 },
  Kirinyaga: { lat: -0.6592, lng: 37.3827 },
  "Murang'a": { lat: -0.7833, lng: 37.0333 },
  Kiambu: { lat: -1.1748, lng: 36.8306 },
  Turkana: { lat: 3.1191, lng: 35.5978 },
  "West Pokot": { lat: 1.4066, lng: 35.1132 },
  Samburu: { lat: 1.2153, lng: 36.7233 },
  "Trans Nzoia": { lat: 1.0219, lng: 34.9506 },
  "Uasin Gishu": { lat: 0.5143, lng: 35.2698 },
  "Elgeyo-Marakwet": { lat: 0.808, lng: 35.5011 },
  Nandi: { lat: 0.1836, lng: 35.1268 },
  Baringo: { lat: 0.4644, lng: 35.9628 },
  Laikipia: { lat: 0.3606, lng: 36.786 },
  Nakuru: { lat: -0.3031, lng: 36.08 },
  Narok: { lat: -1.0785, lng: 35.869 },
  Kajiado: { lat: -1.8521, lng: 36.7767 },
  Kericho: { lat: -0.3689, lng: 35.2833 },
  Bomet: { lat: -0.7817, lng: 35.3427 },
  Kakamega: { lat: 0.2827, lng: 34.7519 },
  Vihiga: { lat: 0.0755, lng: 34.7228 },
  Bungoma: { lat: 0.5636, lng: 34.5605 },
  Busia: { lat: 0.4608, lng: 34.1114 },
  Siaya: { lat: 0.0607, lng: 34.2422 },
  Kisumu: { lat: -0.0917, lng: 34.7679 },
  "Homa Bay": { lat: -0.5273, lng: 34.457 },
  Migori: { lat: -1.0634, lng: 34.4731 },
  Kisii: { lat: -0.6817, lng: 34.7719 },
  Nyamira: { lat: -0.5666, lng: 34.9354 },
  Nairobi: { lat: -1.2921, lng: 36.8219 },
};

// Haversine — km between two lat/lng pairs.
export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const s = Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}
