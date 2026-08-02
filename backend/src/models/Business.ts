import { Schema, model, type InferSchemaType } from "mongoose";

const businessSchema = new Schema(
  {
    ownerId: { type: String, required: true, index: true },
    name: { type: String, required: true },
    category: { type: String, required: true },
    description: { type: String, default: "" },
    address: { type: String, default: "" },
    city: { type: String, default: "" },
    phone: { type: String, default: "" },
    website: { type: String, default: "" },
    hours: { type: String, default: "" },
    initials: { type: String, required: true },
    logoUrl: { type: String },
  },
  { timestamps: true }
);

export type BusinessDoc = InferSchemaType<typeof businessSchema>;
export const Business = model("Business", businessSchema);
