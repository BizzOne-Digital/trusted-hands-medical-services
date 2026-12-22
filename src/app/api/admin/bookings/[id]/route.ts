import { connectDB } from "@/lib/db/connect";
import { HttpError, assertObjectId, handle, ok, parseWith, readJson, requireAdminApi } from "@/lib/api";
import { adminBookingUpdateSchema } from "@/lib/validation/schemas";
import { Booking } from "@/models/Booking";
import { notifyBookingConfirmed } from "@/lib/notifications";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = handle(async (req: Request, { params }: Ctx) => {
  await requireAdminApi(req);
  const { id } = await params;
  assertObjectId(id);
  const input = parseWith(adminBookingUpdateSchema, await readJson(req));
  await connectDB();
  const booking = await Booking.findById(id);
  if (!booking) throw new HttpError(404, "Booking not found");

  const wasConfirmed = booking.status === "confirmed";
  if (input.status) booking.status = input.status;
  if (input.internalNotes !== undefined) booking.internalNotes = input.internalNotes;
  if (input.preferredDate !== undefined) booking.set("preferredDate", input.preferredDate ? new Date(`${input.preferredDate}T00:00:00Z`) : undefined);
  if (input.preferredTime !== undefined) booking.preferredTime = input.preferredTime;
  await booking.save();

  let email: string | undefined;
  if (booking.status === "confirmed" && (input.sendConfirmation || (!wasConfirmed && input.sendConfirmation !== false))) {
    email = await notifyBookingConfirmed(booking.toObject());
    booking.set("confirmationEmail", email);
    await booking.save();
  }
  return ok({ email });
});

export const DELETE = handle(async (req: Request, { params }: Ctx) => {
  await requireAdminApi(req);
  const { id } = await params;
  assertObjectId(id);
  await connectDB();
  const res = await Booking.deleteOne({ _id: id });
  if (!res.deletedCount) throw new HttpError(404, "Booking not found");
  return ok({});
});
