const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

async function publicFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.success) {
    throw new Error(body?.message ?? "This review link is invalid or expired.");
  }
  return body.data as T;
}

async function publicFormFetch<T>(path: string, formData: FormData): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, { method: "POST", body: formData });
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.success) {
    throw new Error(body?.message ?? "This review link is invalid or expired.");
  }
  return body.data as T;
}

export interface QrReviewInfo {
  businessName: string;
  businessSlug: string;
}

export async function fetchQrReviewInfo(token: string): Promise<QrReviewInfo> {
  return publicFetch(`/api/public/qr/${token}`);
}

export interface SubmitQrReviewInput {
  customerName: string;
  customerInitials: string;
  customerEmail?: string;
  rating: number;
  text: string;
  image?: File;
}

export async function submitQrReview(token: string, input: SubmitQrReviewInput): Promise<void> {
  const formData = new FormData();
  formData.append("customerName", input.customerName);
  formData.append("customerInitials", input.customerInitials);
  if (input.customerEmail) formData.append("customerEmail", input.customerEmail);
  formData.append("rating", String(input.rating));
  formData.append("text", input.text);
  if (input.image) formData.append("image", input.image);

  await publicFormFetch(`/api/public/qr/${token}/reviews`, formData);
}
