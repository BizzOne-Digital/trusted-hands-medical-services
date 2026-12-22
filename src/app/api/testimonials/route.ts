import { connectDB } from "@/lib/db/connect";
import { fail, handle, ok, parseWith, publicGuard, readJson } from "@/lib/api";
import { testimonialSchema } from "@/lib/validation/schemas";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { Testimonial } from "@/models/Testimonial";

export const POST = handle(async (req: Request) => {
  publicGuard(req);
  await connectDB();
  if (!(await rateLimit("testimonial", clientIp(req), 3, 3600)).ok)
    return fail("Too many submissions. Please try again later.", 429);
  const input = parseWith(testimonialSchema, await readJson(req));
  if (input.website) return ok({});
  // Always pending: only an administrator can approve and publish.
  await Testimonial.create({
    name: input.name,
    email: input.email,
    service: input.service,
    rating: input.rating,
    content: input.content,
    consent: input.consent,
    status: "pending",
    published: false,
  });
  return ok({}, 201);
});
