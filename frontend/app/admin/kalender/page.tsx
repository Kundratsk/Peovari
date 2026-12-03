"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth";
import { getAdminBookings, getAdminRentalItems } from "@/lib/admin";
import { BookingStatus } from "@/types/booking";
import type { Booking } from "@/types/booking";
import type { RentalItem } from "@/types/rentalItem";

const weekDays = ["E", "T", "K", "N", "R", "L", "P"];

function dateKey(year: number, month: number, day: number) {
  return new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);
}

function formatDate(date: string) {
  return date.slice(0, 10).split("-").reverse().join(".");
}

function formatPrice(price: number) {
  return new Intl.NumberFormat("et-EE", {
    style: "currency",
    currency: "EUR",
  }).format(price);
}

export default function CalendarPage() {
  const router = useRouter();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [items, setItems] = useState<RentalItem[]>([]);
  const [rentalItemId, setRentalItemId] = useState("");

  const [today, setToday] = useState("");
  const [currentMonth, setCurrentMonth] = useState("");
  const [selectedDate, setSelectedDate] = useState("");

  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [error, setError] = useState("");

  // Check authentication and load data
  useEffect(() => {
    let ignore = false;

    async function loadCalendar() {
      try {
        const admin = await getCurrentAdmin();

        if (ignore) return;

        if (!admin || admin.role !== "Admin") {
          router.replace("/admin/login");
          return;
        }

        const [bookingData, itemData] = await Promise.all([
          getAdminBookings(),
          getAdminRentalItems(),
        ]);

        if (ignore) return;

        const activeItems = itemData.filter(
          (item) => item.isActive && item.quantity > 0,
        );

        const currentDate = new Intl.DateTimeFormat("sv-SE", {
          timeZone: "Europe/Tallinn",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        }).format(new Date());

        setBookings(bookingData);
        setItems(activeItems);
        setRentalItemId(activeItems[0]?.id ?? "");

        setToday(currentDate);
        setCurrentMonth(currentDate.slice(0, 7) + "-01");
        setSelectedDate(currentDate);
        setAuthorized(true);
      } catch {
        if (!ignore) {
          setError("Kalendri laadimine ebaõnnestus.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadCalendar();

    return () => {
      ignore = true;
    };
  }, [router]);

  // Get bookings for a specific date
  function getDayBookings(date: string) {
    return bookings.filter(
      (booking) =>
        booking.rentalItemId === rentalItemId &&
        booking.startDate.slice(0, 10) <= date &&
        booking.endDate.slice(0, 10) >= date &&
        (booking.status === BookingStatus.Pending ||
          booking.status === BookingStatus.Confirmed),
    );
  }

  // Change calendar month
  function changeMonth(offset: number) {
    const [year, month] = currentMonth.split("-").map(Number);

    const nextMonth = dateKey(year, month - 1 + offset, 1);

    setCurrentMonth(nextMonth);
    setSelectedDate(nextMonth);
  }

  // Return to current month
  function goToToday() {
    setCurrentMonth(today.slice(0, 7) + "-01");
    setSelectedDate(today);
  }

  if (loading) {
    return (
      <main className="py-24 text-center text-muted">Laadin kalendrit...</main>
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

  const [year, month] = currentMonth.split("-").map(Number);

  const firstDay = new Date(Date.UTC(year, month - 1, 1));
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();

  // Monday is the first day of the week
  const startOffset = (firstDay.getUTCDay() + 6) % 7;

  const calendarDays = [
    ...Array.from({ length: startOffset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const monthTitle = new Intl.DateTimeFormat("et-EE", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(firstDay);

  const selectedItem = items.find((item) => item.id === rentalItemId);

  const selectedBookings = getDayBookings(selectedDate);

  const reservedQuantity = selectedBookings.reduce(
    (total, booking) => total + booking.quantity,
    0,
  );

  const availableQuantity = Math.max(
    0,
    (selectedItem?.quantity ?? 0) - reservedQuantity,
  );

  return (
    <main className="min-h-screen py-12">
      <div className="mx-auto max-w-7xl px-6">
        {/* Page header */}
        <div className="mb-10">
          <p className="text-sm font-medium uppercase tracking-widest text-primary">
            Peovari Admin
          </p>

          <h1 className="mt-2 text-4xl font-bold">Broneeringute kalender</h1>

          <p className="mt-2 text-muted">
            Jälgi rendivarustuse saadavust ja broneeringuid.
          </p>
        </div>

        {items.length === 0 ? (
          <div className="rounded-2xl border border-border bg-surface p-8 text-center text-muted">
            Aktiivsed renditooted puuduvad.
          </div>
        ) : (
          <>
            {/* Rental item selection */}
            <div className="mb-6 rounded-2xl border border-border bg-surface p-6">
              <label htmlFor="rentalItem" className="mb-2 block font-medium">
                Renditoode
              </label>

              <select
                id="rentalItem"
                value={rentalItemId}
                onChange={(e) => setRentalItemId(e.target.value)}
                className="w-full rounded-xl border border-border bg-background p-4"
              >
                {items.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} – {item.quantity} tk
                  </option>
                ))}
              </select>
            </div>

            {/* Calendar */}
            <section className="rounded-2xl border border-border bg-surface p-4 sm:p-8">
              {/* Month navigation */}
              <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                <h2 className="text-2xl font-bold capitalize">{monthTitle}</h2>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => changeMonth(-1)}
                    aria-label="Eelmine kuu"
                    className="rounded-lg border border-border px-4 py-2 hover:bg-background"
                  >
                    ←
                  </button>

                  <button
                    onClick={goToToday}
                    className="rounded-lg border border-border px-4 py-2 hover:bg-background"
                  >
                    Täna
                  </button>

                  <button
                    onClick={() => changeMonth(1)}
                    aria-label="Järgmine kuu"
                    className="rounded-lg border border-border px-4 py-2 hover:bg-background"
                  >
                    →
                  </button>
                </div>
              </div>

              {/* Weekday names */}
              <div className="mb-2 grid grid-cols-7 gap-1 sm:gap-2">
                {weekDays.map((day) => (
                  <div
                    key={day}
                    className="py-2 text-center font-medium text-muted"
                  >
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar days */}
              <div className="grid grid-cols-7 gap-1 sm:gap-2">
                {calendarDays.map((day, index) => {
                  if (day === null) {
                    return <div key={`empty-${index}`} />;
                  }

                  const date = dateKey(year, month - 1, day);

                  const dayBookings = getDayBookings(date);

                  const hasConfirmed = dayBookings.some(
                    (booking) => booking.status === BookingStatus.Confirmed,
                  );

                  const hasPending = dayBookings.some(
                    (booking) => booking.status === BookingStatus.Pending,
                  );

                  const isPast = date < today;

                  let color = "bg-green-50 text-green-800 border-green-200";

                  let status = "Vaba";

                  if (hasPending) {
                    color = "bg-yellow-50 text-yellow-800 border-yellow-200";
                    status = "Ootel";
                  }

                  if (hasConfirmed) {
                    color = "bg-red-50 text-red-800 border-red-200";
                    status = "Broneeritud";
                  }

                  if (isPast) {
                    color = "bg-gray-100 text-gray-500 border-gray-200";
                    status = "Möödunud";
                  }

                  return (
                    <button
                      key={date}
                      onClick={() => setSelectedDate(date)}
                      aria-pressed={selectedDate === date}
                      aria-label={`${formatDate(date)} – ${status}`}
                      className={`flex min-h-[65px] flex-col items-center justify-center rounded-lg border p-1 transition hover:brightness-95 sm:min-h-[100px] ${color} ${
                        selectedDate === date
                          ? "ring-2 ring-primary ring-offset-1"
                          : ""
                      }`}
                    >
                      <span className="text-lg font-bold">{day}</span>

                      <span className="hidden text-xs sm:block">{status}</span>

                      {date === today && (
                        <span className="mt-1 text-[10px] font-medium">
                          Täna
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Legend */}
              <div className="mt-6 flex flex-wrap gap-5 text-sm">
                <div className="flex items-center gap-2">
                  <span className="h-4 w-4 rounded bg-green-200" />
                  Vaba
                </div>

                <div className="flex items-center gap-2">
                  <span className="h-4 w-4 rounded bg-yellow-200" />
                  Ootel
                </div>

                <div className="flex items-center gap-2">
                  <span className="h-4 w-4 rounded bg-red-200" />
                  Kinnitatud
                </div>

                <div className="flex items-center gap-2">
                  <span className="h-4 w-4 rounded bg-gray-200" />
                  Möödunud
                </div>
              </div>
            </section>

            {/* Selected date information */}
            <section className="mt-8 rounded-2xl border border-border bg-surface p-6 sm:p-8">
              <h2 className="text-2xl font-bold">{formatDate(selectedDate)}</h2>

              <p className="mt-2 text-muted">{selectedItem?.name}</p>

              <div className="my-6 grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-secondary p-4">
                  <p className="text-sm text-muted">Vaba kogus</p>

                  <p className="mt-2 text-2xl font-bold text-primary">
                    {selectedDate < today ? "—" : `${availableQuantity} tk`}
                  </p>
                </div>

                <div className="rounded-xl bg-background p-4">
                  <p className="text-sm text-muted">Broneeritud kogus</p>

                  <p className="mt-2 text-2xl font-bold">
                    {reservedQuantity} tk
                  </p>
                </div>
              </div>

              {selectedBookings.length === 0 && (
                <p className="text-muted">
                  Sellel kuupäeval aktiivseid broneeringuid ei ole.
                </p>
              )}

              <div className="space-y-4">
                {selectedBookings.map((booking) => (
                  <article
                    key={booking.id}
                    className="rounded-xl border border-border p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="text-lg font-bold">
                        {booking.customerName}
                      </h3>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          booking.status === BookingStatus.Confirmed
                            ? "bg-green-100 text-green-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {booking.status === BookingStatus.Confirmed
                          ? "Kinnitatud"
                          : "Ootel"}
                      </span>
                    </div>

                    <p className="mt-3 text-muted">
                      {formatDate(booking.startDate)} –{" "}
                      {formatDate(booking.endDate)}
                    </p>

                    <p className="mt-1 text-muted">
                      Telefon: {booking.customerPhone}
                    </p>

                    <p className="mt-1 break-all text-muted">
                      E-post: {booking.customerEmail}
                    </p>

                    <p className="mt-1 text-muted">
                      Aadress: {booking.eventAddress}
                    </p>

                    <p className="mt-4 text-xl font-bold text-primary">
                      {formatPrice(booking.totalPrice)}
                    </p>
                  </article>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
