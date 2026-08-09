"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Copy, ExternalLink, Loader2, Rocket } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { PublishBusinessModal } from "@/components/onboarding/PublishBusinessModal";
import { fetchMyBusiness, fetchProfileStatus, publishBusiness, unpublishBusiness } from "@/lib/api/business";

export function PublishingStatusCard() {
  const queryClient = useQueryClient();
  const [publishOpen, setPublishOpen] = useState(false);

  const { data: business } = useQuery({ queryKey: ["business"], queryFn: fetchMyBusiness });
  const { data: status } = useQuery({ queryKey: ["profile-status"], queryFn: fetchProfileStatus });

  const publishMutation = useMutation({
    mutationFn: publishBusiness,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["business"] });
      queryClient.invalidateQueries({ queryKey: ["profile-status"] });
      setPublishOpen(false);
      toast.success("Your business is now live 🎉");
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Could not publish"),
  });

  const unpublishMutation = useMutation({
    mutationFn: unpublishBusiness,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["business"] });
      toast.success("Business unpublished");
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Could not unpublish"),
  });

  if (!business || !status) return null;

  const publicUrl =
    typeof window !== "undefined" ? `${window.location.origin}/business/${business.slug}` : `/business/${business.slug}`;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Business Profile</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {business.status === "published" ? (
          <>
            <div>
              <p className="text-sm font-medium text-foreground">Your business is live</p>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="truncate">{publicUrl}</span>
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  navigator.clipboard.writeText(publicUrl);
                  toast.success("Link copied");
                }}
              >
                <Copy /> Copy Link
              </Button>
              <Button variant="outline" size="sm" render={<Link href={`/business/${business.slug}`} target="_blank" />}>
                <ExternalLink /> View Public Profile
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-destructive"
                onClick={() => unpublishMutation.mutate()}
                disabled={unpublishMutation.isPending}
              >
                {unpublishMutation.isPending && <Loader2 className="animate-spin" />}
                Unpublish
              </Button>
            </div>
          </>
        ) : status.completed ? (
          <>
            <div>
              <p className="text-sm font-medium text-foreground">Your profile is ready 🎉</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Publish your business to appear in ReviewHub search.
              </p>
            </div>
            <Button size="sm" className="w-fit" onClick={() => setPublishOpen(true)}>
              <Rocket /> Publish Business
            </Button>
          </>
        ) : (
          <>
            <div>
              <p className="text-sm font-medium text-foreground">Your business profile is incomplete</p>
              <p className="mt-1 text-xs text-muted-foreground">{status.percentage}% complete</p>
            </div>
            <Progress value={status.percentage} />
            <Button size="sm" className="w-fit" render={<Link href="/onboarding/business" />}>
              Complete Profile
            </Button>
          </>
        )}
      </CardContent>

      <PublishBusinessModal
        open={publishOpen}
        onOpenChange={setPublishOpen}
        onConfirm={() => publishMutation.mutate()}
        loading={publishMutation.isPending}
      />
    </Card>
  );
}
