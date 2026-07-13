import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireSession, AuthError } from "@/lib/auth";
import { audit } from "@/lib/audit";

export async function GET() {
  try {
    await requireSession(["ADMIN", "SUPER_ADMIN"]);
    const banners = await db.banner.findMany({ orderBy: { sort: "asc" } });
    return NextResponse.json({ banners });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireSession(["ADMIN", "SUPER_ADMIN"]);
    const { title, subtitle, imageUrl, linkUrl, sort } = await req.json();
    if (!title || !imageUrl) return NextResponse.json({ error: "Title and image are required" }, { status: 400 });
    const banner = await db.banner.create({
      data: { title, subtitle: subtitle || null, imageUrl, linkUrl: linkUrl || null, sort: Number(sort) || 0 },
    });
    await audit(session.userId, "BANNER_CREATED", "Banner", banner.id, title);
    return NextResponse.json({ ok: true, id: banner.id });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireSession(["ADMIN", "SUPER_ADMIN"]);
    const { id, ...data } = await req.json();
    await db.banner.update({
      where: { id },
      data: {
        ...(data.title !== undefined && { title: data.title }),
        ...(data.subtitle !== undefined && { subtitle: data.subtitle }),
        ...(data.linkUrl !== undefined && { linkUrl: data.linkUrl || null }),
        ...(data.active !== undefined && { active: Boolean(data.active) }),
        ...(data.sort !== undefined && { sort: Number(data.sort) || 0 }),
      },
    });
    await audit(session.userId, "BANNER_UPDATED", "Banner", id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await requireSession(["ADMIN", "SUPER_ADMIN"]);
    const { id } = await req.json();
    await db.banner.delete({ where: { id } });
    await audit(session.userId, "BANNER_DELETED", "Banner", id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}
