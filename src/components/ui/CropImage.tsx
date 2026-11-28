import React from "react";
import Image from "next/image";
import { Leaf } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Crop photographs stored in /public/images/crops/<cropId>.jpg.
 * All photos are from Unsplash (https://unsplash.com/license), retrieved 2026-11-28.
 * Source page for each: https://unsplash.com/photos/<slug>
 */
export const CROP_PHOTO_SOURCES: Record<string, string> = {
  "paddy-bg352": "golden-rice-stalks-in-green-field-wnIeCBJfUYM",
  "carrot-nuwaraeliya": "carrots-with-green-leafy-tops-GHRT9j21m2M",
  potato: "brown-potato-lot-B0s3Xndk6tw",
  leeks: "three-elongated-plants-on-rusty-metal-NyI6X3oj7mg",
  cabbage: "a-fresh-green-cabbage-growing-in-a-garden-kWmirZJUsBc",
  beans: "green-string-beans-photo-bEnSMaiHeX0",
  chilli: "green-chili-on-white-surface-f1BMuugVyyM",
  "big-onion": "brown-onion-on-white-background-iUGPq02__Gc",
  "red-onion": "purple-onions-TrpbyLfOG14",
  maize: "a-close-up-of-a-corn-on-the-cob-gLDElXUHwNg",
  tomato: "red-tomatoes-on-brown-wooden-table-eb26eV-ys_k",
  "green-gram": "green-and-white-round-beads-zLgkO4ngTSg",
  cinnamon: "brown-roll-lot-yGFJqsMKeJ4",
  pepper: "whole-black-peppercorns-in-a-wooden-bowl-UPykgofCv8s",
};

export function cropPhotoSrc(cropId?: string | null): string | null {
  return cropId && CROP_PHOTO_SOURCES[cropId] ? `/images/crops/${cropId}.jpg` : null;
}

interface CropImageProps {
  cropId?: string | null;
  alt: string;
  /** "banner" fills its (relative) parent; "thumb" is a fixed rounded square. */
  variant?: "banner" | "thumb";
  className?: string;
}

export function CropImage({ cropId, alt, variant = "thumb", className }: CropImageProps) {
  const src = cropPhotoSrc(cropId);
  const base =
    variant === "banner"
      ? "relative h-36 w-full overflow-hidden"
      : "relative h-11 w-11 shrink-0 overflow-hidden rounded-xl ring-1 ring-black/5";
  return (
    <div className={cn(base, "bg-gradient-to-br from-emerald-50 to-lime-100", className)}>
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={variant === "banner" ? "(min-width: 1024px) 33vw, 100vw" : "48px"}
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
      ) : (
        <Leaf aria-hidden="true" className="absolute inset-0 m-auto h-1/3 w-1/3 text-emerald-500/60" />
      )}
    </div>
  );
}
