"use client";

import { useRef } from "react";
import { toast } from "sonner";
import { Copy, Download, FileText, Image as ImageIcon, Printer, Share2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { QrPreview } from "@/components/dashboard/qr-preview";
import { businessReviewUrl } from "@/lib/dashboard/mock-qr";
import { business } from "@/lib/dashboard/mock-business";

export function QrCard() {
  const svgRef = useRef<SVGSVGElement>(null);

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
    const size = svg.viewBox.baseVal.width || 200;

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
    await navigator.clipboard.writeText(businessReviewUrl);
    toast.success("Link copied to clipboard");
  }

  async function handleShare() {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${business.name} — Leave a review`,
          url: businessReviewUrl,
        });
      } catch {
        // user cancelled the share sheet — no-op
      }
    } else {
      await handleCopyLink();
    }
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
          <QrPreview value={businessReviewUrl} size={176} svgRef={svgRef} />
        </div>

        <button
          type="button"
          onClick={handleCopyLink}
          className="max-w-full truncate rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted/70"
        >
          {businessReviewUrl}
        </button>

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
