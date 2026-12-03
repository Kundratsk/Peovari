"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth";
import {
  getAdminRentalItems,
  createRentalItem,
  updateRentalItem,
} from "@/lib/admin";
import type { RentalItemInput } from "@/lib/admin";
import type { RentalItem } from "@/types/rentalItem";

const emptyForm: RentalItemInput = {
  name: "",
  description: "",
  pricePerDay: 0,
  additionalDayPrice: 0,
  quantity: 1,
  isActive: true,
};

const inputStyle = "w-full rounded-xl border border-border bg-background p-4";

function formatPrice(price: number) {
  return new Intl.NumberFormat("et-EE", {
    style: "currency",
    currency: "EUR",
  }).format(price);
}

export default function RentalItemsPage() {
  const router = useRouter();

  const [items, setItems] = useState<RentalItem[]>([]);
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<RentalItemInput>({ ...emptyForm });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Check authentication and load rental items
  useEffect(() => {
    let ignore = false;

    async function loadItems() {
      try {
        const admin = await getCurrentAdmin();

        if (ignore) return;

        if (!admin || admin.role !== "Admin") {
          router.replace("/admin/login");
          return;
        }

        const data = await getAdminRentalItems();

        if (ignore) return;

        setItems(data);
        setAuthorized(true);
      } catch {
        if (!ignore) {
          setError("Renditoodete laadimine ebaõnnestus.");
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
  }, [router]);

  // Open create form
  function handleCreate() {
    setEditingId(null);
    setForm({ ...emptyForm });
    setShowForm(true);
    setError("");
    setSuccess("");
  }

  // Open edit form
  function handleEdit(item: RentalItem) {
    setEditingId(item.id);

    setForm({
      name: item.name,
      description: item.description,
      pricePerDay: item.pricePerDay,
      additionalDayPrice: item.additionalDayPrice,
      quantity: item.quantity,
      isActive: item.isActive,
    });

    setShowForm(true);
    setError("");
    setSuccess("");
  }

  // Close form
  function handleCancel() {
    setShowForm(false);
    setEditingId(null);
    setForm({ ...emptyForm });
    setError("");
  }

  // Save rental item
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (saving || !authorized) return;

    if (!form.name.trim() || !form.description.trim()) {
      setError("Nimi ja kirjeldus on kohustuslikud.");
      return;
    }

    if (
      !Number.isFinite(form.pricePerDay) ||
      form.pricePerDay < 0.01 ||
      form.pricePerDay > 999999.99
    ) {
      setError("Sisesta korrektne esimese päeva hind.");
      return;
    }

    if (
      !Number.isFinite(form.additionalDayPrice) ||
      form.additionalDayPrice < 0 ||
      form.additionalDayPrice > 999999.99
    ) {
      setError("Sisesta korrektne lisapäeva hind.");
      return;
    }

    if (
      !Number.isInteger(form.quantity) ||
      form.quantity < 0 ||
      form.quantity > 2147483647
    ) {
      setError("Sisesta korrektne kogus.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    const payload = {
      ...form,
      name: form.name.trim(),
      description: form.description.trim(),
    };

    try {
      if (editingId) {
        const updatedItem = await updateRentalItem(editingId, payload);

        setItems((previous) =>
          previous.map((item) => (item.id === editingId ? updatedItem : item)),
        );

        setSuccess("Renditoode edukalt uuendatud.");
      } else {
        const newItem = await createRentalItem(payload);

        setItems((previous) => [...previous, newItem]);

        setSuccess("Uus renditoode edukalt lisatud.");
      }

      setShowForm(false);
      setEditingId(null);
      setForm({ ...emptyForm });
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Salvestamine ebaõnnestus.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="py-24 text-center text-muted">
        Laadin renditooteid...
      </main>
    );
  }

  if (!authorized) {
    return (
      <main className="py-24 text-center">
        <p className={error ? "text-red-600" : "text-muted"}>
          {error || "Suunan sisselogimislehele..."}
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen py-12">
      <div className="mx-auto max-w-7xl px-6">
        {/* Page header */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-6">
          <div>
            <Link
              href="/admin"
              className="text-sm font-medium text-primary hover:underline"
            >
              ← Tagasi ülevaatesse
            </Link>

            <h1 className="mt-4 text-4xl font-bold">Renditooted</h1>

            <p className="mt-2 text-muted">
              Halda oma rendivarustust ja hindu.
            </p>
          </div>

          <button
            onClick={handleCreate}
            disabled={saving}
            className="rounded-xl bg-primary px-6 py-3 font-medium text-white transition hover:bg-primary-hover disabled:opacity-50"
          >
            + Lisa renditoode
          </button>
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

        {/* Create and edit form */}
        {showForm && (
          <section className="mb-10 rounded-2xl border border-border bg-surface p-8">
            <h2 className="mb-6 text-2xl font-bold">
              {editingId ? "Muuda renditoodet" : "Lisa uus renditoode"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              <fieldset disabled={saving} className="min-w-0 space-y-6">
                <div>
                  <label htmlFor="name" className="mb-2 block font-medium">
                    Renditoote nimi
                  </label>

                  <input
                    id="name"
                    type="text"
                    value={form.name}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        name: e.target.value,
                      })
                    }
                    required
                    maxLength={100}
                    className={inputStyle}
                  />
                </div>

                <div>
                  <label
                    htmlFor="description"
                    className="mb-2 block font-medium"
                  >
                    Kirjeldus
                  </label>

                  <textarea
                    id="description"
                    value={form.description}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        description: e.target.value,
                      })
                    }
                    required
                    rows={4}
                    maxLength={2000}
                    className={inputStyle}
                  />
                </div>

                {/* Pricing */}
                <div className="grid gap-6 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="pricePerDay"
                      className="mb-2 block font-medium"
                    >
                      Esimese päeva hind (€)
                    </label>

                    <input
                      id="pricePerDay"
                      type="number"
                      min={0.01}
                      max={999999.99}
                      step={0.01}
                      value={form.pricePerDay}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          pricePerDay: Number(e.target.value),
                        })
                      }
                      required
                      className={inputStyle}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="additionalDayPrice"
                      className="mb-2 block font-medium"
                    >
                      Iga lisapäeva hind (€)
                    </label>

                    <input
                      id="additionalDayPrice"
                      type="number"
                      min={0}
                      max={999999.99}
                      step={0.01}
                      value={form.additionalDayPrice}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          additionalDayPrice: Number(e.target.value),
                        })
                      }
                      required
                      className={inputStyle}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="quantity"
                      className="mb-2 block font-medium"
                    >
                      Kogus
                    </label>

                    <input
                      id="quantity"
                      type="number"
                      min={0}
                      max={2147483647}
                      step={1}
                      value={form.quantity}
                      readOnly={editingId !== null}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          quantity: Number(e.target.value),
                        })
                      }
                      required
                      className={inputStyle}
                    />

                    {editingId && (
                      <p className="mt-2 text-sm text-muted">
                        Koguse muutmine lisatakse hiljem.
                      </p>
                    )}
                  </div>
                </div>

                {/* Pricing preview */}
                <div className="rounded-xl bg-secondary p-6">
                  <h3 className="mb-4 font-semibold">
                    Hinnakirja eelvaade ühe toote kohta
                  </h3>

                  <div className="grid gap-4 sm:grid-cols-3">
                    {[1, 2, 3].map((days) => (
                      <div key={days} className="rounded-lg bg-surface p-4">
                        <p className="text-sm text-muted">
                          {days} {days === 1 ? "päev" : "päeva"}
                        </p>

                        <p className="mt-2 text-2xl font-bold text-primary">
                          {formatPrice(
                            form.pricePerDay +
                              (days - 1) * form.additionalDayPrice,
                          )}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    className="rounded-xl bg-primary px-6 py-3 font-medium text-white transition hover:bg-primary-hover"
                  >
                    {saving ? "Salvestan..." : "Salvesta"}
                  </button>

                  <button
                    type="button"
                    onClick={handleCancel}
                    className="rounded-xl border border-border px-6 py-3 font-medium transition hover:bg-background"
                  >
                    Loobu
                  </button>
                </div>
              </fieldset>
            </form>
          </section>
        )}

        {/* Rental item list */}
        {items.length === 0 && (
          <div className="rounded-2xl border border-border bg-surface p-10 text-center text-muted">
            Renditooteid veel ei ole.
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <article
              key={item.id}
              className="flex flex-col rounded-2xl border border-border bg-surface p-6 shadow-sm"
            >
              <div className="mb-5 flex aspect-video items-center justify-center rounded-xl bg-secondary">
                <span className="text-muted">Renditoote pilt</span>
              </div>

              <div className="flex items-start justify-between gap-3">
                <h2 className="text-2xl font-bold">{item.name}</h2>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    item.isActive
                      ? "bg-green-100 text-green-800"
                      : "bg-gray-100 text-gray-700"
                  }`}
                >
                  {item.isActive ? "Aktiivne" : "Mitteaktiivne"}
                </span>
              </div>

              <p className="mt-3 whitespace-pre-wrap text-muted">
                {item.description}
              </p>

              {/* Pricing information */}
              <div className="my-6 space-y-4 border-y border-border py-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm text-muted">Esimene päev</p>

                  <p className="text-xl font-bold text-primary">
                    {formatPrice(item.pricePerDay)}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm text-muted">Iga järgnev päev</p>

                  <p className="text-xl font-bold text-primary">
                    +{formatPrice(item.additionalDayPrice)}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm text-muted">Kogus</p>

                  <p className="text-xl font-bold">{item.quantity} tk</p>
                </div>
              </div>

              <button
                onClick={() => handleEdit(item)}
                disabled={saving}
                className="mt-auto w-full rounded-xl bg-primary px-5 py-3 font-medium text-white transition hover:bg-primary-hover disabled:opacity-50"
              >
                Muuda
              </button>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
