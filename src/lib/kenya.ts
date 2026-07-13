// Kenya reference data — all 47 counties with approximate centroid coordinates.

export interface County {
  code: number;
  name: string;
  lat: number;
  lng: number;
}

export const COUNTIES: County[] = [
  { code: 1, name: "Mombasa", lat: -4.0435, lng: 39.6682 },
  { code: 2, name: "Kwale", lat: -4.1737, lng: 39.4521 },
  { code: 3, name: "Kilifi", lat: -3.5107, lng: 39.9093 },
  { code: 4, name: "Tana River", lat: -1.6519, lng: 39.6516 },
  { code: 5, name: "Lamu", lat: -2.2717, lng: 40.902 },
  { code: 6, name: "Taita-Taveta", lat: -3.3161, lng: 38.4842 },
  { code: 7, name: "Garissa", lat: -0.4536, lng: 39.6461 },
  { code: 8, name: "Wajir", lat: 1.7471, lng: 40.0573 },
  { code: 9, name: "Mandera", lat: 3.9366, lng: 41.867 },
  { code: 10, name: "Marsabit", lat: 2.3284, lng: 37.9899 },
  { code: 11, name: "Isiolo", lat: 0.3546, lng: 37.5822 },
  { code: 12, name: "Meru", lat: 0.0463, lng: 37.6559 },
  { code: 13, name: "Tharaka-Nithi", lat: -0.2965, lng: 37.7237 },
  { code: 14, name: "Embu", lat: -0.5389, lng: 37.4596 },
  { code: 15, name: "Kitui", lat: -1.375, lng: 38.0106 },
  { code: 16, name: "Machakos", lat: -1.5177, lng: 37.2634 },
  { code: 17, name: "Makueni", lat: -1.804, lng: 37.6203 },
  { code: 18, name: "Nyandarua", lat: -0.1804, lng: 36.5231 },
  { code: 19, name: "Nyeri", lat: -0.4169, lng: 36.951 },
  { code: 20, name: "Kirinyaga", lat: -0.499, lng: 37.2803 },
  { code: 21, name: "Murang'a", lat: -0.784, lng: 37.04 },
  { code: 22, name: "Kiambu", lat: -1.1714, lng: 36.8356 },
  { code: 23, name: "Turkana", lat: 3.1119, lng: 35.5966 },
  { code: 24, name: "West Pokot", lat: 1.621, lng: 35.3905 },
  { code: 25, name: "Samburu", lat: 1.2153, lng: 36.9541 },
  { code: 26, name: "Trans Nzoia", lat: 1.0567, lng: 34.9507 },
  { code: 27, name: "Uasin Gishu", lat: 0.5528, lng: 35.3027 },
  { code: 28, name: "Elgeyo-Marakwet", lat: 0.8029, lng: 35.5081 },
  { code: 29, name: "Nandi", lat: 0.1836, lng: 35.1269 },
  { code: 30, name: "Baringo", lat: 0.4656, lng: 35.9713 },
  { code: 31, name: "Laikipia", lat: 0.3606, lng: 36.7819 },
  { code: 32, name: "Nakuru", lat: -0.3031, lng: 36.08 },
  { code: 33, name: "Narok", lat: -1.0921, lng: 35.8711 },
  { code: 34, name: "Kajiado", lat: -2.098, lng: 36.7822 },
  { code: 35, name: "Kericho", lat: -0.3689, lng: 35.2863 },
  { code: 36, name: "Bomet", lat: -0.8015, lng: 35.3027 },
  { code: 37, name: "Kakamega", lat: 0.2827, lng: 34.7519 },
  { code: 38, name: "Vihiga", lat: 0.0768, lng: 34.7223 },
  { code: 39, name: "Bungoma", lat: 0.5635, lng: 34.5606 },
  { code: 40, name: "Busia", lat: 0.4608, lng: 34.1115 },
  { code: 41, name: "Siaya", lat: 0.0617, lng: 34.2422 },
  { code: 42, name: "Kisumu", lat: -0.0917, lng: 34.768 },
  { code: 43, name: "Homa Bay", lat: -0.527, lng: 34.4571 },
  { code: 44, name: "Migori", lat: -1.0634, lng: 34.4731 },
  { code: 45, name: "Kisii", lat: -0.6773, lng: 34.7796 },
  { code: 46, name: "Nyamira", lat: -0.5633, lng: 34.9358 },
  { code: 47, name: "Nairobi", lat: -1.2864, lng: 36.8172 },
];

export const COUNTY_NAMES = COUNTIES.map((c) => c.name);

export function countyByName(name: string): County | undefined {
  return COUNTIES.find((c) => c.name.toLowerCase() === name.toLowerCase());
}

/** Haversine distance in km between two points. */
export function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/** Format KES amounts: 1500 -> "KSh 1,500" */
export function ksh(amount: number): string {
  return `KSh ${amount.toLocaleString("en-KE")}`;
}

/** Normalize a Kenyan phone number to 2547XXXXXXXX / 2541XXXXXXXX form. */
export function normalizePhone(input: string): string | null {
  const digits = input.replace(/[^\d]/g, "");
  if (/^254[17]\d{8}$/.test(digits)) return digits;
  if (/^0[17]\d{8}$/.test(digits)) return "254" + digits.slice(1);
  if (/^[17]\d{8}$/.test(digits)) return "254" + digits;
  return null;
}
