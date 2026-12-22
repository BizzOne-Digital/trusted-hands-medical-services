import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

/** Temporary chunk storage so uploads larger than Vercel's request-body limit can be assembled server-side. */
const UploadChunkSchema = new Schema(
  {
    uploadId: { type: String, required: true },
    index: { type: Number, required: true, min: 0 },
    data: { type: Buffer, required: true },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true },
);
UploadChunkSchema.index({ uploadId: 1, index: 1 }, { unique: true });
UploadChunkSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type UploadChunkDoc = InferSchemaType<typeof UploadChunkSchema>;
export const UploadChunk: Model<UploadChunkDoc> = models.UploadChunk || model("UploadChunk", UploadChunkSchema);
