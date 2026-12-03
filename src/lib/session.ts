// Edge-safe session helpers (used by middleware and server code)
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "cm_session";

export type SessionUser = {
  uid: string;
  email: string;
  name: string;
  role: "ADMIN" | "PARTICIPANT";
  orgId: string | null;
};

const secret = () => new TextEncoder().encode(process.env.AUTH_SECRET || "culinaire-demo-secret");

export async function signSession(user: SessionUser) {
  return new SignJWT({ ...user })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret());
}

export async function verifySession(token?: string | null): Promise<SessionUser | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return payload as unknown as SessionUser;
  } catch {
    return null;
  }
}
