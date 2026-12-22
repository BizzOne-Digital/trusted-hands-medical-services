import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

export const TESTIMONIAL_STATUSES = ["pending", "approved", "rejected"] as const;

const TestimonialSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, lowercase: true, trim: true, maxlength: 254, default: "" },
    service: { type: String, trim: true, maxlength: 120, default: "" },
    rating: { type: Number, min: 1, max: 5 },
    content: { type: String, required: true, trim: true, maxlength: 1500 },
    consent: { type: Boolean, required: true },
    status: { type: String, enum: TESTIMONIAL_STATUSES, default: "pending", index: true },
    published: { type: Boolean, default: false },
    publishedAt: { type: Date },
  },
  { timestamps: true },
);
TestimonialSchema.index({ status: 1, published: 1, publishedAt: -1 });

export type TestimonialDoc = InferSchemaType<typeof TestimonialSchema>;
export const Testimonial: Model<TestimonialDoc> =
  models.Testimonial || model("Testimonial", TestimonialSchema);
