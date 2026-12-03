"use client";

/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { useEffect, useState } from "react";
import { getRentalItems, getPublicRentalItemImages } from "@/lib/api";
import type { RentalItem, RentalItemImage } from "@/types/rentalItem";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface RentalItemWithImages extends RentalItem {
  images: RentalItemImage[];
}

export default function RentalSection() {
  const [items, setItems] = useState<RentalItemWithImages[]>([]);
  const [selectedImages, setSelectedImages] = useState<Record<string, string>>(
    {},
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load rental items and their images
  useEffect(() => {
    let ignore = false;

    async function loadItems() {
      try {
        const data = await getRentalItems();

        const activeItems = data.filter((item) => item.isActive);

        const itemsWithImages = await Promise.all(
          activeItems.map(async (item) => {
            try {
              const images = await getPublicRentalItemImages(item.id);

              return {
                ...item,
                images,
              };
            } catch {
              return {
                ...item,
                images: [],
              };
            }
          }),
        );

        if (!ignore) {
          setItems(itemsWithImages);
        }
      } catch {
        if (!ignore) {
          setError("Rendivarustuse laadimine ebaõnnestus.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadItems();

    return () => {
      ignore = true;
    };
  }, []);

  // Select displayed image
  function selectImage(itemId: string, imageId: string) {
    setSelectedImages((previous) => ({
      ...previous,
      [itemId]: imageId,
    }));
  }

  return (
    <section id="rent" className="scroll-mt-24 py-24">
      <div className="mx-auto max-w-7xl px-6">
        {/* Section header */}
        <div className="mb-12 text-center">
          <p className="font-medium uppercase tracking-widest text-primary">
            Meie rendivarustus
          </p>

          <h2 className="mt-3 text-4xl font-bold">
            Kõik algab heast peokohast
          </h2>
        </div>

        {loading && (
          <p className="text-center text-muted">Laadin rendivarustust...</p>
        )}

        {error && <p className="text-center text-red-600">{error}</p>}

        {!loading && !error && items.length === 0 && (
          <p className="text-center text-muted">Hetkel rendivarustus puudub.</p>
        )}

        <div className="space-y-12">
          {items.map((item) => {
            const displayedImage =
              item.images.find(
                (image) => image.id === selectedImages[item.id],
              ) ??
              item.images.find((image) => image.isPrimary) ??
              item.images[0];

            return (
              <div
                key={item.id}
                className="grid items-center gap-12 lg:grid-cols-2"
              >
                {/* Product gallery */}
                <div>
                  <div className="aspect-[4/3] overflow-hidden rounded-3xl bg-secondary">
                    {displayedImage ? (
                      <img
                        src={`${API_URL}${displayedImage.imageUrl}`}
                        alt={item.name}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <p className="text-muted">Renditoote pilt</p>
                      </div>
                    )}
                  </div>

                  {/* Thumbnail images */}
                  {item.images.length > 1 && (
                    <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
                      {item.images.map((image, index) => (
                        <button
                          key={image.id}
                          type="button"
                          onClick={() => selectImage(item.id, image.id)}
                          aria-label={`Vaata pilti ${index + 1}`}
                          aria-pressed={displayedImage?.id === image.id}
                          className={`aspect-square overflow-hidden rounded-xl border-2 transition hover:opacity-80 ${
                            displayedImage?.id === image.id
                              ? "border-primary"
                              : "border-transparent"
                          }`}
                        >
                          <img
                            src={`${API_URL}${image.imageUrl}`}
                            alt={`${item.name} – pilt ${index + 1}`}
                            className="h-full w-full object-cover"
                            loading="lazy"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Product information */}
                <div>
                  <h3 className="text-3xl font-bold">{item.name}</h3>

                  <p className="mt-4 whitespace-pre-wrap text-lg text-muted">
                    {item.description}
                  </p>

                  {/* Pricing */}
                  <div className="mt-6">
                    <p className="text-4xl font-bold text-primary">
                      {item.pricePerDay.toFixed(2)} €
                      <span className="ml-2 text-lg font-normal text-muted">
                        / esimene päev
                      </span>
                    </p>

                    <p className="mt-3 text-lg text-muted">
                      Iga järgnev päev{" "}
                      <span className="font-semibold text-primary">
                        +{item.additionalDayPrice.toFixed(2)} €
                      </span>
                    </p>
                  </div>

                  {item.quantity > 0 ? (
                    <Link
                      href={`/broneeri?rentalItemId=${item.id}`}
                      className="mt-8 inline-block rounded-lg bg-primary px-6 py-4 font-medium text-white transition hover:bg-primary-hover"
                    >
                      Kontrolli saadavust
                    </Link>
                  ) : (
                    <p className="mt-8 font-medium text-muted">
                      Hetkel pole rendiks saadaval.
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
