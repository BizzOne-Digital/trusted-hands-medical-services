import { connectDB } from "@/lib/db/connect";
import { handle, ok, parseWith, readJson, requireAdminApi } from "@/lib/api";
import { adminServiceSchema } from "@/lib/validation/schemas";
import { Service } from "@/models/Service";
import { TAGS, invalidate } from "@/lib/cache/tags";

export const POST = handle(async (req: Request) => {
  await requireAdminApi(req);
  const input = parseWith(adminServiceSchema, await readJson(req));
  await connectDB();
  if (input.licensingStatus === "pending") input.bookingEnabled = false;
  const doc = await Service.create(input);
  invalidate(TAGS.services);
  return ok({ id: String(doc._id) }, 201);
});
