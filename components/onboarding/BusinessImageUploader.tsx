"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, Loader2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  uploadLogo,
  uploadCover,
  uploadGalleryImage,
  removeGalleryImage,
  type BusinessRecord,
} from "@/lib/api/business";

export function BusinessImageUploader({
  business,
  onUpdated,
}: {
  business: BusinessRecord;
  onUpdated: (business: BusinessRecord) => void;
}) {
  const logoInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState<"logo" | "cover" | "gallery" | null>(null);

  async function handleUpload(kind: "logo" | "cover" | "gallery", file: File) {
    setUploading(kind);
    try {
      const updated =
        kind === "logo" ? await uploadLogo(file) : kind === "cover" ? await uploadCover(file) : await uploadGalleryImage(file);
      onUpdated(updated);
      toast.success(`${kind === "logo" ? "Logo" : kind === "cover" ? "Cover image" : "Photo"} uploaded`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(null);
    }
  }

  async function handleRemoveGalleryImage(imageId: string) {
    try {
      const updated = await removeGalleryImage(imageId);
      onUpdated(updated);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not remove photo");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium text-foreground">Logo (1:1 square)</p>
          <div
            className="flex size-32 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-border bg-muted/40 hover:border-primary/50"
            onClick={() => logoInputRef.current?.click()}
          >
            {uploading === "logo" ? (
              <Loader2 className="size-6 animate-spin text-muted-foreground" />
            ) : business.logoUrl ? (
              <Image src={business.logoUrl} alt="Logo" width={128} height={128} className="size-full object-cover" />
            ) : (
              <ImagePlus className="size-6 text-muted-foreground" />
            )}
          </div>
          <input
            ref={logoInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleUpload("logo", e.target.files[0])}
          />
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium text-foreground">Cover image (16:9)</p>
          <div
            className="flex aspect-video cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-border bg-muted/40 hover:border-primary/50"
            onClick={() => coverInputRef.current?.click()}
          >
            {uploading === "cover" ? (
              <Loader2 className="size-6 animate-spin text-muted-foreground" />
            ) : business.coverImageUrl ? (
              <Image
                src={business.coverImageUrl}
                alt="Cover"
                width={400}
                height={225}
                className="size-full object-cover"
              />
            ) : (
              <ImagePlus className="size-6 text-muted-foreground" />
            )}
          </div>
          <input
            ref={coverInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleUpload("cover", e.target.files[0])}
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-foreground">Gallery</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => galleryInputRef.current?.click()}
            disabled={uploading === "gallery"}
          >
            {uploading === "gallery" ? <Loader2 className="animate-spin" /> : <Upload />}
            Add photo
          </Button>
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleUpload("gallery", e.target.files[0])}
          />
        </div>
        {business.gallery.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            Add photos of your storefront, interior, products, or team.
          </p>
        ) : (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {business.gallery.map((img) => (
              <div key={img._id} className="group relative aspect-square overflow-hidden rounded-lg border border-border">
                <Image src={img.url} alt="" fill className="object-cover" />
                <button
                  type="button"
                  onClick={() => handleRemoveGalleryImage(img._id)}
                  className="absolute top-1 right-1 flex size-6 items-center justify-center rounded-full bg-background/80 text-destructive opacity-0 transition-opacity group-hover:opacity-100"
                  aria-label="Remove photo"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
