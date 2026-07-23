import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireSession, AuthError } from "@/lib/auth";
import { audit } from "@/lib/audit";

// Master data: medical specialties. Read for any admin; mutate = Super Admin.
export async function GET() {
  try {
    await requireSession(["ADMIN", "SUPER_ADMIN"]);
    const specialties = await db.specialty.findMany({ orderBy: { name: "asc" } });
    // usage count so admins see which specialties are in use before deleting
    const profiles = await db.practitionerProfile.groupBy({ by: ["specialty"], _count: true });
    const usage = Object.fromEntries(profiles.map((p) => [p.specialty, p._count]));
    return NextResponse.json({ specialties: specialties.map((s) => ({ ...s, inUse: usage[s.name] || 0 })) });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireSession(["SUPER_ADMIN"]);
    const { name } = await req.json();
    if (!name?.trim()) return NextResponse.json({ error: "Name is required" }, { status: 400 });
    const exists = await db.specialty.findUnique({ where: { name: name.trim() } });
    if (exists) return NextResponse.json({ error: "That specialty already exists" }, { status: 409 });
    const s = await db.specialty.create({ data: { name: name.trim().slice(0, 80) } });
    await audit(session.userId, "SPECIALTY_ADDED", "Specialty", s.id, s.name);
    return NextResponse.json({ ok: true, id: s.id });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireSession(["SUPER_ADMIN"]);
    const { id, name } = await req.json();
    if (!id || !name?.trim()) return NextResponse.json({ error: "id and name required" }, { status: 400 });
    const old = await db.specialty.findUnique({ where: { id } });
    if (!old) return NextResponse.json({ error: "Not found" }, { status: 404 });
    await db.specialty.update({ where: { id }, data: { name: name.trim().slice(0, 80) } });
    // keep practitioner records consistent with the rename
    await db.practitionerProfile.updateMany({ where: { specialty: old.name }, data: { specialty: name.trim() } });
    await audit(session.userId, "SPECIALTY_RENAMED", "Specialty", id, `${old.name} → ${name.trim()}`);
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await requireSession(["SUPER_ADMIN"]);
    const { id } = await req.json();
    const s = await db.specialty.findUnique({ where: { id } });
    if (!s) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const inUse = await db.practitionerProfile.count({ where: { specialty: s.name } });
    if (inUse > 0) return NextResponse.json({ error: `${inUse} practitioner(s) use this specialty — reassign them first` }, { status: 409 });
    await db.specialty.delete({ where: { id } });
    await audit(session.userId, "SPECIALTY_DELETED", "Specialty", id, s.name);
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}
