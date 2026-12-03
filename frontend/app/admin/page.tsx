"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getCurrentAdmin, logout } from "@/lib/auth";
import {
  getAdminBookings,
  getAdminRentalItems,
  updateBookingStatus,
} from "@/lib/admin";
import type { AdminUser } from "@/lib/auth";
import type { RentalItem } from "@/types/rentalItem";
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

export default function AdminPage() {
  const router = useRouter();

  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [rentalItems, setRentalItems] = useState<RentalItem[]>([]);

  const [loading, setLoading] = useState(true);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load dashboard data
  useEffect(() => {
    let ignore = false;

    async function loadDashboard() {
      try {
        const user = await getCurrentAdmin();

        if (ignore) return;

        if (!user || user.role !== "Admin") {
          router.replace("/admin/login");
          return;
        }

        setAdmin(user);

        const [bookingData, rentalItemData] = await Promise.all([
          getAdminBookings(),
          getAdminRentalItems(),
        ]);

        if (ignore) return;

        setBookings(bookingData);
        setRentalItems(rentalItemData);
        setDataLoaded(true);
      } catch {
        if (!ignore) {
          setError("Administraatori andmete laadimine ebaõnnestus.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      ignore = true;
    };
  }, [router]);

  // Logout
  async function handleLogout() {
    setLoggingOut(true);
    setError("");
    setSuccess("");

    try {
      await logout();

      setAdmin(null);
      setBookings([]);
      setRentalItems([]);

      router.replace("/admin/login");
    } catch {
      setError("Väljalogimine ebaõnnestus.");
    } finally {
      setLoggingOut(false);
    }
  }

  // Update booking status
  async function handleStatusChange(id: string, status: BookingStatus) {
    if (updatingId || loggingOut) return;

    if (
      status === BookingStatus.Cancelled ||
      status === BookingStatus.Rejected
    ) {
      const confirmed = window.confirm(
        "Kas oled kindel, et soovid broneeringu staatust muuta?",
      );

      if (!confirmed) return;
    }

    setUpdatingId(id);
    setError("");
    setSuccess("");

    try {
      const updatedBooking = await updateBookingStatus(id, status);

      setBookings((previousBookings) =>
        previousBookings.map((booking) =>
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

  // Dashboard statistics
  const pendingBookings = bookings.filter(
    (booking) => booking.status === BookingStatus.Pending,
  );

  const confirmedBookings = bookings.filter(
    (booking) => booking.status === BookingStatus.Confirmed,
  );

  const confirmedRevenue = confirmedBookings.reduce(
    (total, booking) => total + booking.totalPrice,
    0,
  );

  const activeRentalItems = rentalItems.filter((item) => item.isActive);

  const recentBookings = [...bookings]
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .slice(0, 5);

  const statistics = [
    {
      title: "Ootel broneeringud",
      value: pendingBookings.length,
    },
    {
      title: "Kinnitatud broneeringud",
      value: confirmedBookings.length,
    },
    {
      title: "Aktiivsed renditooted",
      value: activeRentalItems.length,
    },
    {
      title: "Kinnitatud rendisumma",
      value: formatPrice(confirmedRevenue),
    },
  ];

  const actionDisabled = updatingId !== null || loggingOut;

  if (loading) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center">
        <p className="text-muted">Laadin administraatori andmeid...</p>
      </main>
    );
  }

  if (!admin) {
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
        {/* Dashboard header */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="text-sm font-medium uppercase tracking-widest text-primary">
              Peovari Admin
            </p>

            <h1 className="mt-2 text-4xl font-bold">Ülevaade</h1>

            <p className="mt-2 text-muted">Sisse logitud: {admin.email}</p>
          </div>

          <button
            onClick={handleLogout}
            disabled={loggingOut || updatingId !== null}
            className="rounded-xl border border-red-200 px-5 py-3 font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
          >
            {loggingOut ? "Login välja..." : "Logi välja"}
          </button>
        </div>

        {/* Error message */}
        {error && (
          <div
            role="alert"
            className="mb-6 rounded-xl bg-red-50 p-4 text-red-600"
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

        {/* Statistics */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {statistics.map((statistic) => (
            <div
              key={statistic.title}
              className="rounded-2xl border border-border bg-surface p-6 shadow-sm"
            >
              <p className="text-muted">{statistic.title}</p>

              <p className="mt-4 text-3xl font-bold text-primary">
                {dataLoaded ? statistic.value : "—"}
              </p>
            </div>
          ))}
        </div>

        {/* Recent bookings */}
        <section className="mt-10 rounded-2xl border border-border bg-surface p-6 sm:p-8">
          <div className="mb-6">
            <h2 className="text-2xl font-bold">Viimased broneeringud</h2>

            <p className="mt-2 text-muted">
              Ülevaade viiest viimasest broneeringust.
            </p>
          </div>

          {dataLoaded && bookings.length === 0 && (
            <p className="py-8 text-center text-muted">
              Broneeringuid veel ei ole.
            </p>
          )}

          {dataLoaded && bookings.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-background">
                  <tr>
                    <th className="p-4">Klient</th>
                    <th className="p-4">Renditoode</th>
                    <th className="p-4">Rendiperiood</th>
                    <th className="p-4">Koguhind</th>
                    <th className="p-4">Staatus</th>
                    <th className="p-4">Tegevused</th>
                  </tr>
                </thead>

                <tbody>
                  {recentBookings.map((booking) => (
                    <tr
                      key={booking.id}
                      className="border-b border-border transition hover:bg-background"
                    >
                      {/* Customer */}
                      <td className="p-4">
                        <p className="font-semibold">{booking.customerName}</p>

                        <p className="mt-1 text-muted">
                          {booking.customerEmail}
                        </p>

                        <p className="mt-1 text-muted">
                          {booking.customerPhone}
                        </p>
                      </td>

                      {/* Rental item */}
                      <td className="p-4">{booking.rentalItemName}</td>

                      {/* Rental period */}
                      <td className="whitespace-nowrap p-4">
                        <p>{formatDate(booking.startDate)}</p>
                        <p className="text-muted">
                          kuni {formatDate(booking.endDate)}
                        </p>
                      </td>

                      {/* Total price */}
                      <td className="whitespace-nowrap p-4 font-semibold">
                        {formatPrice(booking.totalPrice)}
                      </td>

                      {/* Status */}
                      <td className="p-4">
                        <span
                          className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
                            statusStyles[booking.status]
                          }`}
                        >
                          {statusLabels[booking.status]}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="p-4">
                        {updatingId === booking.id ? (
                          <p className="text-muted">Salvestan...</p>
                        ) : (
                          <div className="flex flex-col items-start gap-2">
                            {booking.status === BookingStatus.Pending && (
                              <>
                                <button
                                  disabled={actionDisabled}
                                  onClick={() =>
                                    handleStatusChange(
                                      booking.id,
                                      BookingStatus.Confirmed,
                                    )
                                  }
                                  className="whitespace-nowrap rounded-lg bg-primary px-4 py-2 font-medium text-white transition hover:bg-primary-hover disabled:opacity-50"
                                >
                                  Kinnita
                                </button>

                                <button
                                  disabled={actionDisabled}
                                  onClick={() =>
                                    handleStatusChange(
                                      booking.id,
                                      BookingStatus.Rejected,
                                    )
                                  }
                                  className="whitespace-nowrap rounded-lg border border-red-200 px-4 py-2 text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                                >
                                  Lükka tagasi
                                </button>
                              </>
                            )}

                            {booking.status === BookingStatus.Confirmed && (
                              <button
                                disabled={actionDisabled}
                                onClick={() =>
                                  handleStatusChange(
                                    booking.id,
                                    BookingStatus.Cancelled,
                                  )
                                }
                                className="whitespace-nowrap rounded-lg border border-red-200 px-4 py-2 text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                              >
                                Tühista
                              </button>
                            )}

                            {(booking.status === BookingStatus.Cancelled ||
                              booking.status === BookingStatus.Rejected ||
                              booking.status === BookingStatus.Completed) && (
                              <span className="text-muted">—</span>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
