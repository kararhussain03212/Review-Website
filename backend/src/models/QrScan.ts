import { Schema, model, type InferSchemaType } from "mongoose";

const qrScanSchema = new Schema(
  {
    businessId: { type: Schema.Types.ObjectId, ref: "Business", required: true, index: true },
    qrCodeId: { type: Schema.Types.ObjectId, ref: "QrCode", required: true, index: true },
    timestamp: { type: Date, required: true, default: Date.now },
  },
  { timestamps: false }
);

qrScanSchema.index({ businessId: 1, timestamp: 1 });

export type QrScanDoc = InferSchemaType<typeof qrScanSchema>;
export const QrScan = model("QrScan", qrScanSchema);
