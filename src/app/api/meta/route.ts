import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  const [counties, specialties] = await Promise.all([
    db.county.findMany({ orderBy: { name: "asc" } }),
    db.specialty.findMany({ orderBy: { name: "asc" } }),
  ]);
  return NextResponse.json({ counties, specialties });
}
