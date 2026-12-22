import { connectDB } from "@/lib/db/connect";
import { HttpError, assertObjectId, fail, handle, ok, requireAdminApi } from "@/lib/api";
import { uploadUrl } from "@/lib/uploads";
import { findReferences } from "@/lib/media-references";
import { StoredUpload } from "@/models/StoredUpload";

type Ctx = { params: Promise<{ id: string }> };

export const DELETE = handle(async (req: Request, { params }: Ctx) => {
  await requireAdminApi(req);
  const { id } = await params;
  assertObjectId(id);
  await connectDB();
  const doc = await StoredUpload.findById(id).select("folder filename").lean();
  if (!doc) throw new HttpError(404, "Image not found");
  const refs = await findReferences(uploadUrl(doc.folder, doc.filename));
  if (refs.length) return fail("This image is still in use. Replace it in the listed content first.", 409, { references: refs });
  await StoredUpload.deleteOne({ _id: id });
  return ok({});
});
