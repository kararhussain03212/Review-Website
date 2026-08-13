import { Schema, model, type InferSchemaType } from "mongoose";

const reviewSchema = new Schema(
  {
    businessId: { type: Schema.Types.ObjectId, ref: "Business", required: true, index: true },
    customerName: { type: String, required: true },
    customerInitials: { type: String, required: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    text: { type: String, required: true },
    date: { type: String, required: true },
    status: { type: String, enum: ["pending", "published", "rejected"], default: "pending" },
    location: { type: String, default: "" },
    reply: { type: String },
    imageUrl: { type: String },
    imagePublicId: { type: String },
  },
  { timestamps: true }
);

reviewSchema.index({ businessId: 1, createdAt: -1 });
reviewSchema.index({ businessId: 1, status: 1 });
reviewSchema.index({ businessId: 1, rating: 1 });

export type ReviewDoc = InferSchemaType<typeof reviewSchema>;
export const Review = model("Review", reviewSchema);
