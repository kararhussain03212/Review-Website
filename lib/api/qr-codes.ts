import { apiFetch } from "./client";

export interface QrCodeRecord {
  id: string;
  name: string;
  slug: string;
  reviewUrl: string;
  scans: number;
  active: boolean;
  createdAt: string;
}

interface BackendQrCode {
  _id: string;
  name: string;
  slug: string;
  reviewUrl: string;
  scans: number;
  active: boolean;
  createdAt: string;
}

function toQrCode(doc: BackendQrCode): QrCodeRecord {
  return {
    id: doc._id,
    name: doc.name,
    slug: doc.slug,
    reviewUrl: doc.reviewUrl,
    scans: doc.scans,
    active: doc.active,
    createdAt: doc.createdAt,
  };
}

export async function fetchQrCodes(): Promise<QrCodeRecord[]> {
  const docs = await apiFetch<BackendQrCode[]>("/api/qr-codes");
  return docs.map(toQrCode);
}

export async function createQrCode(name?: string): Promise<QrCodeRecord> {
  const doc = await apiFetch<BackendQrCode>("/api/qr-codes", {
    method: "POST",
    body: JSON.stringify(name ? { name } : {}),
  });
  return toQrCode(doc);
}

export async function setQrCodeActive(id: string, active: boolean): Promise<QrCodeRecord> {
  const doc = await apiFetch<BackendQrCode>(`/api/qr-codes/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ active }),
  });
  return toQrCode(doc);
}

export async function deleteQrCode(id: string): Promise<void> {
  await apiFetch(`/api/qr-codes/${id}`, { method: "DELETE" });
}

export interface QrScanTrendPoint {
  label: string;
  date: string;
  scans: number;
}

export async function fetchQrScanTrend(): Promise<QrScanTrendPoint[]> {
  return apiFetch<QrScanTrendPoint[]>("/api/qr-codes/scans/trend");
}
