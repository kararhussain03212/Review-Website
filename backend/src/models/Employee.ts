import { Schema, model, type InferSchemaType } from "mongoose";

const employeeSchema = new Schema(
  {
    businessId: { type: Schema.Types.ObjectId, ref: "Business", required: true, index: true },
    name: { type: String, required: true },
    initials: { type: String, required: true },
    role: { type: String, required: true },
    email: { type: String, required: true },
    status: { type: String, enum: ["active", "invited", "suspended"], default: "invited" },
    reviewsHandled: { type: Number, default: 0 },
    joinedDate: { type: String, required: true },
  },
  { timestamps: true }
);

export type EmployeeDoc = InferSchemaType<typeof employeeSchema>;
export const Employee = model("Employee", employeeSchema);
