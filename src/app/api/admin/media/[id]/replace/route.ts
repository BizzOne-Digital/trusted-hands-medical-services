import { connectDB } from "@/lib/db/connect";
import { HttpError, assertObjectId, handle, ok, readJson, requireAdminApi } from "@/lib/api";
import { parseUploadUrl, uploadUrl } from "@/lib/uploads";
import { replaceReferences } from "@/lib/media-references";
import { StoredUpload } from "@/models/StoredUpload";
import { invalidate } from "@/lib/cache/tags";

/**
 * Replace flow: the client uploads the new image first (POST /api/upload), then calls this
 * with the new URL. References are switched over, and only then is the old image deleted.
 * If anything fails before the switch, the old image and content stay untouched.
 */
export const POST = handle(async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  await requireAdminApi(req);
  const { id } = await params;
  assertObjectId(id);
  const body = (await readJson(req)) as { newUrl?: unknown };
  const target = typeof body.newUrl === "string" ? parseUploadUrl(body.newUrl) : null;
  if (!target) throw new HttpError(422, "Invalid replacement image");

  await connectDB();
  const [old, replacement] = await Promise.all([
    StoredUpload.findById(id).select("folder filename").lean(),
    StoredUpload.findOne(target).select("_id").lean(),
  ]);
  if (!old) throw new HttpError(404, "Original image not found");
  if (!replacement) throw new HttpError(422, "Replacement image was not found. Upload it again.");

  const oldUrl = uploadUrl(old.folder, old.filename);
  const newUrl = uploadUrl(target.folder, target.filename);
  const tags = await replaceReferences(oldUrl, newUrl);
  if (tags.length) invalidate(...tags);
  await StoredUpload.deleteOne({ _id: id });
  return ok({ url: newUrl, updated: tags.length });
});
