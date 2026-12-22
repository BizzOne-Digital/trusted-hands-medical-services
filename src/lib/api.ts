import { NextResponse } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { isValidObjectId } from "mongoose";
import type { z } from "zod";
import { getAdmin, verifyCsrf, type AdminContext } from "@/lib/auth/session";
import { fieldErrors } from "@/lib/validation/schemas";

export const NO_STORE = { "Cache-Control": "no-store, max-age=0" };

export function ok<T extends object>(data: T, status = 200) {
  return NextResponse.json({ success: true, ...data }, { status, headers: NO_STORE });
}
export function fail(message: string, status = 400, extra?: object) {
  return NextResponse.json({ success: false, error: message, ...extra }, { status, headers: NO_STORE });
}

export async function readJson(req: Request): Promise<unknown> {
  const type = req.headers.get("content-type") ?? "";
  if (!type.includes("application/json")) throw new HttpError(415, "Expected JSON body");
  const len = Number(req.headers.get("content-length") || 0);
  if (len > 200_000) throw new HttpError(413, "Request body too large");
  try {
    return await req.json();
  } catch {
    throw new HttpError(400, "Invalid JSON body");
  }
}

export function parseWith<S extends z.ZodType>(schema: S, data: unknown): z.output<S> {
  const res = schema.safeParse(data);
  if (!res.success) throw new HttpError(422, "Please correct the highlighted fields", { fields: fieldErrors(res.error) });
  return res.data;
}

export class HttpError extends Error {
  constructor(public status: number, message: string, public extra?: object) {
    super(message);
  }
}

/** Same-origin check: blocks cross-site form posts even if cookies were somehow sent. */
function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return true; // non-browser clients; CSRF header still required for admin mutations
  try {
    return new URL(origin).host === new URL(req.url).host || new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}

/** Every admin API handler calls this. Authorization never relies on the proxy alone. */
export async function requireAdminApi(req: Request): Promise<AdminContext> {
  const admin = await getAdmin();
  if (!admin) throw new HttpError(401, "Authentication required");
  const method = req.method.toUpperCase();
  if (method !== "GET" && method !== "HEAD") {
    if (!sameOrigin(req)) throw new HttpError(403, "Cross-origin request blocked");
    if (!verifyCsrf(admin, req.headers.get("x-csrf-token"))) throw new HttpError(403, "Invalid or missing CSRF token");
  }
  return admin;
}

export function assertObjectId(id: string) {
  if (!isValidObjectId(id)) throw new HttpError(404, "Not found");
}

export function publicGuard(req: Request) {
  if (!sameOrigin(req)) throw new HttpError(403, "Cross-origin request blocked");
}

export function handle<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      return await fn(...args);
    } catch (err) {
      unstable_rethrow(err); // let Next.js internal control-flow errors propagate
      if (err instanceof HttpError) return fail(err.message, err.status, err.extra);
      const e = err as { code?: number; name?: string; message?: string };
      if (e?.code === 11000) return fail("A record with that value already exists", 409);
      if (e?.name === "ValidationError") return fail("Invalid data", 422);
      console.error("[api] unhandled error:", e?.name ?? "Error", e?.message?.slice(0, 200));
      return fail("Something went wrong. Please try again.", 500);
    }
  };
}
