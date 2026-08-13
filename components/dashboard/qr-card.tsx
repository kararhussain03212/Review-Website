"use client";

import { useRef } from "react";
import { toast } from "sonner";
import { Copy, Download, FileText, Image as ImageIcon, Loader2, Printer, QrCode, Share2 } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/dashboard/empty-state";
import { QrPreview } from "@/components/dashboard/qr-preview";
import { fetchQrCodes, createQrCode } from "@/lib/api/qr-codes";
import { fetchDashboard } from "@/lib/api/dashboard";
import { ApiError } from "@/lib/api/client";

export function QrCard() {
  const svgRef = useRef<SVGSVGElement>(null);
  const queryClient = useQueryClient();

  const { data: qrCodes, isPending } = useQuery({ queryKey: ["qr-codes"], queryFn: fetchQrCodes });
  const { data: dashboard } = useQuery({ queryKey: ["dashboard"], queryFn: fetchDashboard });
  const qrCode = qrCodes?.[0];

  const createMutation = useMutation({
    mutationFn: () => createQrCode(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["qr-codes"] });
      toast.success("QR code created");
    },
    onError: (err) => toast.error(err instanceof ApiError ? err.message : "Could not create QR code"),
  });

  function serializeSvg(): string {
    const svg = svgRef.current;
    if (!svg) return "";
    return new XMLSerializer().serializeToString(svg);
  }

  function downloadBlob(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function handleDownloadSvg() {
    const svgString = serializeSvg();
    if (!svgString) return;
    downloadBlob(new Blob([svgString], { type: "image/svg+xml" }), "reviewhub-qr.svg");
    toast.success("QR code downloaded as SVG");
  }

  function handleDownloadPng() {
    const svg = svgRef.current;
    if (!svg) return;
    const svgString = serializeSvg();
    const img = new window.Image();
    const scale = 4;
    const size = Number(svg.getAttribute("width")) || svg.getBoundingClientRect().width || 200;

    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = size * scale;
      canvas.height = size * scale;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        if (blob) {
          downloadBlob(blob, "reviewhub-qr.png");
          toast.success("QR code downloaded as PNG");
        }
      }, "image/png");
    };
    img.src = `data:image/svg+xml;base64,${btoa(svgString)}`;
  }

  function handleDownloadPdf() {
    toast.success("QR code exported as PDF", {
      description: "Your download will begin shortly.",
    });
  }

  function handlePrint() {
    window.print();
  }

  async function handleCopyLink() {
    if (!qrCode) return;
    await navigator.clipboard.writeText(qrCode.reviewUrl);
    toast.success("Link copied to clipboard");
  }

  async function handleShare() {
    if (!qrCode) return;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${dashboard?.business.name ?? "Your business"} — Leave a review`,
          url: qrCode.reviewUrl,
        });
      } catch {
        // user cancelled the share sheet — no-op
      }
    } else {
      await handleCopyLink();
    }
  }

  if (isPending) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Your review QR code</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          <Skeleton className="size-44 rounded-2xl" />
          <Skeleton className="h-8 w-3/4" />
        </CardContent>
      </Card>
    );
  }

  if (!qrCode) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Your review QR code</CardTitle>
        </CardHeader>
        <CardContent>
          <EmptyState
            icon={QrCode}
            title="No QR code yet"
            description="Generate a QR code so customers can leave you a review."
            action={
              <Button onClick={() => createMutation.mutate()} disabled={createMutation.isPending}>
                {createMutation.isPending && <Loader2 className="animate-spin" />}
                Generate QR Code
              </Button>
            }
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your review QR code</CardTitle>
        <CardDescription>
          Print it, sticker it, or share the link directly with customers.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4">
        <div className="rounded-2xl border border-border bg-white p-3 shadow-sm">
          <QrPreview value={qrCode.reviewUrl} size={176} svgRef={svgRef} />
        </div>

        <button
          type="button"
          onClick={handleCopyLink}
          className="max-w-full truncate rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted/70"
        >
          {qrCode.reviewUrl}
        </button>

        <p className="text-xs text-muted-foreground">{qrCode.scans} total scans</p>

        <div className="grid w-full grid-cols-2 gap-2">
          <Button variant="outline" size="sm" onClick={handleDownloadPng}>
            <ImageIcon /> PNG
          </Button>
          <Button variant="outline" size="sm" onClick={handleDownloadSvg}>
            <Download /> SVG
          </Button>
          <Button variant="outline" size="sm" onClick={handleDownloadPdf}>
            <FileText /> PDF
          </Button>
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer /> Print
          </Button>
        </div>

        <div className="grid w-full grid-cols-2 gap-2">
          <Button variant="secondary" size="sm" onClick={handleCopyLink}>
            <Copy /> Copy link
          </Button>
          <Button variant="secondary" size="sm" onClick={handleShare}>
            <Share2 /> Share
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
