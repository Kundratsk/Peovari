"use client";

/* eslint-disable @next/next/no-img-element */

import { useEffect, useState } from "react";
import { getRentalItemImages } from "@/lib/admin";
import type { RentalItemImage } from "@/types/rentalItem";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface RentalItemThumbnailProps {
  rentalItemId: string;
  rentalItemName: string;
  refreshKey: boolean;
}

export default function RentalItemThumbnail({
  rentalItemId,
  rentalItemName,
  refreshKey,
}: RentalItemThumbnailProps) {
  const [image, setImage] = useState<RentalItemImage | null>(null);

  useEffect(() => {
    let ignore = false;

    async function loadImage() {
      try {
        const images = await getRentalItemImages(rentalItemId);

        const primaryImage =
          images.find((image) => image.isPrimary) ??
          images[0] ??
          null;

        if (!ignore) {
          setImage(primaryImage);
        }
      } catch {
        if (!ignore) {
          setImage(null);
        }
      }
    }

    loadImage();

    return () => {
      ignore = true;
    };
  }, [rentalItemId, refreshKey]);

  return (
    <div className="mb-5 aspect-video overflow-hidden rounded-xl bg-secondary">
      {image ? (
        <img
          src={`${API_URL}${image.imageUrl}`}
          alt={rentalItemName}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      ) : (
        <div className="flex h-full items-center justify-center">
          <span className="text-muted">
            Renditoote pilt puudub
          </span>
        </div>
      )}
    </div>
  );
}