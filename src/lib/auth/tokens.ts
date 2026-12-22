import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = process.env.NODE_ENV === "production" ? "__Host-th_session" : "th_session";

export function randomToken(bytes = 32) {
  return randomBytes(bytes).toString("base64url");
}

/** Session tokens are stored as keyed hashes so a database leak cannot be replayed as cookies. */
export function hashToken(token: string) {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("SESSION_SECRET must be set to at least 32 characters");
  return createHmac("sha256", secret).update(token).digest("hex");
}

export function safeEqual(a: string, b: string) {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb) && a.length === b.length;
}
