import { createHash } from "node:crypto";
import { connectDB } from "@/lib/db/connect";
import { RateLimit } from "@/models/RateLimit";

/**
 * Fixed-window rate limiter stored in MongoDB so limits hold across serverless instances.
 * Keys are hashed so raw IP addresses are never stored.
 */
export async function rateLimit(scope: string, identifier: string, limit: number, windowSeconds: number) {
  await connectDB();
  const windowStart = Math.floor(Date.now() / (windowSeconds * 1000));
  const key = createHash("sha256").update(`${scope}:${identifier}:${windowStart}`).digest("hex");
  const doc = await RateLimit.findOneAndUpdate(
    { key },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((windowStart + 1) * windowSeconds * 1000) } },
    { upsert: true, new: true, lean: true },
  );
  return { ok: (doc?.count ?? 1) <= limit, remaining: Math.max(0, limit - (doc?.count ?? 1)) };
}

export function clientIp(req: Request) {
  const fwd = req.headers.get("x-forwarded-for");
  return (fwd?.split(",")[0] || req.headers.get("x-real-ip") || "unknown").trim().slice(0, 64);
}
