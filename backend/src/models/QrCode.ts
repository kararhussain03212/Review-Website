import { Schema, model, type InferSchemaType } from "mongoose";

const qrCodeSchema = new Schema(
  {
    businessId: { type: Schema.Types.ObjectId, ref: "Business", required: true, index: true },
    slug: { type: String, required: true, unique: true },
    reviewUrl: { type: String, required: true },
  },
  { timestamps: true }
);

export type QrCodeDoc = InferSchemaType<typeof qrCodeSchema>;
export const QrCode = model("QrCode", qrCodeSchema);
