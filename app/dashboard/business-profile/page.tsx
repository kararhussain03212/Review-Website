"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink, Loader2, Save } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { PageTransition } from "@/components/dashboard/page-transition";
import { PublishingStatusCard } from "@/components/dashboard/PublishingStatusCard";
import { BusinessInformationForm, type BusinessInfoState } from "@/components/onboarding/BusinessInformationForm";
import { BusinessContactForm } from "@/components/onboarding/BusinessContactForm";
import { BusinessAddressForm } from "@/components/onboarding/BusinessAddressForm";
import { BusinessImageUploader } from "@/components/onboarding/BusinessImageUploader";
import { OpeningHoursForm } from "@/components/onboarding/OpeningHoursForm";
import { fetchMyBusiness, updateMyBusiness, type BusinessRecord, type OpeningHours } from "@/lib/api/business";
import type { BusinessContactValues, BusinessAddressValues } from "@/lib/onboarding/schema";

export default function BusinessProfilePage() {
  const queryClient = useQueryClient();
  const { data: business, isPending } = useQuery({ queryKey: ["business"], queryFn: fetchMyBusiness });

  const [info, setInfo] = useState<BusinessInfoState>({ name: "", category: "", description: "" });
  const [contact, setContact] = useState<BusinessContactValues>({
    phone: "",
    email: "",
    website: "",
    whatsapp: "",
    social: { facebook: "", instagram: "", tiktok: "", linkedin: "" },
  });
  const [address, setAddress] = useState<BusinessAddressValues>({
    country: "",
    state: "",
    city: "",
    area: "",
    address: "",
    postalCode: "",
    location: undefined,
  });
  const [openingHours, setOpeningHours] = useState<OpeningHours>({});
  const [localBusiness, setLocalBusiness] = useState<BusinessRecord | null>(null);

  useEffect(() => {
    if (!business) return;
    setLocalBusiness(business);
    setInfo({ name: business.name ?? "", category: business.category ?? "", description: business.description ?? "" });
    setContact({
      phone: business.phone ?? "",
      email: business.email ?? "",
      website: business.website ?? "",
      whatsapp: business.whatsapp ?? "",
      social: {
        facebook: business.social?.facebook ?? "",
        instagram: business.social?.instagram ?? "",
        tiktok: business.social?.tiktok ?? "",
        linkedin: business.social?.linkedin ?? "",
      },
    });
    setAddress({
      country: business.country ?? "",
      state: business.state ?? "",
      city: business.city ?? "",
      area: business.area ?? "",
      address: business.address ?? "",
      postalCode: business.postalCode ?? "",
      location: business.location,
    });
    setOpeningHours(business.openingHours ?? {});
  }, [business]);

  const saveMutation = useMutation({
    mutationFn: () => updateMyBusiness({ ...info, ...contact, ...address, openingHours }),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ["business"] });
      queryClient.invalidateQueries({ queryKey: ["profile-status"] });
      setLocalBusiness(updated);
      toast.success("Business profile updated");
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Could not save changes"),
  });

  if (isPending || !localBusiness) {
    return (
      <PageTransition>
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96 w-full" />
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
            Business Profile
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            This information appears on your public review page and QR landing.
          </p>
        </div>
        {localBusiness.status === "published" && (
          <Button variant="outline" render={<Link href={`/business/${localBusiness.slug}`} target="_blank" />}>
            <ExternalLink /> Preview Profile
          </Button>
        )}
      </div>

      <PublishingStatusCard />

      <Card>
        <CardHeader>
          <CardTitle>Business Information</CardTitle>
        </CardHeader>
        <CardContent>
          <BusinessInformationForm value={info} onChange={setInfo} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Contact Information</CardTitle>
        </CardHeader>
        <CardContent>
          <BusinessContactForm value={contact} onChange={setContact} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Address</CardTitle>
        </CardHeader>
        <CardContent>
          <BusinessAddressForm value={address} onChange={setAddress} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Images</CardTitle>
          <CardDescription>Logo, cover image, and gallery photos</CardDescription>
        </CardHeader>
        <CardContent>
          <BusinessImageUploader business={localBusiness} onUpdated={setLocalBusiness} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Opening Hours</CardTitle>
        </CardHeader>
        <CardContent>
          <OpeningHoursForm value={openingHours} onChange={setOpeningHours} />
        </CardContent>
      </Card>

      <Separator />

      <div className="flex justify-end">
        <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending}>
          {saveMutation.isPending ? <Loader2 className="animate-spin" /> : <Save />}
          Save changes
        </Button>
      </div>
    </PageTransition>
  );
}
