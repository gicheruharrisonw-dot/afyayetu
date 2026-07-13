import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ user: null });
  const user = await db.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true, fullName: true, email: true, phone: true, role: true, status: true, photoUrl: true,
      patientProfile: true,
      practitionerProfile: true,
      facilityProfile: true,
    },
  });
  return NextResponse.json({ user });
}
