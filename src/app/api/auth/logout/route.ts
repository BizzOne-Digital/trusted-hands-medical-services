import { HttpError, fail, handle, ok, requireAdminApi } from "@/lib/api";
import { destroySession } from "@/lib/auth/session";

export const POST = handle(async (req: Request) => {
  try {
    await requireAdminApi(req);
  } catch (err) {
    // A valid session with a bad CSRF token must not be logged out by a third-party site.
    if (err instanceof HttpError && err.status === 403) return fail(err.message, 403);
  }
  await destroySession();
  return ok({});
});
