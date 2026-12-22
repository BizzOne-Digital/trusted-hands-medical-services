import { connectDB } from "@/lib/db/connect";
import { handle, ok, parseWith, readJson, requireAdminApi } from "@/lib/api";
import { adminTestimonialSchema } from "@/lib/validation/schemas";
import { Testimonial } from "@/models/Testimonial";
import { TAGS, invalidate } from "@/lib/cache/tags";

/** Admin-entered testimonials (e.g. feedback received by email with the author's permission). */
export const POST = handle(async (req: Request) => {
  await requireAdminApi(req);
  const input = parseWith(adminTestimonialSchema, await readJson(req));
  await connectDB();
  const published = input.status === "approved" && input.published;
  const doc = await Testimonial.create({
    ...input,
    rating: input.rating ?? undefined,
    consent: true,
    published,
    publishedAt: published ? new Date() : undefined,
  });
  invalidate(TAGS.testimonials);
  return ok({ id: String(doc._id) }, 201);
});
