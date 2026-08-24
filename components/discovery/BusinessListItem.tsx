import Link from "next/link";
import Image from "next/image";
import { MapPin } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Rating } from "@/components/public/Rating";
import type { PublicBusinessCard } from "@/lib/api/public-businesses";

export function BusinessListItem({ business }: { business: PublicBusinessCard }) {
  return (
    <Link href={`/business/${business.slug}`}>
      <Card className="flex-row items-center gap-4 py-3 pr-4 transition-shadow hover:shadow-md">
        <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-muted sm:size-24">
          {business.coverImageUrl ? (
            <Image src={business.coverImageUrl} alt="" fill sizes="96px" className="object-cover" />
          ) : (
            <div className="flex size-full items-center justify-center text-lg font-semibold text-muted-foreground/40">
              {business.name.slice(0, 2).toUpperCase()}
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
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
          <div className="mt-1.5">
            <Rating rating={business.rating} reviewCount={business.reviewCount} />
          </div>
          {business.description && (
            <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">{business.description}</p>
          )}
        </div>
      </Card>
    </Link>
  );
}
