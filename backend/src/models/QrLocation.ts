import { Schema, model, type InferSchemaType } from "mongoose";

const qrLocationSchema = new Schema(
  {
    businessId: { type: Schema.Types.ObjectId, ref: "Business", required: true, index: true },
    name: { type: String, required: true },
    scans: { type: Number, default: 0 },
    conversion: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export type QrLocationDoc = InferSchemaType<typeof qrLocationSchema>;
export const QrLocation = model("QrLocation", qrLocationSchema);
