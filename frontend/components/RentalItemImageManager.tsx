"use client";

/* eslint-disable @next/next/no-img-element */

import { useEffect, useState } from "react";
import type { ChangeEvent } from "react";
import {
  getRentalItemImages,
  uploadRentalItemImage,
  setPrimaryRentalItemImage,
  deleteRentalItemImage,
} from "@/lib/admin";
import type { RentalItemImage } from "@/types/rentalItem";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_IMAGES = 10;

interface RentalItemImageManagerProps {
  rentalItemId: string;
  rentalItemName: string;
}

export default function RentalItemImageManager({
  rentalItemId,
  rentalItemName,
}: RentalItemImageManagerProps) {
  const [images, setImages] = useState<RentalItemImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const busy = uploading || updatingId !== null;

  // Load rental item images
  useEffect(() => {
    let ignore = false;

    async function loadImages() {
      try {
        const data = await getRentalItemImages(rentalItemId);

        if (!ignore) {
          setImages(data);
        }
      } catch (error) {
        if (!ignore) {
          setError(
            error instanceof Error
              ? error.message
              : "Piltide laadimine ebaõnnestus."
          );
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
  }, [rentalItemId]);

  // Reload images after changes
  async function refreshImages() {
    const data = await getRentalItemImages(rentalItemId);
    setImages(data);
  }

  // Upload image
  async function handleUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];

    e.target.value = "";

    if (!file || busy || loading) return;

    setError("");
    setSuccess("");

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Lubatud formaadid on JPG, PNG ja WebP.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Pildi maksimaalne suurus on 5 MB.");
      return;
    }

    if (images.length >= MAX_IMAGES) {
      setError("Renditootele saab lisada kuni 10 pilti.");
      return;
    }

    setUploading(true);

    try {
      await uploadRentalItemImage(rentalItemId, file);

      setSuccess("Pilt edukalt üles laaditud.");

      await refreshImages();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Pildi üleslaadimine ebaõnnestus."
      );
    } finally {
      setUploading(false);
    }
  }

  // Set primary image
  async function handleSetPrimary(imageId: string) {
    if (busy) return;

    setUpdatingId(imageId);
    setError("");
    setSuccess("");

    try {
      await setPrimaryRentalItemImage(
        rentalItemId,
        imageId
      );

      setSuccess("Põhipilt edukalt muudetud.");

      await refreshImages();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Põhipildi määramine ebaõnnestus."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  // Delete image
  async function handleDelete(imageId: string) {
    if (busy) return;

    const confirmed = window.confirm(
      "Kas oled kindel, et soovid selle pildi kustutada?"
    );

    if (!confirmed) return;

    setUpdatingId(imageId);
    setError("");
    setSuccess("");

    try {
      await deleteRentalItemImage(
        rentalItemId,
        imageId
      );

      setSuccess("Pilt edukalt kustutatud.");

      await refreshImages();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Pildi kustutamine ebaõnnestus."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <section className="rounded-2xl border border-border bg-surface p-6 sm:p-8">

      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold">
          {rentalItemName} – pildid
        </h2>

        <p className="mt-2 text-muted">
          Lisa, kustuta ja halda renditoote pilte.
        </p>

        <p className="mt-2 text-sm font-medium text-primary">
          {images.length} / {MAX_IMAGES} pilti
        </p>
      </div>

      {/* Error message */}
      {error && (
        <div
          role="alert"
          className="mb-6 rounded-xl bg-red-50 p-4 text-red-700"
        >
          {error}
        </div>
      )}

      {/* Success message */}
      {success && (
        <div
          role="status"
          className="mb-6 rounded-xl bg-green-50 p-4 text-green-700"
        >
          {success}
        </div>
      )}

      {/* Upload area */}
      <div className="mb-8 rounded-2xl border-2 border-dashed border-primary/30 bg-background p-8 text-center">

        <h3 className="text-lg font-semibold">
          Lisa uus pilt
        </h3>

        <p className="mt-2 text-sm text-muted">
          JPG, PNG või WebP. Maksimaalselt 5 MB.
        </p>

        <input
          type="file"
          id={`upload-${rentalItemId}`}
          accept="image/jpeg,image/png,image/webp"
          onChange={handleUpload}
          disabled={
            busy ||
            loading ||
            images.length >= MAX_IMAGES
          }
          className="peer sr-only"
        />

        <label
          htmlFor={`upload-${rentalItemId}`}
          className={`mt-5 inline-block rounded-xl bg-primary px-6 py-3 font-medium text-white transition peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 ${
            busy ||
            loading ||
            images.length >= MAX_IMAGES
              ? "cursor-not-allowed opacity-50"
              : "cursor-pointer hover:bg-primary-hover"
          }`}
        >
          {uploading ? "Laadin pilti..." : "Vali pilt"}
        </label>

        {images.length >= MAX_IMAGES && (
          <p className="mt-4 text-sm text-red-600">
            Maksimaalne piltide arv on saavutatud.
          </p>
        )}
      </div>

      {/* Loading */}
      {loading && (
        <p className="py-8 text-center text-muted">
          Laadin pilte...
        </p>
      )}

      {/* Empty state */}
      {!loading && !error && images.length === 0 && (
        <div className="rounded-xl bg-background p-8 text-center">
          <p className="text-muted">
            Sellel renditootel pole veel pilte.
          </p>
        </div>
      )}

      {/* Image list */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {images.map((image) => (
          <article
            key={image.id}
            className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm"
          >

            {/* Image preview */}
            <div className="relative aspect-video bg-secondary">
              <img
                src={`${API_URL}${image.imageUrl}`}
                alt={`${rentalItemName} – renditoote pilt`}
                className="h-full w-full object-cover"
                loading="lazy"
              />

              {image.isPrimary && (
                <span className="absolute left-3 top-3 rounded-full bg-primary px-3 py-1 text-xs font-medium text-white">
                  ★ Põhipilt
                </span>
              )}
            </div>

            {/* Image actions */}
            <div className="space-y-3 p-4">

              {!image.isPrimary && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    handleSetPrimary(image.id)
                  }
                  className="w-full rounded-lg bg-secondary px-4 py-3 text-sm font-medium text-primary transition hover:brightness-95 disabled:opacity-50"
                >
                  Määra põhipildiks
                </button>
              )}

              {image.isPrimary && (
                <div className="rounded-lg bg-green-50 p-3 text-center text-sm font-medium text-green-700">
                  Praegune põhipilt
                </div>
              )}

              <button
                type="button"
                disabled={busy}
                onClick={() => handleDelete(image.id)}
                className="w-full rounded-lg border border-red-200 px-4 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
              >
                Kustuta pilt
              </button>

              {updatingId === image.id && (
                <p className="text-center text-sm text-muted">
                  Salvestan muudatusi...
                </p>
              )}
            </div>

          </article>
        ))}
      </div>
    </section>
  );
}