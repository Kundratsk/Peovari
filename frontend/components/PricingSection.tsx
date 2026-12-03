"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getRentalItems } from "@/lib/api";
import type { RentalItem } from "@/types/rentalItem";

export default function PricingSection() {
  const [items, setItems] = useState<RentalItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadItems() {
      try {
        const data = await getRentalItems();
        setItems(data.filter((item) => item.isActive));
      } catch {
        setError("Hinnakirja laadimine ebaõnnestus.");
      } finally {
        setLoading(false);
      }
    }

    loadItems();
  }, []);

  return (
    <section id="pricing" className="scroll-mt-24 bg-secondary py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-12 text-center">
          <p className="font-medium uppercase tracking-widest text-primary">
            Hinnakiri
          </p>

          <h2 className="mt-3 text-4xl font-bold">Leia sobiv rendilahendus</h2>
        </div>

        {loading && (
          <p className="text-center text-muted">Laadin hinnakirja...</p>
        )}

        {error && <p className="text-center text-red-600">{error}</p>}

        {!loading && !error && items.length === 0 && (
          <p className="text-center text-muted">Hetkel rendivarustus puudub.</p>
        )}

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-3xl border border-border bg-surface p-8 shadow-sm"
            >
              <h3 className="text-2xl font-bold">{item.name}</h3>

              <p className="mt-4 text-4xl font-bold text-primary">
                {item.pricePerDay.toFixed(2)} €
              </p>

              <p className="mt-2 text-muted">Päeva kohta</p>

              <p className="my-8 text-muted">{item.description}</p>

              <Link
                href={`/broneeri?rentalItemId=${item.id}`}
                className="block rounded-lg bg-primary px-6 py-4 text-center font-medium text-white transition hover:bg-primary-hover"
              >
                Broneeri telk
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
