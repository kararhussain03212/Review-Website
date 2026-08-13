import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Globe, Mail, MapPin, Phone, Star } from "lucide-react";
import { PublicHeader } from "@/components/public/PublicHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

interface PublicBusinessProfile {
  name: string;
  slug: string;
  category: string;
  description: string;
  address: string;
  city: string;
  country: string;
  area: string;
  phone: string;
  email: string;
  website: string;
  whatsapp: string;
  social: { facebook?: string; instagram?: string; tiktok?: string; linkedin?: string };
  hours: string;
  openingHours?: Record<string, { isOpen: boolean; is24h?: boolean; open?: string; close?: string }>;
  logoUrl?: string;
  coverImageUrl?: string;
  gallery: Array<{ url: string }>;
  rating: number;
  reviewCount: number;
}

interface PublicReview {
  customerName: string;
  customerInitials: string;
  rating: number;
  text: string;
  date: string;
  reply?: string;
  imageUrl?: string;
}

async function getBusiness(slug: string): Promise<PublicBusinessProfile | null> {
  const res = await fetch(`${API_BASE_URL}/api/public/businesses/${slug}`, { cache: "no-store" });
  if (!res.ok) return null;
  const body = await res.json();
  return body.data;
}

async function getReviews(slug: string): Promise<PublicReview[]> {
  const res = await fetch(`${API_BASE_URL}/api/public/businesses/${slug}/reviews?limit=20`, { cache: "no-store" });
  if (!res.ok) return [];
  const body = await res.json();
  return body.data?.reviews ?? [];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const business = await getBusiness(slug);
  if (!business) return { title: "Business not found — ReviewHub" };

  const title = `${business.name} – Reviews, Rating & Business Information`;
  const description = `Read customer reviews, ratings, business information, opening hours and more about ${business.name}.`;

  return {
    title,
    description,
    alternates: { canonical: `/business/${business.slug}` },
    openGraph: {
      title,
      description,
      type: "website",
      images: business.coverImageUrl ? [business.coverImageUrl] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: business.coverImageUrl ? [business.coverImageUrl] : undefined,
    },
  };
}

const DAY_LABELS: Record<string, string> = {
  monday: "Monday",
  tuesday: "Tuesday",
  wednesday: "Wednesday",
  thursday: "Thursday",
  friday: "Friday",
  saturday: "Saturday",
  sunday: "Sunday",
};

function RatingBar({ label, count, total }: { label: string; count: number; total: number }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="w-10 shrink-0 text-muted-foreground">{label}</span>
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-amber-400" style={{ width: `${pct}%` }} />
      </div>
      <span className="w-8 shrink-0 text-right text-muted-foreground">{count}</span>
    </div>
  );
}

export default async function PublicBusinessPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const business = await getBusiness(slug);
  if (!business) notFound();

  const reviews = await getReviews(slug);
  const distribution: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  for (const r of reviews) distribution[r.rating] = (distribution[r.rating] ?? 0) + 1;

  return (
    <div className="min-h-dvh bg-background">
      <PublicHeader />

      <div className="relative aspect-[21/9] w-full bg-muted sm:aspect-[3/1]">
        {business.coverImageUrl && <Image src={business.coverImageUrl} alt="" fill sizes="100vw" className="object-cover" priority />}
        <div className="mx-auto max-w-5xl h-full w-full relative">
          <div className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6 flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-background bg-muted shadow-sm sm:size-28">
            {business.logoUrl ? (
              <Image src={business.logoUrl} alt={business.name} width={112} height={112} className="size-full object-cover" />
            ) : (
              <span className="text-2xl font-semibold text-muted-foreground">{business.name.slice(0, 2).toUpperCase()}</span>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 sm:px-6 pt-2 sm:pt-4">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {business.name}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{business.category}</p>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
            <span className="flex items-center gap-1 font-medium text-foreground">
              <Star className="size-4 fill-amber-400 text-amber-400" />
              {business.rating || "New"}
            </span>
            <span className="text-muted-foreground">{business.reviewCount} Reviews</span>
            {business.city && (
              <span className="flex items-center gap-1 text-muted-foreground">
                <MapPin className="size-3.5" />
                {[business.city, business.country].filter(Boolean).join(", ")}
              </span>
            )}
          </div>
        </div>

        {/* No review submission here — reviews are collected only through the business's QR code. */}
        <p className="mt-4 rounded-lg bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
          Customer reviews are collected through the business&apos;s official QR code.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_320px]">
          <div className="flex flex-col gap-8">
            {business.description && (
              <section>
                <h2 className="mb-2 font-heading text-lg font-semibold text-foreground">About</h2>
                <p className="text-sm text-muted-foreground">{business.description}</p>
              </section>
            )}

            {business.gallery.length > 0 && (
              <section>
                <h2 className="mb-2 font-heading text-lg font-semibold text-foreground">Gallery</h2>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {business.gallery.map((img, i) => (
                    <div key={i} className="relative aspect-square overflow-hidden rounded-lg border border-border">
                      <Image src={img.url} alt="" fill sizes="(max-width: 768px) 50vw, 33vw" className="object-cover" />
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section>
              <h2 className="mb-3 font-heading text-lg font-semibold text-foreground">
                Reviews ({business.reviewCount})
              </h2>
              {reviews.length === 0 ? (
                <p className="text-sm text-muted-foreground">This business hasn&apos;t published any reviews yet.</p>
              ) : (
                <div className="flex flex-col gap-4">
                  {reviews.map((r, i) => (
                    <Card key={i}>
                      <CardContent className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-foreground">{r.customerName}</span>
                          <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Star className="size-3 fill-amber-400 text-amber-400" />
                            {r.rating}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">{r.text}</p>
                        {r.imageUrl && (
                          <Image
                            src={r.imageUrl}
                            alt={`Photo from ${r.customerName}'s review`}
                            width={160}
                            height={160}
                            className="mt-1 h-40 w-40 rounded-lg object-cover ring-1 ring-foreground/10"
                          />
                        )}
                        {r.reply && (
                          <div className="mt-2 rounded-lg bg-muted/50 p-2.5 text-xs text-muted-foreground">
                            <span className="font-medium text-foreground">Business reply: </span>
                            {r.reply}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </section>
          </div>

          <div className="flex flex-col gap-6">
            <Card>
              <CardContent className="flex flex-col gap-2">
                <p className="text-3xl font-semibold text-foreground">{business.rating || "—"}</p>
                <div className="flex flex-col gap-1.5">
                  {[5, 4, 3, 2, 1].map((star) => (
                    <RatingBar key={star} label={`${star} ★`} count={distribution[star] ?? 0} total={reviews.length} />
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex flex-col gap-2.5 text-sm">
                <h3 className="font-heading text-base font-semibold text-foreground">Contact</h3>
                {business.phone && (
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="size-3.5" /> {business.phone}
                  </span>
                )}
                {business.email && (
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="size-3.5" /> {business.email}
                  </span>
                )}
                {business.website && (
                  <a
                    href={business.website}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 text-primary hover:underline"
                  >
                    <Globe className="size-3.5" /> Website
                  </a>
                )}
                {(business.address || business.city) && (
                  <span className="flex items-start gap-2 text-muted-foreground">
                    <MapPin className="mt-0.5 size-3.5 shrink-0" />
                    {[business.address, business.area, business.city].filter(Boolean).join(", ")}
                  </span>
                )}
              </CardContent>
            </Card>

            {business.openingHours && (
              <Card>
                <CardContent className="flex flex-col gap-1.5 text-sm">
                  <h3 className="mb-1 font-heading text-base font-semibold text-foreground">Opening Hours</h3>
                  {Object.entries(DAY_LABELS).map(([key, label]) => {
                    const day = business.openingHours?.[key];
                    return (
                      <div key={key} className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">{label}</span>
                        <span className="text-foreground">
                          {!day?.isOpen ? "Closed" : day.is24h ? "24 Hours" : `${day.open} – ${day.close}`}
                        </span>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            )}

            {(business.social.facebook || business.social.instagram || business.social.tiktok || business.social.linkedin) && (
              <Card>
                <CardContent className="flex flex-wrap gap-2">
                  {Object.entries(business.social).map(
                    ([key, url]) =>
                      url && (
                        <Badge key={key} variant="outline" render={<a href={url} target="_blank" rel="noreferrer" />}>
                          {key}
                        </Badge>
                      )
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      <div className="h-16" />
    </div>
  );
}
