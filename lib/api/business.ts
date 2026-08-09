import { apiFetch } from "./client";

export interface DayHours {
  isOpen: boolean;
  is24h?: boolean;
  open?: string;
  close?: string;
}

export interface OpeningHours {
  monday?: DayHours;
  tuesday?: DayHours;
  wednesday?: DayHours;
  thursday?: DayHours;
  friday?: DayHours;
  saturday?: DayHours;
  sunday?: DayHours;
}

export interface GalleryImage {
  _id: string;
  url: string;
  publicId?: string;
  type: "logo" | "cover" | "gallery";
}

export interface BusinessRecord {
  _id: string;
  slug: string;
  name: string;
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
  openingHours?: OpeningHours;
  logoUrl?: string;
  coverImageUrl?: string;
  gallery: GalleryImage[];
  status: "draft" | "published" | "unpublished" | "suspended";
}

export interface ProfileStatus {
  completed: boolean;
  percentage: number;
  missingFields: string[];
}

export async function fetchMyBusiness(): Promise<BusinessRecord> {
  return apiFetch<BusinessRecord>("/api/business/me");
}

export async function fetchProfileStatus(): Promise<ProfileStatus> {
  return apiFetch<ProfileStatus>("/api/business/profile-status");
}

export async function updateMyBusiness(patch: Partial<BusinessRecord>): Promise<BusinessRecord> {
  return apiFetch<BusinessRecord>("/api/business/me", { method: "PATCH", body: JSON.stringify(patch) });
}

export async function publishBusiness(): Promise<BusinessRecord> {
  return apiFetch<BusinessRecord>("/api/business/publish", { method: "POST" });
}

export async function unpublishBusiness(): Promise<BusinessRecord> {
  return apiFetch<BusinessRecord>("/api/business/unpublish", { method: "POST" });
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

async function uploadImage(path: string, fieldName: string, file: File): Promise<BusinessRecord> {
  const formData = new FormData();
  formData.append(fieldName, file);
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.success) {
    throw new Error(body?.message ?? "Upload failed");
  }
  return body.data as BusinessRecord;
}

export async function uploadLogo(file: File): Promise<BusinessRecord> {
  return uploadImage("/api/business/logo", "logo", file);
}

export async function uploadCover(file: File): Promise<BusinessRecord> {
  return uploadImage("/api/business/cover", "cover", file);
}

export async function uploadGalleryImage(file: File): Promise<BusinessRecord> {
  return uploadImage("/api/business/gallery", "image", file);
}

export async function removeGalleryImage(imageId: string): Promise<BusinessRecord> {
  return apiFetch<BusinessRecord>(`/api/business/gallery/${imageId}`, { method: "DELETE" });
}
