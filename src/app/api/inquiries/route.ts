import { after } from "next/server";
import { connectDB } from "@/lib/db/connect";
import { fail, handle, ok, parseWith, publicGuard, readJson } from "@/lib/api";
import { inquirySchema } from "@/lib/validation/schemas";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { Inquiry } from "@/models/Inquiry";
import { notifyNewInquiry } from "@/lib/notifications";

export const POST = handle(async (req: Request) => {
  publicGuard(req);
  await connectDB();
  if (!(await rateLimit("inquiry", clientIp(req), 6, 600)).ok)
    return fail("Too many requests. Please wait a few minutes and try again.", 429);

  const input = parseWith(inquirySchema, await readJson(req));
  if (input.website) return ok({});
  const type = input.service.startsWith("Non-Medical") ? "information" : input.type;

  const inquiry = await Inquiry.create({
    type,
    fullName: input.fullName,
    email: input.email,
    phone: input.phone,
    service: input.service,
    preferredDate: input.preferredDate ? new Date(`${input.preferredDate}T00:00:00Z`) : undefined,
    preferredTime: input.preferredTime ?? "",
    location: input.location,
    message: input.message,
  });

  after(async () => {
    const r = await notifyNewInquiry(inquiry.toObject());
    await Inquiry.updateOne({ _id: inquiry._id }, { notificationEmail: r.notification, acknowledgementEmail: r.acknowledgement });
  });

  return ok({}, 201);
});
