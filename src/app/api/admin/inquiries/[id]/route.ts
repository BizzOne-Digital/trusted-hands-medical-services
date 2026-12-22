import { connectDB } from "@/lib/db/connect";
import { HttpError, assertObjectId, handle, ok, parseWith, readJson, requireAdminApi } from "@/lib/api";
import { adminInquiryUpdateSchema } from "@/lib/validation/schemas";
import { Inquiry } from "@/models/Inquiry";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = handle(async (req: Request, { params }: Ctx) => {
  await requireAdminApi(req);
  const { id } = await params;
  assertObjectId(id);
  const input = parseWith(adminInquiryUpdateSchema, await readJson(req));
  await connectDB();
  const res = await Inquiry.updateOne({ _id: id }, { $set: input }, { runValidators: true });
  if (!res.matchedCount) throw new HttpError(404, "Inquiry not found");
  return ok({});
});

export const DELETE = handle(async (req: Request, { params }: Ctx) => {
  await requireAdminApi(req);
  const { id } = await params;
  assertObjectId(id);
  await connectDB();
  const res = await Inquiry.deleteOne({ _id: id });
  if (!res.deletedCount) throw new HttpError(404, "Inquiry not found");
  return ok({});
});
