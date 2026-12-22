import { randomBytes } from "node:crypto";
import { after } from "next/server";
import { connectDB } from "@/lib/db/connect";
import { fail, handle, ok, parseWith, publicGuard, readJson } from "@/lib/api";
import { bookingSchema } from "@/lib/validation/schemas";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { Booking } from "@/models/Booking";
import { Service } from "@/models/Service";
import { SiteSettings } from "@/models/SiteSettings";
import { notifyNewBooking } from "@/lib/notifications";

export const POST = handle(async (req: Request) => {
  publicGuard(req);
  await connectDB();
  if (!(await rateLimit("booking", clientIp(req), 5, 600)).ok)
    return fail("Too many requests. Please wait a few minutes and try again.", 429);

  const input = parseWith(bookingSchema, await readJson(req));
  if (input.website) return ok({ reference: "received" }); // honeypot: quietly accept bots

  const settings = await SiteSettings.findOne({ key: "global" }).select("bookingEnabled").lean();
  if (settings && settings.bookingEnabled === false)
    return fail("Online booking is temporarily unavailable. Please send a service request instead.", 409);

  const service = await Service.findOne({ slug: input.serviceSlug, active: true }).select("title licensingStatus bookingEnabled").lean();
  if (!service) return fail("Please select an available service", 422, { fields: { serviceSlug: "Select an available service" } });
  if (service.licensingStatus === "pending" || !service.bookingEnabled)
    return fail(`${service.title} is not available for booking. You can request information instead.`, 422, {
      fields: { serviceSlug: "This service is not available for booking" },
    });

  const reference = `TH-${Date.now().toString(36).toUpperCase().slice(-5)}${randomBytes(2).toString("hex").toUpperCase()}`;
  const booking = await Booking.create({
    reference,
    fullName: input.fullName,
    email: input.email,
    phone: input.phone,
    serviceSlug: input.serviceSlug,
    serviceTitle: service.title,
    preferredDate: input.preferredDate ? new Date(`${input.preferredDate}T00:00:00Z`) : undefined,
    preferredTime: input.preferredTime ?? "",
    location: input.location,
    message: input.message,
  });

  // Saved first; email runs after the response and its real outcome is recorded.
  after(async () => {
    const r = await notifyNewBooking(booking.toObject());
    await Booking.updateOne({ _id: booking._id }, { notificationEmail: r.notification, acknowledgementEmail: r.acknowledgement });
  });

  return ok({ reference }, 201);
});
