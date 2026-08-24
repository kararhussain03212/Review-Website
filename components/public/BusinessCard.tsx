import Link from "next/link";
import Image from "next/image";
import { MapPin } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Rating } from "@/components/public/Rating";
import type { PublicBusinessCard } from "@/lib/api/public-businesses";

export function BusinessCard({ business }: { business: PublicBusinessCard }) {
  return (
    <Link href={`/business/${business.slug}`}>
      <Card className="h-full gap-0 overflow-hidden py-0 transition-shadow hover:shadow-md">
        <div className="relative aspect-[16/9] w-full bg-muted">
          {business.coverImageUrl ? (
            <Image
              src={business.coverImageUrl}
              alt=""
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover"
            />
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
                <Image src={business.logoUrl} alt="" fill sizes="32px" className="object-cover" />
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

          <Rating rating={business.rating} reviewCount={business.reviewCount} />

          {business.description && (
            <p className="line-clamp-2 text-xs text-muted-foreground">{business.description}</p>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
