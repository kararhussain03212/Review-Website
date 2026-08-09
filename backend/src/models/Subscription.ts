import { Schema, model, type InferSchemaType } from "mongoose";

const subscriptionSchema = new Schema(
  {
    businessId: { type: Schema.Types.ObjectId, ref: "Business", required: true, index: true },
    tier: { type: String, enum: ["Free", "Pro", "Business"], default: "Free", required: true },
    status: {
      type: String,
      enum: ["active", "trialing", "past_due", "cancelled", "expired"],
      default: "active",
    },
    price: { type: Number, required: true, default: 0 },
    renewalDate: { type: String, required: true },
    reviewsUsed: { type: Number, default: 0 },
    reviewsLimit: { type: Number, required: true },
    employeesUsed: { type: Number, default: 0 },
    employeesLimit: { type: Number, required: true },
  },
  { timestamps: true }
);

subscriptionSchema.index({ businessId: 1, status: 1 });

export type SubscriptionDoc = InferSchemaType<typeof subscriptionSchema>;
export const Subscription = model("Subscription", subscriptionSchema);
