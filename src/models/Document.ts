import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const DocumentSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    content: { type: Schema.Types.Mixed, required: true },
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    importedFrom: { type: String, default: null },
  },
  { timestamps: true },
);

export type DocumentDoc = InferSchemaType<typeof DocumentSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const DocumentModel: Model<DocumentDoc> =
  mongoose.models.Document ?? mongoose.model<DocumentDoc>("Document", DocumentSchema);
