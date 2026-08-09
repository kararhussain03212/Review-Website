import { Schema, model, type InferSchemaType } from "mongoose";

const ACTIVITY_TYPES = [
  "review_received",
  "review_approved",
  "review_rejected",
  "subscription_renewed",
  "employee_added",
  "employee_joined",
  "qr_downloaded",
  "qr_created",
  "business_updated",
] as const;

const activitySchema = new Schema(
  {
    businessId: { type: Schema.Types.ObjectId, ref: "Business", required: true, index: true },
    type: { type: String, enum: ACTIVITY_TYPES, required: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    timestamp: { type: String, required: true },
  },
  { timestamps: true }
);

export type ActivityDoc = InferSchemaType<typeof activitySchema>;
export const Activity = model("Activity", activitySchema);
