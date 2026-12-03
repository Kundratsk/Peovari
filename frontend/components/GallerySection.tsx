"use client";

/* eslint-disable @next/next/no-img-element */

import { useEffect, useState } from "react";
import { getRentalItems, getPublicRentalItemImages } from "@/lib/api";
import type { RentalItemImage } from "@/types/rentalItem";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface GalleryImage extends RentalItemImage {
  rentalItemName: string;
}

export default function GallerySection() {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [selectedImage, setSelectedImage] = useState<GalleryImage | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load gallery images
  useEffect(() => {
    let ignore = false;

    async function loadImages() {
      try {
        const items = await getRentalItems();

        const activeItems = items.filter((item) => item.isActive);

        const imageGroups = await Promise.all(
          activeItems.map(async (item) => {
            const itemImages = await getPublicRentalItemImages(item.id);

            return itemImages.map((image) => ({
              ...image,
              rentalItemName: item.name,
            }));
          }),
        );

        if (!ignore) {
          setImages(imageGroups.flat());
        }
      } catch {
        if (!ignore) {
          setError("Galerii laadimine ebaõnnestus.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadImages();

    return () => {
      ignore = true;
    };
  }, []);

  return (
    <section id="gallery" className="scroll-mt-24 py-24">
      <div className="mx-auto max-w-7xl px-6">
        {/* Section header */}
        <div className="mb-12 text-center">
          <p className="font-medium uppercase tracking-widest text-primary">
            Galerii
          </p>

          <h2 className="mt-3 text-4xl font-bold">Hetked meie telgi all</h2>

          <p className="mt-4 text-muted">
            Inspiratsiooni sinu järgmiseks ürituseks.
          </p>
        </div>

        {loading && (
          <p className="text-center text-muted">Laadin galeriid...</p>
        )}

        {error && <p className="text-center text-red-600">{error}</p>}

        {!loading && !error && images.length === 0 && (
          <p className="text-center text-muted">Galeriis pole veel pilte.</p>
        )}

        {/* Gallery images */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((image, index) => (
            <button
              key={image.id}
              type="button"
              onClick={() => setSelectedImage(image)}
              aria-label={`Suurenda pilti ${index + 1}`}
              className="group relative aspect-[4/3] cursor-zoom-in overflow-hidden rounded-2xl bg-secondary"
            >
              <img
                src={`${API_URL}${image.imageUrl}`}
                alt={`${image.rentalItemName} – pilt ${index + 1}`}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                loading="lazy"
              />

              <div className="absolute inset-0 flex items-end bg-linear-to-t from-black/50 to-transparent p-5 opacity-0 transition group-hover:opacity-100">
                <p className="font-medium text-white">{image.rentalItemName}</p>
              </div>
            </button>
          ))}
        </div>

        {/* Full-size image */}
        {selectedImage && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 sm:p-10"
            onClick={() => setSelectedImage(null)}
          >
            <button
              type="button"
              autoFocus
              aria-label="Sulge pilt"
              onClick={() => setSelectedImage(null)}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setSelectedImage(null);
                }
              }}
              className="absolute right-6 top-6 rounded-full bg-white/10 px-4 py-2 text-3xl text-white transition hover:bg-white/20"
            >
              ×
            </button>

            <img
              src={`${API_URL}${selectedImage.imageUrl}`}
              alt={selectedImage.rentalItemName}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[85vh] max-w-full rounded-xl object-contain"
            />
          </div>
        )}
      </div>
    </section>
  );
}
