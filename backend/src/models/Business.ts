import { Schema, model, type InferSchemaType } from "mongoose";

const galleryImageSchema = new Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String },
    type: { type: String, enum: ["logo", "cover", "gallery"], required: true },
  },
  { _id: true }
);

const dayHoursSchema = new Schema(
  {
    isOpen: { type: Boolean, default: false },
    is24h: { type: Boolean, default: false },
    open: { type: String, default: "" },
    close: { type: String, default: "" },
  },
  { _id: false }
);

const businessSchema = new Schema(
  {
    ownerId: { type: String, required: true, index: true },
    slug: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    category: { type: String, required: true },
    description: { type: String, default: "" },

    // Legacy flat address fields (kept for backward compat with the original
    // simple business-profile edit form) plus the richer onboarding fields.
    address: { type: String, default: "" },
    city: { type: String, default: "" },
    country: { type: String, default: "" },
    state: { type: String, default: "" },
    area: { type: String, default: "" },
    postalCode: { type: String, default: "" },
    location: {
      lat: { type: Number },
      lng: { type: Number },
    },

    phone: { type: String, default: "" },
    email: { type: String, default: "" },
    website: { type: String, default: "" },
    whatsapp: { type: String, default: "" },
    social: {
      facebook: { type: String, default: "" },
      instagram: { type: String, default: "" },
      tiktok: { type: String, default: "" },
      linkedin: { type: String, default: "" },
    },

    hours: { type: String, default: "" },
    openingHours: {
      monday: dayHoursSchema,
      tuesday: dayHoursSchema,
      wednesday: dayHoursSchema,
      thursday: dayHoursSchema,
      friday: dayHoursSchema,
      saturday: dayHoursSchema,
      sunday: dayHoursSchema,
    },

    initials: { type: String, required: true },
    logoUrl: { type: String },
    coverImageUrl: { type: String },
    gallery: { type: [galleryImageSchema], default: [] },

    status: {
      type: String,
      enum: ["draft", "published", "unpublished", "suspended"],
      default: "draft",
      index: true,
    },
  },
  { timestamps: true }
);

export type BusinessDoc = InferSchemaType<typeof businessSchema>;
export const Business = model("Business", businessSchema);
