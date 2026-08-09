import { Schema, model, type InferSchemaType } from "mongoose";

const permissionsSchema = {
  reviews: { type: Boolean, default: true },
  analytics: { type: Boolean, default: false },
  qrCodes: { type: Boolean, default: false },
  businessProfile: { type: Boolean, default: false },
  billing: { type: Boolean, default: false },
};

const employeeInvitationSchema = new Schema(
  {
    businessId: { type: Schema.Types.ObjectId, ref: "Business", required: true, index: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    name: { type: String, required: true },
    role: { type: String, enum: ["manager", "staff"], required: true },
    permissions: permissionsSchema,
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
    status: {
      type: String,
      enum: ["pending", "accepted", "expired", "cancelled"],
      default: "pending",
      index: true,
    },
    invitedBy: { type: String, required: true },
  },
  { timestamps: true }
);

employeeInvitationSchema.index({ businessId: 1, email: 1, status: 1 });

export type EmployeeInvitationDoc = InferSchemaType<typeof employeeInvitationSchema>;
export const EmployeeInvitation = model("EmployeeInvitation", employeeInvitationSchema);
