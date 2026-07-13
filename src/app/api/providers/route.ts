import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { COUNTY_COORDS, distanceKm } from "@/lib/kenya-geo";

// Public provider search: only VERIFIED practitioners are listed.
// Enriches each row with acceptance rate, cancellation rate and coordinates
// so the search page can filter/sort by them and drop pins on a map.
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const q = sp.get("q")?.trim();
  const specialty = sp.get("specialty");
  const county = sp.get("county");
  const telemedicine = sp.get("telemedicine") === "1";
  const homeVisits = sp.get("homeVisits") === "1";
  const maxFee = Number(sp.get("maxFee")) || 0;
  const minRating = Number(sp.get("minRating")) || 0;
  const minAcceptance = Number(sp.get("minAcceptance")) || 0;
  const maxCancellation = Number(sp.get("maxCancellation")) || 0;
  const sort = sp.get("sort") || "rating";
  const lat = sp.get("lat") ? Number(sp.get("lat")) : null;
  const lng = sp.get("lng") ? Number(sp.get("lng")) : null;

  const profiles = await db.practitionerProfile.findMany({
    where: {
      verification: "VERIFIED",
      user: { status: "ACTIVE" },
      ...(specialty && specialty !== "All" ? { specialty } : {}),
      ...(county && county !== "All" ? { county } : {}),
      ...(telemedicine ? { offersTelemedicine: true } : {}),
      ...(homeVisits ? { offersHomeVisits: true } : {}),
      ...(maxFee > 0 ? { consultationFee: { lte: maxFee } } : {}),
      ...(minRating > 0 ? { ratingAvg: { gte: minRating } } : {}),
      ...(q
        ? {
            OR: [
              { user: { fullName: { contains: q } } },
              { specialty: { contains: q } },
              { category: { contains: q } },
              { biography: { contains: q } },
            ],
          }
        : {}),
    },
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          photoUrl: true,
          appointmentsAsProvider: {
            select: { status: true },
          },
          reviewsReceived: {
            take: 3,
            orderBy: { createdAt: "desc" },
            select: {
              rating: true,
              comment: true,
              reviewer: { select: { fullName: true } },
            },
          },
        },
      },
    },
    take: 100,
  });

  const rows = profiles.map((p) => {
    const appts = p.user.appointmentsAsProvider;
    const acted = appts.filter((a) =>
      ["CONFIRMED", "CHECKED_IN", "IN_CONSULTATION", "COMPLETED", "DECLINED"].includes(a.status)
    ).length;
    const confirmed = appts.filter((a) =>
      ["CONFIRMED", "CHECKED_IN", "IN_CONSULTATION", "COMPLETED"].includes(a.status)
    ).length;
    const cancelled = appts.filter((a) => ["CANCELLED", "DECLINED", "NO_SHOW"].includes(a.status)).length;
    const total = appts.length;

    // Acceptance rate = confirmed / (confirmed + declined). Default 100% for new providers.
    const acceptanceRate = acted > 0 ? Math.round((confirmed / acted) * 100) : 100;
    // Cancellation rate = (cancelled+declined+no-show) / total. Default 0%.
    const cancellationRate = total > 0 ? Math.round((cancelled / total) * 100) : 0;

    const coords = COUNTY_COORDS[p.county] || null;
    const distance = lat != null && lng != null && coords ? distanceKm({ lat, lng }, coords) : null;

    return {
      userId: p.user.id,
      name: p.user.fullName,
      photoUrl: p.user.photoUrl,
      category: p.category,
      specialty: p.specialty,
      county: p.county,
      subCounty: p.subCounty,
      consultationFee: p.consultationFee,
      telemedicineFee: p.telemedicineFee,
      homeVisitFee: p.homeVisitFee,
      offersTelemedicine: p.offersTelemedicine,
      offersHomeVisits: p.offersHomeVisits,
      yearsExperience: p.yearsExperience,
      ratingAvg: p.ratingAvg,
      ratingCount: p.ratingCount,
      languages: p.languages,
      acceptanceRate,
      cancellationRate,
      completedAppointments: appts.filter((a) => a.status === "COMPLETED").length,
      lat: coords?.lat ?? null,
      lng: coords?.lng ?? null,
      distanceKm: distance != null ? Math.round(distance) : null,
      reviewsPreview: p.user.reviewsReceived.map((r) => ({
        rating: r.rating,
        comment: r.comment,
        reviewer: r.reviewer.fullName,
      })),
    };
  });

  const filtered = rows.filter((r) =>
    (minAcceptance ? r.acceptanceRate >= minAcceptance : true) &&
    (maxCancellation ? r.cancellationRate <= maxCancellation : true)
  );

  filtered.sort((a, b) => {
    switch (sort) {
      case "acceptance": return b.acceptanceRate - a.acceptanceRate;
      case "reliability": return a.cancellationRate - b.cancellationRate;
      case "reviews": return b.ratingCount - a.ratingCount;
      case "fee": return a.consultationFee - b.consultationFee;
      case "distance":
        if (a.distanceKm == null && b.distanceKm == null) return 0;
        if (a.distanceKm == null) return 1;
        if (b.distanceKm == null) return -1;
        return a.distanceKm - b.distanceKm;
      case "rating":
      default:
        return b.ratingAvg - a.ratingAvg || b.yearsExperience - a.yearsExperience;
    }
  });

  return NextResponse.json({ providers: filtered.slice(0, 60) });
}
