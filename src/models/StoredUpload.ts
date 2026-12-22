import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

export const UPLOAD_FOLDERS = ["products", "gallery", "pages", "misc"] as const;
export type UploadFolder = (typeof UPLOAD_FOLDERS)[number];

const StoredUploadSchema = new Schema(
  {
    folder: { type: String, enum: UPLOAD_FOLDERS, required: true },
    filename: { type: String, required: true, maxlength: 120 },
    originalName: { type: String, trim: true, maxlength: 200, default: "" },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true, min: 1 },
    width: { type: Number },
    height: { type: Number },
    data: { type: Buffer, required: true, select: false },
  },
  { timestamps: true },
);
StoredUploadSchema.index({ folder: 1, filename: 1 }, { unique: true });
StoredUploadSchema.index({ createdAt: -1 });

export type StoredUploadDoc = InferSchemaType<typeof StoredUploadSchema>;
export const StoredUpload: Model<StoredUploadDoc> =
  models.StoredUpload || model("StoredUpload", StoredUploadSchema);
