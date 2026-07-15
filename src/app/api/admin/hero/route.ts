import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireSession, AuthError } from "@/lib/auth";
import { audit } from "@/lib/audit";

const KEY = "heroImageUrl";

export async function GET() {
  try {
    await requireSession(["ADMIN", "SUPER_ADMIN"]);
    const s = await db.systemSetting.findUnique({ where: { key: KEY } });
    return NextResponse.json({ heroImageUrl: s?.value || "" });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}

// Set the homepage hero background photo (uploaded to the public bucket first).
export async function POST(req: NextRequest) {
  try {
    const session = await requireSession(["ADMIN", "SUPER_ADMIN"]);
    const { imageUrl } = await req.json();
    if (!imageUrl) return NextResponse.json({ error: "imageUrl required" }, { status: 400 });
    await db.systemSetting.upsert({
      where: { key: KEY },
      update: { value: String(imageUrl) },
      create: { key: KEY, value: String(imageUrl) },
    });
    await audit(session.userId, "HERO_IMAGE_SET", "SystemSetting", KEY, imageUrl);
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}

// Reset to the Mount Kenya illustration.
export async function DELETE() {
  try {
    const session = await requireSession(["ADMIN", "SUPER_ADMIN"]);
    await db.systemSetting.upsert({
      where: { key: KEY },
      update: { value: "" },
      create: { key: KEY, value: "" },
    });
    await audit(session.userId, "HERO_IMAGE_RESET", "SystemSetting", KEY);
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}
