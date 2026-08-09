import { Schema, model, type InferSchemaType } from "mongoose";

const employeeSchema = new Schema(
  {
    businessId: { type: Schema.Types.ObjectId, ref: "Business", required: true, index: true },
    /** Set once the invited employee accepts and creates/links their own Better-Auth account. */
    userId: { type: String, default: null },
    name: { type: String, required: true },
    initials: { type: String, required: true },
    role: { type: String, required: true },
    email: { type: String, required: true },
    status: { type: String, enum: ["active", "invited", "suspended"], default: "invited" },
    reviewsHandled: { type: Number, default: 0 },
    joinedDate: { type: String, required: true },
    permissions: {
      reviews: { type: Boolean, default: true },
      analytics: { type: Boolean, default: false },
      qrCodes: { type: Boolean, default: false },
      businessProfile: { type: Boolean, default: false },
      billing: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

employeeSchema.index({ businessId: 1, userId: 1 });

export type EmployeeDoc = InferSchemaType<typeof employeeSchema>;
export const Employee = model("Employee", employeeSchema);
