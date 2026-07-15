import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { COUNTY_COORDS, distanceKm } from "@/lib/kenya-geo";

const TYPE_MATCH: Record<string, (f: any) => boolean> = {
  AMBULANCE: (f) => f.facilityType === "Ambulance Company" || f.hasAmbulance,
  PATIENT_TRANSPORT: (f) => f.facilityType === "Patient Transport (Medical Shuttle)" || f.facilityType === "Ambulance Company",
  HOME_NURSING: (f) => ["Home Healthcare Agency", "Nursing Home"].includes(f.facilityType),
  CHILDCARE: (f) => ["Childcare Centre / Daycare", "Home Healthcare Agency"].includes(f.facilityType),
  AGED_CARE: (f) => ["Aged Care Facility", "Nursing Home", "Home Healthcare Agency"].includes(f.facilityType),
  PHARMACY_DELIVERY: (f) => f.facilityType === "Pharmacy" || f.hasPharmacy,
  LAB_TEST: (f) => f.facilityType === "Laboratory" || f.hasLaboratory,
  RADIOLOGY: (f) => ["Imaging Centre", "Diagnostic Centre", "Hospital"].includes(f.facilityType),
  DNA_TEST: (f) => f.facilityType === "Laboratory" || f.facilityType === "Hospital" || f.hasLaboratory,
  HOME_CARE: (f) => ["Home Healthcare Agency", "Nursing Home", "Rehabilitation Centre"].includes(f.facilityType),
  PERSONAL_CARE: (f) => ["Home Healthcare Agency", "Nursing Home", "Aged Care Facility"].includes(f.facilityType),
  COMMUNITY_CARE: (f) => ["Home Healthcare Agency", "Medical Centre", "Clinic", "Dispensary"].includes(f.facilityType),
  EMERGENCY_CARE: (f) => f.facilityType === "Ambulance Company" || f.hasEmergency || f.hasAmbulance,
  REHAB_CARE: (f) => ["Rehabilitation Centre", "Hospital", "Home Healthcare Agency"].includes(f.facilityType),
  SPECIALIST_CARE: (f) => ["Hospital", "Medical Centre", "Clinic"].includes(f.facilityType),
  DIAGNOSTIC_CARE: (f) => ["Laboratory", "Imaging Centre", "Diagnostic Centre", "Hospital"].includes(f.facilityType) || f.hasLaboratory,
  CARE_PACKAGE: (f) => ["Home Healthcare Agency", "Nursing Home", "Aged Care Facility", "Hospital"].includes(f.facilityType),
};

// Verified facilities offering a given "other service", with the metrics
// patients choose by: location/distance, 24/7 availability, acceptance
// rate (from past service requests) and rating.
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const type = sp.get("type") || "AMBULANCE";
  const lat = sp.get("lat") ? Number(sp.get("lat")) : null;
  const lng = sp.get("lng") ? Number(sp.get("lng")) : null;
  const match = TYPE_MATCH[type];
  if (!match) return NextResponse.json({ error: "Unknown service type" }, { status: 400 });

  const [facilities, requests] = await Promise.all([
    db.facilityProfile.findMany({
      where: { verification: "VERIFIED", user: { status: "ACTIVE" } },
      include: { user: { select: { id: true, fullName: true, photoUrl: true } } },
    }),
    db.serviceRequest.findMany({
      where: { facilityId: { not: null } },
      select: { facilityId: true, status: true },
    }),
  ]);

  const providers = facilities.filter(match).map((f) => {
    const mine = requests.filter((r) => r.facilityId === f.user.id);
    const acted = mine.filter((r) => r.status !== "REQUESTED").length;
    const accepted = mine.filter((r) => ["DISPATCHED", "IN_PROGRESS", "COMPLETED"].includes(r.status)).length;
    const coords = COUNTY_COORDS[f.county] || null;
    return {
      userId: f.user.id,
      name: f.user.fullName,
      photoUrl: f.user.photoUrl,
      facilityType: f.facilityType,
      county: f.county,
      subCounty: f.subCounty,
      address: f.address,
      is24Hour: f.is24Hour,
      hasEmergency: f.hasEmergency,
      ratingAvg: f.ratingAvg,
      ratingCount: f.ratingCount,
      acceptanceRate: acted > 0 ? Math.round((accepted / acted) * 100) : 100,
      completedJobs: mine.filter((r) => r.status === "COMPLETED").length,
      distanceKm: lat != null && lng != null && coords ? Math.round(distanceKm({ lat, lng }, coords)) : null,
    };
  });

  const sort = sp.get("sort") || "rating";
  providers.sort((a, b) =>
    sort === "distance"
      ? (a.distanceKm ?? 1e9) - (b.distanceKm ?? 1e9)
      : sort === "acceptance"
      ? b.acceptanceRate - a.acceptanceRate
      : sort === "availability"
      ? Number(b.is24Hour) - Number(a.is24Hour) || b.ratingAvg - a.ratingAvg
      : b.ratingAvg - a.ratingAvg
  );

  return NextResponse.json({ providers });
}
