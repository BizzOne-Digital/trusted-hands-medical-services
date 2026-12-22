import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

export const LICENSING_STATUSES = ["not_required", "pending", "licensed"] as const;

const ServiceSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 80, match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/ },
    shortDescription: { type: String, required: true, trim: true, maxlength: 400 },
    detailedDescription: { type: String, trim: true, maxlength: 4000, default: "" },
    highlights: { type: [String], default: [] },
    image: { type: String, trim: true, default: "" },
    imageAlt: { type: String, trim: true, maxlength: 200, default: "" },
    order: { type: Number, default: 0 },
    ctaLabel: { type: String, trim: true, maxlength: 40, default: "Request a Quote" },
    active: { type: Boolean, default: true },
    licensingStatus: { type: String, enum: LICENSING_STATUSES, default: "not_required" },
    bookingEnabled: { type: Boolean, default: true },
  },
  { timestamps: true },
);
ServiceSchema.index({ active: 1, order: 1 });

export type ServiceDoc = InferSchemaType<typeof ServiceSchema>;
export const Service: Model<ServiceDoc> = models.Service || model("Service", ServiceSchema);
