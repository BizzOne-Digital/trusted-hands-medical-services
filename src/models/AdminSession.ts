import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const AdminSessionSchema = new Schema(
  {
    tokenHash: { type: String, required: true, unique: true },
    csrfToken: { type: String, required: true },
    user: { type: Schema.Types.ObjectId, ref: "AdminUser", required: true, index: true },
    expiresAt: { type: Date, required: true },
    userAgent: { type: String, maxlength: 300 },
  },
  { timestamps: true },
);
// MongoDB removes expired sessions automatically.
AdminSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type AdminSessionDoc = InferSchemaType<typeof AdminSessionSchema>;
export const AdminSession: Model<AdminSessionDoc> =
  models.AdminSession || model("AdminSession", AdminSessionSchema);
