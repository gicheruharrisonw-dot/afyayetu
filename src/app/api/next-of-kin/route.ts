import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireSession, AuthError } from "@/lib/auth";
import { audit } from "@/lib/audit";

export async function GET() {
  try {
    const session = await requireSession(["PATIENT"]);
    const kin = await db.nextOfKin.findMany({ where: { userId: session.userId } });
    return NextResponse.json({ kin });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireSession(["PATIENT"]);
    const { fullName, relationship, phone, isEmergency } = await req.json();
    if (!fullName || !relationship || !phone) {
      return NextResponse.json({ error: "Name, relationship and phone are required" }, { status: 400 });
    }
    const k = await db.nextOfKin.create({
      data: {
        userId: session.userId, fullName: String(fullName).slice(0, 120),
        relationship: String(relationship).slice(0, 60), phone: String(phone).slice(0, 20),
        isEmergency: isEmergency !== false,
      },
    });
    await audit(session.userId, "NEXT_OF_KIN_ADDED", "NextOfKin", k.id);
    return NextResponse.json({ ok: true, id: k.id });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await requireSession(["PATIENT"]);
    const { id } = await req.json();
    const k = await db.nextOfKin.findUnique({ where: { id } });
    if (!k || k.userId !== session.userId) return NextResponse.json({ error: "Not found" }, { status: 404 });
    await db.nextOfKin.delete({ where: { id } });
    await audit(session.userId, "NEXT_OF_KIN_REMOVED", "NextOfKin", id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}
