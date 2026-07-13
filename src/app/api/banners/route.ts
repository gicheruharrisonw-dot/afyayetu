import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// Public: banners shown on the landing page.
export async function GET() {
  const banners = await db.banner.findMany({
    where: { active: true },
    orderBy: { sort: "asc" },
  });
  return NextResponse.json({ banners });
}
