import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { EMAIL_STATUSES } from "./Booking";

export const INQUIRY_STATUSES = ["new", "in_progress", "resolved", "archived"] as const;
export const INQUIRY_TYPES = ["service_request", "quote", "information"] as const;

const InquirySchema = new Schema(
  {
    type: { type: String, enum: INQUIRY_TYPES, default: "service_request", index: true },
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    service: { type: String, required: true, trim: true, maxlength: 120 },
    preferredDate: { type: Date },
    preferredTime: { type: String, trim: true, maxlength: 20, default: "" },
    location: { type: String, trim: true, maxlength: 160, default: "" },
    message: { type: String, trim: true, maxlength: 2000, default: "" },
    status: { type: String, enum: INQUIRY_STATUSES, default: "new", index: true },
    read: { type: Boolean, default: false, index: true },
    internalNotes: { type: String, trim: true, maxlength: 4000, default: "" },
    notificationEmail: { type: String, enum: EMAIL_STATUSES, default: "pending" },
    acknowledgementEmail: { type: String, enum: EMAIL_STATUSES, default: "pending" },
  },
  { timestamps: true },
);
InquirySchema.index({ createdAt: -1 });
InquirySchema.index({ fullName: "text", email: "text", location: "text", message: "text" });

export type InquiryDoc = InferSchemaType<typeof InquirySchema>;
export const Inquiry: Model<InquiryDoc> = models.Inquiry || model("Inquiry", InquirySchema);
