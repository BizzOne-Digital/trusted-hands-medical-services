import { connectDB } from "@/lib/db/connect";
import { fail, handle, ok, parseWith, publicGuard, readJson } from "@/lib/api";
import { loginSchema } from "@/lib/validation/schemas";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { AdminUser } from "@/models/AdminUser";
import { dummyHash, verifyPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";

export const POST = handle(async (req: Request) => {
  publicGuard(req);
  await connectDB();
  const ip = clientIp(req);
  if (!(await rateLimit("login-ip", ip, 10, 900)).ok) return fail("Too many login attempts. Try again in 15 minutes.", 429);

  const { email, password } = parseWith(loginSchema, await readJson(req));
  if (!(await rateLimit("login-email", email, 5, 900)).ok) return fail("Too many login attempts. Try again in 15 minutes.", 429);

  const user = await AdminUser.findOne({ email, active: true }).select("+passwordHash").lean();
  const valid = await verifyPassword(password, user?.passwordHash ?? (await dummyHash()));
  if (!user || !valid) return fail("Invalid email or password", 401);

  await createSession(String(user._id));
  await AdminUser.updateOne({ _id: user._id }, { lastLoginAt: new Date() });
  return ok({});
});
