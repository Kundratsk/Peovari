"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth";
import { getAdminBookings, updateBookingStatus } from "@/lib/admin";
import { BookingStatus } from "@/types/booking";
import type { Booking } from "@/types/booking";

const statusLabels: Record<BookingStatus, string> = {
  [BookingStatus.Pending]: "Ootel",
  [BookingStatus.Confirmed]: "Kinnitatud",
  [BookingStatus.Rejected]: "Tagasi lükatud",
  [BookingStatus.Cancelled]: "Tühistatud",
  [BookingStatus.Completed]: "Lõpetatud",
};

const statusStyles: Record<BookingStatus, string> = {
  [BookingStatus.Pending]: "bg-yellow-100 text-yellow-800",
  [BookingStatus.Confirmed]: "bg-green-100 text-green-800",
  [BookingStatus.Rejected]: "bg-red-100 text-red-800",
  [BookingStatus.Cancelled]: "bg-gray-100 text-gray-700",
  [BookingStatus.Completed]: "bg-blue-100 text-blue-800",
};

function formatPrice(price: number) {
  return new Intl.NumberFormat("et-EE", {
    style: "currency",
    currency: "EUR",
  }).format(price);
}

function formatDate(date: string) {
  return date.split("T")[0].split("-").reverse().join(".");
}

export default function BookingsPage() {
  const router = useRouter();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Check authentication and load bookings
  useEffect(() => {
    let ignore = false;

    async function loadBookings() {
      try {
        const admin = await getCurrentAdmin();

        if (ignore) return;

        if (!admin || admin.role !== "Admin") {
          router.replace("/admin/login");
          return;
        }

        const data = await getAdminBookings();

        if (ignore) return;

        setBookings(data);
        setAuthorized(true);
      } catch {
        if (!ignore) {
          setError("Broneeringute laadimine ebaõnnestus.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadBookings();

    return () => {
      ignore = true;
    };
  }, [router]);

  // Change booking status
  async function handleStatusChange(id: string, status: BookingStatus) {
    if (updatingId || !authorized) return;

    if (
      status === BookingStatus.Cancelled ||
      status === BookingStatus.Rejected
    ) {
      if (!window.confirm("Kas oled muudatuses kindel?")) {
        return;
      }
    }

    setUpdatingId(id);
    setError("");
    setSuccess("");

    try {
      const updatedBooking = await updateBookingStatus(id, status);

      setBookings((previous) =>
        previous.map((booking) =>
          booking.id === id ? updatedBooking : booking,
        ),
      );

      setSuccess("Broneeringu staatus edukalt muudetud.");
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Staatuse muutmine ebaõnnestus.",
      );
    } finally {
      setUpdatingId(null);
    }
  }

  // Search and filter bookings
  const searchTerm = search.trim().toLowerCase();

  const filteredBookings = bookings
    .filter((booking) => {
      const matchesSearch = [
        booking.customerName,
        booking.customerEmail,
        booking.customerPhone,
        booking.rentalItemName,
        booking.eventAddress,
      ].some((value) => (value ?? "").toLowerCase().includes(searchTerm));

      const matchesStatus =
        statusFilter === "all" || booking.status === Number(statusFilter);

      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

  if (loading) {
    return (
      <main className="py-24 text-center text-muted">
        Laadin broneeringuid...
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
        <div className="mb-10">
          <p className="text-sm font-medium uppercase tracking-widest text-primary">
            Peovari Admin
          </p>

          <h1 className="mt-2 text-4xl font-bold">Broneeringud</h1>

          <p className="mt-2 text-muted">
            Halda kõiki klientide broneeringuid.
          </p>
        </div>

        {/* Messages */}
        {error && (
          <div
            role="alert"
            className="mb-6 rounded-xl bg-red-50 p-4 text-red-700"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-6 rounded-xl bg-green-50 p-4 text-green-700"
          >
            {success}
          </div>
        )}

        {/* Search and filters */}
        <section className="mb-8 rounded-2xl border border-border bg-surface p-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="search" className="mb-2 block font-medium">
                Otsi broneeringut
              </label>

              <input
                id="search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Nimi, e-post, telefon või aadress..."
                className="w-full rounded-xl border border-border bg-background p-4"
              />
            </div>

            <div>
              <label htmlFor="statusFilter" className="mb-2 block font-medium">
                Staatus
              </label>

              <select
                id="statusFilter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full rounded-xl border border-border bg-background p-4"
              >
                <option value="all">Kõik staatused</option>
                <option value={BookingStatus.Pending}>Ootel</option>
                <option value={BookingStatus.Confirmed}>Kinnitatud</option>
                <option value={BookingStatus.Rejected}>Tagasi lükatud</option>
                <option value={BookingStatus.Cancelled}>Tühistatud</option>
                <option value={BookingStatus.Completed}>Lõpetatud</option>
              </select>
            </div>
          </div>

          <p className="mt-4 text-sm text-muted">
            Kuvatud {filteredBookings.length} / {bookings.length} broneeringut
          </p>
        </section>

        {/* Bookings */}
        {filteredBookings.length === 0 && (
          <div className="rounded-2xl border border-border bg-surface p-12 text-center text-muted">
            Sobivaid broneeringuid ei leitud.
          </div>
        )}

        <div className="space-y-4">
          {filteredBookings.map((booking) => (
            <article
              key={booking.id}
              className="rounded-2xl border border-border bg-surface p-6 shadow-sm"
            >
              <div className="grid items-start gap-6 md:grid-cols-2 lg:grid-cols-5">
                {/* Customer */}
                <div>
                  <p className="mb-2 text-xs uppercase text-muted">Klient</p>

                  <p className="font-semibold">{booking.customerName}</p>

                  <p className="mt-1 break-all text-sm text-muted">
                    {booking.customerEmail}
                  </p>

                  <p className="text-sm text-muted">{booking.customerPhone}</p>
                </div>

                {/* Rental item */}
                <div>
                  <p className="mb-2 text-xs uppercase text-muted">
                    Renditoode
                  </p>

                  <p className="font-medium">{booking.rentalItemName}</p>

                  <p className="text-sm text-muted">
                    Kogus: {booking.quantity}
                  </p>
                </div>

                {/* Rental period */}
                <div>
                  <p className="mb-2 text-xs uppercase text-muted">
                    Rendiperiood
                  </p>

                  <p>{formatDate(booking.startDate)}</p>

                  <p className="text-muted">
                    kuni {formatDate(booking.endDate)}
                  </p>
                </div>

                {/* Price */}
                <div>
                  <p className="mb-2 text-xs uppercase text-muted">Koguhind</p>

                  <p className="text-xl font-bold text-primary">
                    {formatPrice(booking.totalPrice)}
                  </p>
                </div>

                {/* Status */}
                <div>
                  <p className="mb-2 text-xs uppercase text-muted">Staatus</p>

                  <span
                    className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${
                      statusStyles[booking.status]
                    }`}
                  >
                    {statusLabels[booking.status]}
                  </span>
                </div>
              </div>

              {/* Additional information */}
              {expandedId === booking.id && (
                <div className="mt-6 grid gap-6 rounded-xl bg-background p-5 sm:grid-cols-2">
                  <div>
                    <h3 className="font-semibold">Ürituse aadress</h3>

                    <p className="mt-2 text-muted">{booking.eventAddress}</p>
                  </div>

                  <div>
                    <h3 className="font-semibold">Lisainfo</h3>

                    <p className="mt-2 whitespace-pre-wrap text-muted">
                      {booking.notes || "Lisainfo puudub."}
                    </p>
                  </div>

                  <div>
                    <h3 className="font-semibold">Broneering loodud</h3>

                    <p className="mt-2 text-muted">
                      {formatDate(booking.createdAt)}
                    </p>
                  </div>

                  <div>
                    <h3 className="font-semibold">Broneeringu ID</h3>

                    <p className="mt-2 break-all text-sm text-muted">
                      {booking.id}
                    </p>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-border pt-5">
                <button
                  type="button"
                  aria-expanded={expandedId === booking.id}
                  onClick={() =>
                    setExpandedId(expandedId === booking.id ? null : booking.id)
                  }
                  className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-background"
                >
                  {expandedId === booking.id
                    ? "Peida detailid"
                    : "Vaata detaile"}
                </button>

                {booking.status === BookingStatus.Pending && (
                  <>
                    <button
                      disabled={updatingId !== null}
                      onClick={() =>
                        handleStatusChange(booking.id, BookingStatus.Confirmed)
                      }
                      className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-50"
                    >
                      Kinnita
                    </button>

                    <button
                      disabled={updatingId !== null}
                      onClick={() =>
                        handleStatusChange(booking.id, BookingStatus.Rejected)
                      }
                      className="rounded-lg border border-red-200 px-4 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      Lükka tagasi
                    </button>
                  </>
                )}

                {booking.status === BookingStatus.Confirmed && (
                  <button
                    disabled={updatingId !== null}
                    onClick={() =>
                      handleStatusChange(booking.id, BookingStatus.Cancelled)
                    }
                    className="rounded-lg border border-red-200 px-4 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    Tühista
                  </button>
                )}

                {updatingId === booking.id && (
                  <p className="text-sm text-muted">Salvestan...</p>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
