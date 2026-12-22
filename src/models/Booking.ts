import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

export const BOOKING_STATUSES = ["pending", "confirmed", "completed", "cancelled"] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];
export const EMAIL_STATUSES = ["pending", "sent", "failed", "skipped"] as const;

const BookingSchema = new Schema(
  {
    reference: { type: String, required: true, unique: true },
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    serviceSlug: { type: String, required: true, trim: true },
    serviceTitle: { type: String, required: true, trim: true },
    preferredDate: { type: Date },
    preferredTime: { type: String, trim: true, maxlength: 20, default: "" },
    location: { type: String, trim: true, maxlength: 160, default: "" },
    message: { type: String, trim: true, maxlength: 2000, default: "" },
    status: { type: String, enum: BOOKING_STATUSES, default: "pending", index: true },
    internalNotes: { type: String, trim: true, maxlength: 4000, default: "" },
    notificationEmail: { type: String, enum: EMAIL_STATUSES, default: "pending" },
    acknowledgementEmail: { type: String, enum: EMAIL_STATUSES, default: "pending" },
    confirmationEmail: { type: String, enum: EMAIL_STATUSES },
  },
  { timestamps: true },
);
BookingSchema.index({ createdAt: -1 });
BookingSchema.index({ fullName: "text", email: "text", location: "text", message: "text" });

export type BookingDoc = InferSchemaType<typeof BookingSchema>;
export const Booking: Model<BookingDoc> = models.Booking || model("Booking", BookingSchema);
