import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const SocialSchema = new Schema(
  { label: { type: String, trim: true, maxlength: 40 }, url: { type: String, trim: true, maxlength: 300 } },
  { _id: false },
);

const SiteSettingsSchema = new Schema(
  {
    key: { type: String, default: "global", unique: true },
    businessName: { type: String, required: true, trim: true, maxlength: 120 },
    tagline: { type: String, trim: true, maxlength: 200, default: "" },
    logo: { type: String, trim: true, default: "" },
    logoDark: { type: String, trim: true, default: "" },
    favicon: { type: String, trim: true, default: "" },
    phone: { type: String, trim: true, maxlength: 30, default: "" },
    email: { type: String, trim: true, maxlength: 254, default: "" },
    businessHours: { type: String, trim: true, maxlength: 400, default: "" },
    socialLinks: { type: [SocialSchema], default: [] },
    seoTitle: { type: String, trim: true, maxlength: 120, default: "" },
    seoDescription: { type: String, trim: true, maxlength: 300, default: "" },
    ogImage: { type: String, trim: true, default: "" },
    footerText: { type: String, trim: true, maxlength: 500, default: "" },
    bookingEnabled: { type: Boolean, default: true },
    bookingNotice: { type: String, trim: true, maxlength: 300, default: "" },
  },
  { timestamps: true },
);

export type SiteSettingsDoc = InferSchemaType<typeof SiteSettingsSchema>;
export const SiteSettings: Model<SiteSettingsDoc> =
  models.SiteSettings || model("SiteSettings", SiteSettingsSchema);
