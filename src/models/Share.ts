import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const ShareSchema = new Schema(
  {
    documentId: { type: Schema.Types.ObjectId, ref: "Document", required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    role: { type: String, enum: ["editor"], default: "editor" },
  },
  { timestamps: true },
);

ShareSchema.index({ documentId: 1, userId: 1 }, { unique: true });

export type ShareDoc = InferSchemaType<typeof ShareSchema> & { _id: mongoose.Types.ObjectId };

export const Share: Model<ShareDoc> =
  mongoose.models.Share ?? mongoose.model<ShareDoc>("Share", ShareSchema);
