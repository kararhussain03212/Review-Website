import { ObjectId } from "mongodb";
import { Business, type BusinessDoc } from "../models/Business.js";
import { Subscription } from "../models/Subscription.js";
import { getRawDb } from "../config/db.js";
import { slugify, randomSlugSuffix } from "../utils/slug.js";
import type { HydratedDocument } from "mongoose";

function initialsOf(name: string): string {
  return (
    name
      .split(" ")
      .map((part) => part[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase() || "BZ"
  );
}

/** Tries the plain slug, then `-2`, `-3`, … before falling back to a random suffix. */
async function generateUniqueSlug(base: string): Promise<string> {
  const root = slugify(base);
  for (let n = 1; n <= 20; n++) {
    const candidate = n === 1 ? root : `${root}-${n}`;
    const existing = await Business.findOne({ slug: candidate }).select("_id").lean();
    if (!existing) return candidate;
  }
  return `${root}-${randomSlugSuffix()}`;
}

/**
 * Every new Better-Auth user is a business owner by default (this app has no
 * "join an existing business" signup flow yet — employees are invited from
 * inside a dashboard by an existing owner instead). Runs from the
 * `databaseHooks.user.create.after` hook in lib/auth.ts, right after Better
 * Auth persists the new user document.
 *
 * The business starts as "draft" — it only becomes publicly visible once the
 * owner completes onboarding and explicitly publishes it.
 */
export async function provisionBusinessForNewUser(user: {
  id: string;
  name: string;
}): Promise<{ businessId: string; subscriptionId: string }> {
  const slug = await generateUniqueSlug(`${user.name || "my"}-business`);

  const business = await Business.create({
    ownerId: user.id,
    slug,
    name: user.name ? `${user.name}'s Business` : "My Business",
    category: "General",
    initials: initialsOf(user.name || "Business"),
    status: "draft",
  });

  const subscription = await Subscription.create({
    businessId: business._id,
    tier: "Free",
    status: "active",
    price: 0,
    renewalDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    reviewsUsed: 0,
    reviewsLimit: 100,
    employeesUsed: 0,
    employeesLimit: 1,
  });

  // Better Auth's mongodbAdapter stores the user's `id` as the document's raw
  // Mongo `_id` (ObjectId) — there is no separate string `id` field — so the
  // additionalFields (businessId/subscriptionId) are written through the raw
  // driver keyed on `_id`.
  await getRawDb()
    .collection("user")
    .updateOne(
      { _id: new ObjectId(user.id) },
      { $set: { businessId: String(business._id), subscriptionId: String(subscription._id) } }
    );

  return { businessId: String(business._id), subscriptionId: String(subscription._id) };
}

const CHECKLIST_KEYS = ["businessInfo", "contact", "address", "logo", "coverImage", "openingHours"] as const;
type ChecklistKey = (typeof CHECKLIST_KEYS)[number];

function checklist(business: BusinessDoc | HydratedDocument<BusinessDoc>): Record<ChecklistKey, boolean> {
  const hasOpeningHours = Object.values(business.openingHours ?? {}).some(
    (day) => day && (day.isOpen || day.is24h)
  );

  return {
    businessInfo: Boolean(business.name && business.category && business.description),
    contact: Boolean(business.phone || business.email || business.whatsapp),
    address: Boolean(business.address && business.city),
    logo: Boolean(business.logoUrl),
    coverImage: Boolean(business.coverImageUrl),
    openingHours: hasOpeningHours,
  };
}

/** Required subset for publishing — cover image and opening hours stay optional. */
const REQUIRED_FOR_PUBLISH: ChecklistKey[] = ["businessInfo", "contact", "address", "logo"];

export function isBusinessPublishable(business: BusinessDoc | HydratedDocument<BusinessDoc>): {
  publishable: boolean;
  missingFields: string[];
} {
  const state = checklist(business);
  const missingFields = REQUIRED_FOR_PUBLISH.filter((key) => !state[key]);
  return { publishable: missingFields.length === 0, missingFields };
}

export function computeProfileCompletion(business: BusinessDoc | HydratedDocument<BusinessDoc>): {
  completed: boolean;
  percentage: number;
  missingFields: string[];
} {
  const state = checklist(business);
  const missingFields = CHECKLIST_KEYS.filter((key) => !state[key]);
  const percentage = Math.round(((CHECKLIST_KEYS.length - missingFields.length) / CHECKLIST_KEYS.length) * 100);
  return { completed: missingFields.length === 0, percentage, missingFields };
}
