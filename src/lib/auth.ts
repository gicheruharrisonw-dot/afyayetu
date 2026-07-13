import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { db } from "./db";

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "afyayetu-dev-secret"
);

export type Session = {
  userId: string;
  role: string;
  name: string;
};

export async function createSession(user: { id: string; role: string; fullName: string }) {
  const token = await new SignJWT({ userId: user.id, role: user.role, name: user.fullName })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(SECRET);

  cookies().set("afya_session", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  });
}

export async function getSession(): Promise<Session | null> {
  const token = cookies().get("afya_session")?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return {
      userId: payload.userId as string,
      role: payload.role as string,
      name: payload.name as string,
    };
  } catch {
    return null;
  }
}

export async function requireSession(roles?: string[]): Promise<Session> {
  const session = await getSession();
  if (!session) throw new AuthError(401, "Not authenticated");
  if (roles && !roles.includes(session.role)) {
    throw new AuthError(403, "Not authorised for this action");
  }
  const user = await db.user.findUnique({ where: { id: session.userId }, select: { status: true } });
  if (!user || user.status !== "ACTIVE") throw new AuthError(403, "Account suspended");
  return session;
}

export class AuthError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function clearSession() {
  cookies().set("afya_session", "", { maxAge: 0, path: "/" });
}

export const ROLE_HOME: Record<string, string> = {
  PATIENT: "/patient",
  PRACTITIONER: "/provider",
  FACILITY: "/provider",
  ADMIN: "/admin",
  SUPER_ADMIN: "/superadmin",
};
