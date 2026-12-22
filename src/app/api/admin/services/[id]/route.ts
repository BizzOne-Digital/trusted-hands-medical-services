import { connectDB } from "@/lib/db/connect";
import { HttpError, assertObjectId, handle, ok, parseWith, readJson, requireAdminApi } from "@/lib/api";
import { adminServiceSchema } from "@/lib/validation/schemas";
import { Service } from "@/models/Service";
import { TAGS, invalidate } from "@/lib/cache/tags";
import { cleanupReplacedUploads } from "@/lib/media-references";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = handle(async (req: Request, { params }: Ctx) => {
  await requireAdminApi(req);
  const { id } = await params;
  assertObjectId(id);
  const input = parseWith(adminServiceSchema, await readJson(req));
  // Licensing pending always blocks booking, regardless of the toggle.
  if (input.licensingStatus === "pending") input.bookingEnabled = false;
  await connectDB();
  const before = await Service.findById(id).select("image").lean();
  if (!before) throw new HttpError(404, "Service not found");
  await Service.updateOne({ _id: id }, { $set: input }, { runValidators: true });
  invalidate(TAGS.services);
  await cleanupReplacedUploads([before.image ?? ""], [input.image]);
  return ok({});
});

export const DELETE = handle(async (req: Request, { params }: Ctx) => {
  await requireAdminApi(req);
  const { id } = await params;
  assertObjectId(id);
  await connectDB();
  const doc = await Service.findByIdAndDelete(id).lean();
  if (!doc) throw new HttpError(404, "Service not found");
  invalidate(TAGS.services);
  await cleanupReplacedUploads([doc.image ?? ""], []);
  return ok({});
});
