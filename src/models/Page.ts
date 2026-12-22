import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

export const PAGE_SLUGS = ["home", "about", "services", "testimonials", "contact"] as const;
export type PageSlug = (typeof PAGE_SLUGS)[number];

const PageSchema = new Schema(
  {
    slug: { type: String, enum: PAGE_SLUGS, required: true, unique: true },
    seoTitle: { type: String, trim: true, maxlength: 120, default: "" },
    seoDescription: { type: String, trim: true, maxlength: 300, default: "" },
    /** Flat key → value map; keys are defined in lib/content/page-fields.ts */
    content: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true, minimize: false },
);

export type PageDoc = InferSchemaType<typeof PageSchema>;
export const Page: Model<PageDoc> = models.Page || model("Page", PageSchema);
