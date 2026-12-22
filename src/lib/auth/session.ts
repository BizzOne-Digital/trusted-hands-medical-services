import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db/connect";
import { AdminSession } from "@/models/AdminSession";
import { AdminUser } from "@/models/AdminUser";
import { SESSION_COOKIE, hashToken, randomToken, safeEqual } from "./tokens";

export type AdminContext = { userId: string; email: string; name: string; csrfToken: string; sessionId: string };

const ttlHours = () => Math.min(Math.max(Number(process.env.SESSION_TTL_HOURS) || 12, 1), 72);

export async function createSession(userId: string) {
  await connectDB();
  const token = randomToken(32);
  const csrfToken = randomToken(24);
  const expiresAt = new Date(Date.now() + ttlHours() * 3600_000);
  const ua = (await headers()).get("user-agent")?.slice(0, 300) ?? "";
  await AdminSession.create({ tokenHash: hashToken(token), csrfToken, user: userId, expiresAt, userAgent: ua });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

/** Validates the session cookie against the database. Returns null when missing, expired, or revoked. */
export async function getAdmin(): Promise<AdminContext | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || token.length > 100) return null;
  try {
    await connectDB();
    const session = await AdminSession.findOne({ tokenHash: hashToken(token), expiresAt: { $gt: new Date() } }).lean();
    if (!session) return null;
    const user = await AdminUser.findOne({ _id: session.user, active: true }).select("email name").lean();
    if (!user) return null;
    return {
      userId: String(user._id),
      email: user.email,
      name: user.name ?? "Administrator",
      csrfToken: session.csrfToken,
      sessionId: String(session._id),
    };
  } catch (err) {
    console.error("[auth] session lookup failed:", err instanceof Error ? err.message : "unknown");
    return null;
  }
}

/** For admin pages: redirects to the login page when not authenticated. */
export async function requireAdminPage(): Promise<AdminContext> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    try {
      await connectDB();
      await AdminSession.deleteOne({ tokenHash: hashToken(token) });
    } catch {
      /* cookie is still cleared below */
    }
  }
  jar.delete(SESSION_COOKIE);
}

export function verifyCsrf(admin: AdminContext, provided: string | null) {
  return !!provided && safeEqual(admin.csrfToken, provided);
}
