"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getRentalItems } from "@/lib/api";
import type { RentalItem } from "@/types/rentalItem";

export default function RentalSection() {
  const [items, setItems] = useState<RentalItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadItems() {
      try {
        const data = await getRentalItems();
        setItems(data.filter((item) => item.isActive));
      } catch {
        setError("Rendivarustuse laadimine ebaõnnestus.");
      } finally {
        setLoading(false);
      }
    }

    loadItems();
  }, []);

  return (
    <section id="rent" className="scroll-mt-24 py-24">
      <div className="mx-auto max-w-7xl px-6">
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
          {items.map((item) => (
            <div
              key={item.id}
              className="grid items-center gap-12 lg:grid-cols-2"
            >
              <div className="flex min-h-[400px] items-center justify-center rounded-3xl bg-secondary">
                <p className="text-muted">Telgi pilt</p>
              </div>

              <div>
                <h3 className="text-3xl font-bold">{item.name}</h3>

                <p className="mt-4 text-lg text-muted">{item.description}</p>

                <p className="mt-6 text-4xl font-bold text-primary">
                  {item.pricePerDay.toFixed(2)} €
                  <span className="text-lg font-normal text-muted">
                    {" "}
                    / päev
                  </span>
                </p>

                <Link
                  href={`/broneeri?rentalItemId=${item.id}`}
                  className="mt-8 inline-block rounded-lg bg-primary px-6 py-4 font-medium text-white transition hover:bg-primary-hover"
                >
                  Kontrolli saadavust
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
