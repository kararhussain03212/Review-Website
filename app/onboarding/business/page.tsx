"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Loader2, PartyPopper, Sparkle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { OnboardingProgress } from "@/components/onboarding/OnboardingProgress";
import { BusinessInformationForm, type BusinessInfoState } from "@/components/onboarding/BusinessInformationForm";
import { BusinessContactForm } from "@/components/onboarding/BusinessContactForm";
import { BusinessAddressForm } from "@/components/onboarding/BusinessAddressForm";
import { BusinessImageUploader } from "@/components/onboarding/BusinessImageUploader";
import { OpeningHoursForm } from "@/components/onboarding/OpeningHoursForm";
import { BusinessPreview } from "@/components/onboarding/BusinessPreview";
import { PublishBusinessModal } from "@/components/onboarding/PublishBusinessModal";
import {
  businessInfoSchema,
  businessContactSchema,
  businessAddressSchema,
  type BusinessContactValues,
  type BusinessAddressValues,
} from "@/lib/onboarding/schema";
import {
  fetchMyBusiness,
  fetchProfileStatus,
  updateMyBusiness,
  publishBusiness,
  type BusinessRecord,
  type ProfileStatus,
  type OpeningHours,
} from "@/lib/api/business";
import { getCurrentUser } from "@/lib/auth/service";

const TOTAL_STEPS = 6;

export default function BusinessOnboardingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [business, setBusiness] = useState<BusinessRecord | null>(null);
  const [status, setStatus] = useState<ProfileStatus | null>(null);
  const [publishOpen, setPublishOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [published, setPublished] = useState(false);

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
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    (async () => {
      const user = await getCurrentUser();
      if (!user) {
        router.replace("/login");
        return;
      }
      const [biz, stat] = await Promise.all([fetchMyBusiness(), fetchProfileStatus()]);
      setBusiness(biz);
      setStatus(stat);
      setInfo({ name: biz.name ?? "", category: biz.category ?? "", description: biz.description ?? "" });
      setContact({
        phone: biz.phone ?? "",
        email: biz.email ?? "",
        website: biz.website ?? "",
        whatsapp: biz.whatsapp ?? "",
        social: {
          facebook: biz.social?.facebook ?? "",
          instagram: biz.social?.instagram ?? "",
          tiktok: biz.social?.tiktok ?? "",
          linkedin: biz.social?.linkedin ?? "",
        },
      });
      setAddress({
        country: biz.country ?? "",
        state: biz.state ?? "",
        city: biz.city ?? "",
        area: biz.area ?? "",
        address: biz.address ?? "",
        postalCode: biz.postalCode ?? "",
        location: biz.location,
      });
      setOpeningHours(biz.openingHours ?? {});
      setLoading(false);
    })();
  }, [router]);

  async function refreshStatus() {
    const stat = await fetchProfileStatus();
    setStatus(stat);
  }

  async function goNext() {
    setErrors({});
    try {
      if (step === 0) {
        const parsed = businessInfoSchema.safeParse(info);
        if (!parsed.success) {
          setErrors(Object.fromEntries(parsed.error.issues.map((i) => [i.path[0], i.message])));
          return;
        }
        setSaving(true);
        const updated = await updateMyBusiness(info);
        setBusiness(updated);
      } else if (step === 1) {
        const parsed = businessContactSchema.safeParse(contact);
        if (!parsed.success) {
          setErrors(Object.fromEntries(parsed.error.issues.map((i) => [i.path[0], i.message])));
          return;
        }
        setSaving(true);
        const updated = await updateMyBusiness(contact);
        setBusiness(updated);
      } else if (step === 2) {
        const parsed = businessAddressSchema.safeParse(address);
        if (!parsed.success) {
          setErrors(Object.fromEntries(parsed.error.issues.map((i) => [i.path[0], i.message])));
          return;
        }
        setSaving(true);
        const updated = await updateMyBusiness(address);
        setBusiness(updated);
      } else if (step === 4) {
        setSaving(true);
        const updated = await updateMyBusiness({ openingHours });
        setBusiness(updated);
      }
      await refreshStatus();
      setStep((s) => Math.min(s + 1, TOTAL_STEPS - 1));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save — please try again.");
    } finally {
      setSaving(false);
    }
  }

  function goBack() {
    setStep((s) => Math.max(0, s - 1));
  }

  async function handlePublish() {
    setPublishing(true);
    try {
      await publishBusiness();
      setPublishOpen(false);
      setPublished(true);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not publish — check your required fields.");
    } finally {
      setPublishing(false);
    }
  }

  if (loading || !business || !status) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (published) {
    return (
      <div className="flex min-h-dvh items-center justify-center px-6">
        <div className="flex max-w-sm flex-col items-center gap-4 text-center">
          <span className="flex size-16 items-center justify-center rounded-full bg-primary/10 text-primary">
            <PartyPopper className="size-8" />
          </span>
          <h1 className="font-heading text-2xl font-semibold text-foreground">Your business is now live 🎉</h1>
          <p className="text-sm text-muted-foreground">
            {business.name} is now visible to customers on ReviewHub.
          </p>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => router.push(`/business/${business.slug}`)}>
              View Public Profile
            </Button>
            <Button onClick={() => router.push("/dashboard")}>Go to Dashboard</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-muted/30 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center gap-2 text-sm font-semibold tracking-tight text-foreground">
          <span className="flex size-7 items-center justify-center rounded-md bg-foreground text-background">
            <Sparkle className="size-3.5" strokeWidth={2.4} />
          </span>
          ReviewHub
        </div>

        <OnboardingProgress step={step} />

        <Card>
          <CardHeader>
            <CardTitle>
              {
                [
                  "Business Information",
                  "Contact Information",
                  "Business Address",
                  "Business Images",
                  "Opening Hours",
                  "Review & Publish",
                ][step]
              }
            </CardTitle>
          </CardHeader>
          <CardContent>
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.2 }}
              >
                {step === 0 && <BusinessInformationForm value={info} onChange={setInfo} errors={errors} />}
                {step === 1 && <BusinessContactForm value={contact} onChange={setContact} errors={errors} />}
                {step === 2 && <BusinessAddressForm value={address} onChange={setAddress} errors={errors} />}
                {step === 3 && <BusinessImageUploader business={business} onUpdated={setBusiness} />}
                {step === 4 && <OpeningHoursForm value={openingHours} onChange={setOpeningHours} />}
                {step === 5 && (
                  <div className="flex flex-col gap-6">
                    <BusinessPreview business={business} status={status} />
                    <Button
                      size="lg"
                      className="h-11 w-full"
                      onClick={() => setPublishOpen(true)}
                      disabled={!status.completed}
                    >
                      Continue to Publish
                    </Button>
                    {!status.completed && (
                      <p className="text-center text-xs text-muted-foreground">
                        Complete the required fields above before publishing.
                      </p>
                    )}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {step < 5 && (
              <div className="mt-8 flex items-center justify-between">
                <Button type="button" variant="ghost" onClick={goBack} disabled={step === 0}>
                  <ArrowLeft /> Back
                </Button>
                <Button type="button" onClick={goNext} disabled={saving}>
                  {saving ? <Loader2 className="animate-spin" /> : <ArrowRight />}
                  Continue
                </Button>
              </div>
            )}
            {step === 5 && (
              <div className="mt-4">
                <Button type="button" variant="ghost" onClick={goBack}>
                  <ArrowLeft /> Back
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <PublishBusinessModal
        open={publishOpen}
        onOpenChange={setPublishOpen}
        onConfirm={handlePublish}
        loading={publishing}
      />
    </div>
  );
}
