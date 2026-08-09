const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export interface PublicBusinessCard {
  name: string;
  slug: string;
  category: string;
  description: string;
  city: string;
  area: string;
  logoUrl?: string;
  coverImageUrl?: string;
  rating: number;
  reviewCount: number;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PublicBusinessSearchParams {
  q?: string;
  category?: string;
  city?: string;
  rating?: number;
  sort?: "rating" | "reviews" | "newest" | "az";
  page?: number;
  limit?: number;
}

async function publicFetch<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`);
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.success) {
    throw new Error(body?.message ?? "Something went wrong.");
  }
  return body.data as T;
}

export async function searchPublicBusinesses(
  params: PublicBusinessSearchParams
): Promise<{ businesses: PublicBusinessCard[]; pagination: Pagination }> {
  const search = new URLSearchParams();
  if (params.q) search.set("q", params.q);
  if (params.category) search.set("category", params.category);
  if (params.city) search.set("city", params.city);
  if (params.rating) search.set("rating", String(params.rating));
  if (params.sort) search.set("sort", params.sort);
  search.set("page", String(params.page ?? 1));
  search.set("limit", String(params.limit ?? 20));

  return publicFetch(`/api/public/businesses?${search.toString()}`);
}

export interface PublicBusinessProfile {
  name: string;
  slug: string;
  category: string;
  description: string;
  address: string;
  city: string;
  country: string;
  state: string;
  area: string;
  postalCode: string;
  location?: { lat: number; lng: number };
  phone: string;
  email: string;
  website: string;
  whatsapp: string;
  social: { facebook?: string; instagram?: string; tiktok?: string; linkedin?: string };
  hours: string;
  openingHours?: Record<string, { isOpen: boolean; is24h?: boolean; open?: string; close?: string }>;
  logoUrl?: string;
  coverImageUrl?: string;
  gallery: Array<{ url: string; type: string }>;
  rating: number;
  reviewCount: number;
}

export async function fetchPublicBusiness(slug: string): Promise<PublicBusinessProfile> {
  return publicFetch(`/api/public/businesses/${slug}`);
}

export interface PublicReview {
  customerName: string;
  customerInitials: string;
  rating: number;
  text: string;
  date: string;
  reply?: string;
}

export async function fetchPublicBusinessReviews(
  slug: string,
  params: { page?: number; limit?: number; rating?: number; sort?: "newest" | "oldest" | "highest" | "lowest" } = {}
): Promise<{ reviews: PublicReview[]; pagination: Pagination }> {
  const search = new URLSearchParams();
  search.set("page", String(params.page ?? 1));
  search.set("limit", String(params.limit ?? 10));
  if (params.rating) search.set("rating", String(params.rating));
  if (params.sort) search.set("sort", params.sort);

  return publicFetch(`/api/public/businesses/${slug}/reviews?${search.toString()}`);
}
