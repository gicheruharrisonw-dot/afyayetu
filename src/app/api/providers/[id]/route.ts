import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const profile = await db.practitionerProfile.findFirst({
    where: { userId: params.id, verification: "VERIFIED" },
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          availability: true,
          services: { where: { active: true } },
          reviewsReceived: {
            take: 10,
            orderBy: { createdAt: "desc" },
            include: { reviewer: { select: { fullName: true } } },
          },
        },
      },
    },
  });
  if (!profile) return NextResponse.json({ error: "Provider not found" }, { status: 404 });

  return NextResponse.json({
    provider: {
      userId: profile.user.id,
      name: profile.user.fullName,
      category: profile.category,
      specialty: profile.specialty,
      county: profile.county,
      biography: profile.biography,
      registrationNumber: profile.registrationNumber,
      regulatoryBody: profile.regulatoryBody,
      yearsExperience: profile.yearsExperience,
      languages: profile.languages,
      consultationFee: profile.consultationFee,
      telemedicineFee: profile.telemedicineFee,
      homeVisitFee: profile.homeVisitFee,
      offersTelemedicine: profile.offersTelemedicine,
      offersHomeVisits: profile.offersHomeVisits,
      ratingAvg: profile.ratingAvg,
      ratingCount: profile.ratingCount,
      availability: profile.user.availability,
      services: profile.user.services,
      reviews: profile.user.reviewsReceived.map((r) => ({
        rating: r.rating,
        comment: r.comment,
        reviewer: r.reviewer.fullName,
        date: r.createdAt,
      })),
    },
  });
}
