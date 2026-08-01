"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { PageTransition } from "@/components/dashboard/page-transition";
import { business } from "@/lib/dashboard/mock-business";
import {
  businessProfileSchema,
  type BusinessProfileValues,
} from "@/lib/dashboard/business-schema";

export default function BusinessProfilePage() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<BusinessProfileValues>({
    resolver: zodResolver(businessProfileSchema),
    defaultValues: business,
  });

  async function onSubmit() {
    await new Promise((r) => setTimeout(r, 500));
    toast.success("Business profile updated");
  }

  return (
    <PageTransition>
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
          Business Profile
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          This information appears on your public review page and QR landing.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Card>
          <CardHeader className="flex-row items-center gap-4">
            <Avatar size="lg">
              <AvatarFallback>{business.initials}</AvatarFallback>
            </Avatar>
            <div>
              <CardTitle>{business.name}</CardTitle>
              <CardDescription>Update your business details below</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Business name" error={errors.name?.message}>
                <Input {...register("name")} aria-invalid={!!errors.name} />
              </Field>
              <Field label="Owner name" error={errors.ownerName?.message}>
                <Input {...register("ownerName")} aria-invalid={!!errors.ownerName} />
              </Field>
              <Field label="Category" error={errors.category?.message}>
                <Input {...register("category")} aria-invalid={!!errors.category} />
              </Field>
              <Field label="Business hours" error={errors.hours?.message}>
                <Input {...register("hours")} aria-invalid={!!errors.hours} />
              </Field>
            </div>

            <Field label="Description" error={errors.description?.message}>
              <textarea
                {...register("description")}
                rows={3}
                className="w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
              />
            </Field>

            <Separator />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Address" error={errors.address?.message}>
                <Input {...register("address")} aria-invalid={!!errors.address} />
              </Field>
              <Field label="City" error={errors.city?.message}>
                <Input {...register("city")} aria-invalid={!!errors.city} />
              </Field>
              <Field label="Phone" error={errors.phone?.message}>
                <Input {...register("phone")} aria-invalid={!!errors.phone} />
              </Field>
              <Field label="Website" error={errors.website?.message}>
                <Input {...register("website")} aria-invalid={!!errors.website} />
              </Field>
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={isSubmitting || !isDirty}>
                {isSubmitting ? <Loader2 className="animate-spin" /> : <Save />}
                Save changes
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </PageTransition>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label>{label}</Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
