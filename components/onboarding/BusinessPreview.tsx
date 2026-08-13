import Image from "next/image";
import { Check, MapPin, Phone, Star, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { BusinessRecord, ProfileStatus } from "@/lib/api/business";

const CHECKLIST_LABELS: Record<string, string> = {
  businessInfo: "Business Information",
  contact: "Contact Information",
  address: "Address",
  logo: "Logo",
  coverImage: "Cover Image",
  openingHours: "Opening Hours",
};

export function BusinessPreview({ business, status }: { business: BusinessRecord; status: ProfileStatus }) {
  return (
    <div className="flex flex-col gap-6">
      <Card className="overflow-hidden py-0">
        <div className="relative aspect-[21/9] w-full bg-muted">
          {business.coverImageUrl && (
            <Image src={business.coverImageUrl} alt="" fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover" />
          )}
          <div className="absolute bottom-4 left-6 flex size-20 items-center justify-center overflow-hidden rounded-2xl border-4 border-background bg-muted shadow-sm">
            {business.logoUrl ? (
              <Image src={business.logoUrl} alt="" width={80} height={80} className="size-full object-cover" />
            ) : (
              <span className="text-lg font-semibold text-muted-foreground">
                {business.name.slice(0, 2).toUpperCase()}
              </span>
            )}
          </div>
        </div>
        <CardContent className="flex flex-col gap-3 pb-6 pt-6">
          <div>
            <h3 className="font-heading text-xl font-semibold text-foreground">{business.name}</h3>
            <p className="text-sm text-muted-foreground">{business.category}</p>
          </div>
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <Star className="size-4 text-muted-foreground/50" />
            No reviews yet
          </div>
          {(business.address || business.city) && (
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="size-3.5" />
              {[business.address, business.city].filter(Boolean).join(", ")}
            </div>
          )}
          {business.phone && (
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Phone className="size-3.5" />
              {business.phone}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="rounded-lg border border-border p-4">
        <p className="mb-3 text-sm font-medium text-foreground">Profile completion — {status.percentage}%</p>
        <ul className="flex flex-col gap-2">
          {Object.entries(CHECKLIST_LABELS).map(([key, label]) => {
            const missing = status.missingFields.includes(key);
            return (
              <li key={key} className="flex items-center gap-2 text-sm">
                {missing ? (
                  <X className="size-4 text-muted-foreground" />
                ) : (
                  <Check className="size-4 text-emerald-600 dark:text-emerald-400" />
                )}
                <span className={missing ? "text-muted-foreground" : "text-foreground"}>{label}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
