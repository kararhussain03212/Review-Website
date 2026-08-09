import { Schema, model, type InferSchemaType } from "mongoose";

const analyticsSchema = new Schema(
  {
    businessId: { type: Schema.Types.ObjectId, ref: "Business", required: true, index: true },
    date: { type: Date, required: true },
    reviewsReceived: { type: Number, default: 0 },
    reviewsPublished: { type: Number, default: 0 },
    averageRating: { type: Number, default: 0 },
    qrScans: { type: Number, default: 0 },
    visitors: { type: Number, default: 0 },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

analyticsSchema.index({ businessId: 1, date: 1 }, { unique: true });

export type AnalyticsDoc = InferSchemaType<typeof analyticsSchema>;
export const Analytics = model("Analytics", analyticsSchema);
