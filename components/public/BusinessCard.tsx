import Link from "next/link";
import Image from "next/image";
import { MapPin, Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { PublicBusinessCard } from "@/lib/api/public-businesses";

export function BusinessCard({ business }: { business: PublicBusinessCard }) {
  return (
    <Link href={`/business/${business.slug}`}>
      <Card className="h-full gap-0 overflow-hidden py-0 transition-shadow hover:shadow-md">
        <div className="relative aspect-[16/9] w-full bg-muted">
          {business.coverImageUrl ? (
            <Image src={business.coverImageUrl} alt="" fill className="object-cover" />
          ) : (
            <div className="flex size-full items-center justify-center text-3xl font-semibold text-muted-foreground/40">
              {business.name.slice(0, 2).toUpperCase()}
            </div>
          )}
        </div>
        <CardContent className="flex flex-col gap-2 py-4">
          <div className="flex items-center gap-2">
            {business.logoUrl && (
              <div className="relative size-8 shrink-0 overflow-hidden rounded-md border border-border bg-background">
                <Image src={business.logoUrl} alt="" fill className="object-cover" />
              </div>
            )}
            <div className="min-w-0">
              <h3 className="truncate font-heading text-base font-semibold text-foreground">{business.name}</h3>
              <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                {business.category}
                {business.city && (
                  <>
                    <span aria-hidden>·</span>
                    <MapPin className="size-3" />
                    {business.city}
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 text-sm">
            <Star className="size-3.5 fill-amber-400 text-amber-400" />
            <span className="font-medium text-foreground">{business.rating || "New"}</span>
            {business.reviewCount > 0 && (
              <span className="text-xs text-muted-foreground">({business.reviewCount} reviews)</span>
            )}
          </div>

          {business.description && (
            <p className="line-clamp-2 text-xs text-muted-foreground">{business.description}</p>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
