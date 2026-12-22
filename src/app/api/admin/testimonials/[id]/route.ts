import { connectDB } from "@/lib/db/connect";
import { HttpError, assertObjectId, handle, ok, parseWith, readJson, requireAdminApi } from "@/lib/api";
import { adminTestimonialSchema } from "@/lib/validation/schemas";
import { Testimonial } from "@/models/Testimonial";
import { TAGS, invalidate } from "@/lib/cache/tags";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = handle(async (req: Request, { params }: Ctx) => {
  await requireAdminApi(req);
  const { id } = await params;
  assertObjectId(id);
  const input = parseWith(adminTestimonialSchema.partial(), await readJson(req));
  await connectDB();
  const doc = await Testimonial.findById(id);
  if (!doc) throw new HttpError(404, "Testimonial not found");
  if (input.name !== undefined) doc.name = input.name;
  if (input.service !== undefined) doc.service = input.service;
  if (input.content !== undefined) doc.content = input.content;
  if (input.rating !== undefined) doc.set("rating", input.rating ?? undefined);
  if (input.status !== undefined) doc.status = input.status;
  if (input.published !== undefined) doc.published = input.published;
  // Only approved testimonials with consent can be public.
  if (doc.status !== "approved" || !doc.consent) doc.published = false;
  if (doc.published && !doc.publishedAt) doc.publishedAt = new Date();
  await doc.save();
  invalidate(TAGS.testimonials);
  return ok({ published: doc.published, status: doc.status });
});

export const DELETE = handle(async (req: Request, { params }: Ctx) => {
  await requireAdminApi(req);
  const { id } = await params;
  assertObjectId(id);
  await connectDB();
  const res = await Testimonial.deleteOne({ _id: id });
  if (!res.deletedCount) throw new HttpError(404, "Testimonial not found");
  invalidate(TAGS.testimonials);
  return ok({});
});
