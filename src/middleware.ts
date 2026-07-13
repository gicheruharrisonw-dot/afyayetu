import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "afyayetu-dev-secret"
);

const PROTECTED: Record<string, string[]> = {
  "/patient": ["PATIENT"],
  "/provider": ["PRACTITIONER", "FACILITY"],
  "/admin": ["ADMIN", "SUPER_ADMIN"],
  "/superadmin": ["SUPER_ADMIN"],
};

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const rule = Object.entries(PROTECTED).find(([prefix]) =>
    pathname.startsWith(prefix)
  );
  if (!rule) return NextResponse.next();

  const token = req.cookies.get("afya_session")?.value;
  if (!token) {
    return NextResponse.redirect(new URL("/login", req.url));
  }
  try {
    const { payload } = await jwtVerify(token, SECRET);
    const role = payload.role as string;
    if (!rule[1].includes(role)) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
    return NextResponse.next();
  } catch {
    return NextResponse.redirect(new URL("/login", req.url));
  }
}

export const config = {
  matcher: ["/patient/:path*", "/provider/:path*", "/admin/:path*", "/superadmin/:path*"],
};
