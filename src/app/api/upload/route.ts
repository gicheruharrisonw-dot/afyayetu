import { NextRequest, NextResponse } from "next/server";
import { requireSession, AuthError } from "@/lib/auth";
import { saveUpload } from "@/lib/files";
import { audit } from "@/lib/audit";

// Generic upload endpoint.
//   kind=public  → banners, profile photos (world-readable via /api/files/public/<key>)
//   kind=secure  → medical images, compliance docs (ACL-checked on read)
export async function POST(req: NextRequest) {
  try {
    const session = await requireSession();
    const form = await req.formData();
    const file = form.get("file") as File | null;
    const kind = form.get("kind") === "public" ? "public" : "secure";

    if (!file) return NextResponse.json({ error: "No file supplied" }, { status: 400 });

    // Public bucket: banners (admins) and profile photos (any signed-in user).
    // Profile photos must be images — PDFs in the public bucket stay admin-only.
    if (kind === "public" && !["ADMIN", "SUPER_ADMIN"].includes(session.role)) {
      if (!(file.type || "").startsWith("image/")) {
        return NextResponse.json({ error: "Only images can be uploaded as public assets" }, { status: 403 });
      }
    }

    const saved = await saveUpload(file, kind);
    await audit(session.userId, "FILE_UPLOADED", "File", saved.key, `${kind}:${file.name}`);
    return NextResponse.json({ ...saved, fileName: file.name });
  } catch (e: any) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    return NextResponse.json({ error: e.message || "Upload failed" }, { status: 400 });
  }
}
