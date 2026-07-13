import fs from "fs";
import path from "path";
import crypto from "crypto";

const ALLOWED: Record<string, string> = {
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png",
  ".webp": "image/webp", ".gif": "image/gif", ".svg": "image/svg+xml",
  ".pdf": "application/pdf",
};
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

export function uploadsDir(kind: "public" | "secure") {
  const dir = path.join(process.cwd(), "uploads", kind);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function extFor(fileName: string): string | null {
  const ext = path.extname(fileName).toLowerCase();
  return ALLOWED[ext] ? ext : null;
}

export function mimeFor(fileName: string): string {
  return ALLOWED[path.extname(fileName).toLowerCase()] || "application/octet-stream";
}

export async function saveUpload(file: File, kind: "public" | "secure") {
  const ext = extFor(file.name);
  if (!ext) throw new Error("File type not allowed. Use JPG, PNG, WEBP, GIF, SVG or PDF.");
  if (file.size > MAX_UPLOAD_BYTES) throw new Error("File is too large (max 10 MB).");
  const key = crypto.randomBytes(12).toString("hex") + ext;
  const buffer = Buffer.from(await file.arrayBuffer());
  fs.writeFileSync(path.join(uploadsDir(kind), key), buffer);
  return { key, url: `/api/files/${kind}/${key}`, mime: mimeFor(file.name) };
}

// Safe key check — hex-token filenames the server issued, or seed-generated
// human-readable ones (letters, digits, hyphens with the same extensions).
export function readUpload(kind: "public" | "secure", key: string): Buffer | null {
  if (!/^[a-z0-9-]+\.[a-z0-9]+$/i.test(key)) return null;
  const p = path.join(uploadsDir(kind), key);
  if (!fs.existsSync(p)) return null;
  return fs.readFileSync(p);
}
