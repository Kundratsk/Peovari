"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { getRentalItems, checkAvailability, createBooking } from "@/lib/api";
import type { Booking } from "@/types/booking";
import type { RentalItem } from "@/types/rentalItem";

export default function BookingForm() {
  const [items, setItems] = useState<RentalItem[]>([]);
  const [rentalItemId, setRentalItemId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Customer information
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [eventAddress, setEventAddress] = useState("");
  const [notes, setNotes] = useState("");

  // Booking submission
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [bookingResult, setBookingResult] = useState<Booking | null>(null);

  // Availability states
  const [checking, setChecking] = useState(false);
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  const [availabilityError, setAvailabilityError] = useState("");
  const [checkedSelection, setCheckedSelection] = useState("");

  // Current date in Estonia
  const [today, setToday] = useState("");

  // Selected rental item
  const selectedItem = items.find((item) => item.id === rentalItemId);

  // Calculate rental days and total price
  const rentalDays =
    startDate && endDate && endDate >= startDate
      ? Math.round((Date.parse(endDate) - Date.parse(startDate)) / 86400000) + 1
      : 0;

  const additionalDays = Math.max(0, rentalDays - 1);
  const firstDayPrice = selectedItem?.pricePerDay ?? 0;
  const additionalDayPrice = selectedItem?.additionalDayPrice ?? 0;
  const additionalDaysTotal = additionalDays * additionalDayPrice;

  const totalPrice =
    selectedItem && rentalDays > 0 ? firstDayPrice + additionalDaysTotal : 0;

  const validPeriod =
    today !== "" && startDate >= today && rentalDays >= 1 && rentalDays <= 30;

  const selectionKey = `${rentalItemId}|${startDate}|${endDate}`;

  const confirmedAvailability =
    checkedSelection === selectionKey && isAvailable === true && !checking;

  // Load rental items
  useEffect(() => {
    setToday(
      new Intl.DateTimeFormat("sv-SE", {
        timeZone: "Europe/Tallinn",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date()),
    );

    async function loadItems() {
      try {
        const data = await getRentalItems();

        const activeItems = data.filter(
          (item) => item.isActive && item.quantity > 0,
        );

        setItems(activeItems);

        const requestedId = new URLSearchParams(window.location.search).get(
          "rentalItemId",
        );

        const selected = activeItems.find((item) => item.id === requestedId);

        setRentalItemId(selected?.id ?? activeItems[0]?.id ?? "");
      } catch {
        setError("Rendivarustuse laadimine ebaõnnestus.");
      } finally {
        setLoading(false);
      }
    }

    loadItems();
  }, []);

  // Check availability when selection changes
  useEffect(() => {
    let ignore = false;

    async function loadAvailability() {
      setIsAvailable(null);
      setAvailabilityError("");
      setCheckedSelection("");

      if (!rentalItemId || !validPeriod) {
        setChecking(false);
        return;
      }

      setChecking(true);

      try {
        const result = await checkAvailability(
          rentalItemId,
          startDate,
          endDate,
          1,
        );

        if (!ignore) {
          setIsAvailable(result.isAvailable);
          setCheckedSelection(selectionKey);
        }
      } catch {
        if (!ignore) {
          setAvailabilityError("Saadavuse kontroll ebaõnnestus.");
        }
      } finally {
        if (!ignore) {
          setChecking(false);
        }
      }
    }

    loadAvailability();

    return () => {
      ignore = true;
    };
  }, [rentalItemId, startDate, endDate, validPeriod, selectionKey]);

  // Submit booking
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (
      !rentalItemId ||
      !validPeriod ||
      !confirmedAvailability ||
      submitting ||
      bookingResult
    ) {
      return;
    }

    setSubmitting(true);
    setSubmitError("");

    try {
      const booking = await createBooking({
        rentalItemId,
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
        customerPhone: customerPhone.trim(),
        startDate,
        endDate,
        quantity: 1,
        eventAddress: eventAddress.trim(),
        notes: notes.trim(),
      });

      setBookingResult(booking);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Broneeringu saatmine ebaõnnestus.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  // Successful booking
  if (bookingResult) {
    return (
      <div
        role="status"
        className="rounded-2xl bg-green-50 p-8 text-center text-green-800"
      >
        <div className="mb-4 text-5xl">✓</div>

        <h2 className="text-3xl font-bold">Broneerimistaotlus saadetud!</h2>

        <p className="mt-4">Täname! Sinu broneering ootab kinnitamist.</p>

        <div className="mt-6 space-y-3 rounded-xl bg-white p-6 text-left">
          <div className="flex justify-between gap-4">
            <span>Renditoode</span>
            <span>{bookingResult.rentalItemName}</span>
          </div>

          <div className="flex justify-between gap-4">
            <span>Alguskuupäev</span>
            <span>{bookingResult.startDate}</span>
          </div>

          <div className="flex justify-between gap-4">
            <span>Lõppkuupäev</span>
            <span>{bookingResult.endDate}</span>
          </div>

          <div className="flex justify-between border-t border-green-200 pt-4 text-xl font-bold">
            <span>Koguhind</span>
            <span>{bookingResult.totalPrice.toFixed(2)} €</span>
          </div>
        </div>

        <p className="mt-6 text-sm">
          Võtame sinuga ühendust broneeringu kinnitamiseks.
        </p>

        <a
          href="/"
          className="mt-6 inline-block rounded-xl bg-primary px-6 py-3 font-medium text-white transition hover:bg-primary-hover"
        >
          Tagasi avalehele
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <fieldset disabled={submitting} className="min-w-0 space-y-8">
        {/* Rental item selection */}
        <div>
          <h2 className="mb-4 text-2xl font-bold">1. Vali renditoode</h2>

          {loading && <p>Laadin rendivarustust...</p>}

          {error && <p className="text-red-600">{error}</p>}

          {!loading && !error && items.length === 0 && (
            <p>Hetkel rendivarustus puudub.</p>
          )}

          {items.length > 0 && (
            <select
              value={rentalItemId}
              onChange={(e) => setRentalItemId(e.target.value)}
              aria-label="Renditoode"
              required
              className="w-full rounded-xl border border-border bg-background p-4"
            >
              {items.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} – {item.pricePerDay.toFixed(2)} € esimene päev, +
                  {item.additionalDayPrice.toFixed(2)} € lisapäev
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Rental dates */}
        <div>
          <h2 className="mb-4 text-2xl font-bold">2. Vali rendiperiood</h2>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="startDate" className="mb-2 block font-medium">
                Alguskuupäev
              </label>

              <input
                id="startDate"
                type="date"
                value={startDate}
                min={today || undefined}
                required
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setEndDate("");
                }}
                className="w-full rounded-xl border border-border bg-background p-4"
              />
            </div>

            <div>
              <label htmlFor="endDate" className="mb-2 block font-medium">
                Lõppkuupäev
              </label>

              <input
                id="endDate"
                type="date"
                value={endDate}
                min={startDate || today || undefined}
                disabled={!startDate}
                required
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-xl border border-border bg-background p-4"
              />
            </div>
          </div>

          {/* Availability result */}
          <div className="mt-4" aria-live="polite">
            {checking && <p className="text-muted">Kontrollin saadavust...</p>}

            {confirmedAvailability && (
              <p className="font-medium text-green-700">
                ✓ Renditoode on valitud perioodil saadaval.
              </p>
            )}

            {isAvailable === false &&
              checkedSelection === selectionKey &&
              !checking && (
                <p className="font-medium text-red-600">
                  Renditoode ei ole valitud perioodil saadaval.
                </p>
              )}

            {availabilityError && (
              <p className="text-red-600">{availabilityError}</p>
            )}

            {startDate && today && startDate < today && (
              <p className="text-red-600">Minevikku broneerida ei saa.</p>
            )}

            {rentalDays > 30 && (
              <p className="text-red-600">
                Rendiperiood ei tohi ületada 30 päeva.
              </p>
            )}
          </div>
        </div>

        {/* Customer information */}
        <div>
          <h2 className="mb-4 text-2xl font-bold">3. Kontaktandmed</h2>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="customerName" className="mb-2 block font-medium">
                Täisnimi *
              </label>

              <input
                id="customerName"
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Sinu nimi"
                autoComplete="name"
                required
                maxLength={100}
                className="w-full rounded-xl border border-border bg-background p-4"
              />
            </div>

            <div>
              <label htmlFor="customerEmail" className="mb-2 block font-medium">
                E-post *
              </label>

              <input
                id="customerEmail"
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="nimi@example.com"
                autoComplete="email"
                required
                maxLength={254}
                className="w-full rounded-xl border border-border bg-background p-4"
              />
            </div>

            <div>
              <label htmlFor="customerPhone" className="mb-2 block font-medium">
                Telefon *
              </label>

              <input
                id="customerPhone"
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="+372"
                autoComplete="tel"
                required
                maxLength={30}
                className="w-full rounded-xl border border-border bg-background p-4"
              />
            </div>

            <div>
              <label htmlFor="eventAddress" className="mb-2 block font-medium">
                Ürituse aadress *
              </label>

              <input
                id="eventAddress"
                type="text"
                value={eventAddress}
                onChange={(e) => setEventAddress(e.target.value)}
                placeholder="Ürituse toimumiskoht"
                required
                maxLength={300}
                className="w-full rounded-xl border border-border bg-background p-4"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="notes" className="mb-2 block font-medium">
                Lisainfo
              </label>

              <textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Erisoovid või täiendav informatsioon..."
                rows={4}
                maxLength={1000}
                className="w-full rounded-xl border border-border bg-background p-4"
              />
            </div>
          </div>
        </div>

        {/* Price summary */}
        {selectedItem && validPeriod && (
          <div className="rounded-2xl bg-secondary p-6">
            <h2 className="mb-4 text-xl font-bold">Broneeringu kokkuvõte</h2>

            <div className="space-y-3">
              <div className="flex justify-between">
                <span>Renditoode</span>
                <span>{selectedItem.name}</span>
              </div>

              <div className="flex justify-between gap-4">
                <span>Rendipäevi</span>
                <span>{rentalDays}</span>
              </div>

              <div className="flex justify-between gap-4">
                <span>Esimene päev</span>
                <span>{firstDayPrice.toFixed(2)} €</span>
              </div>

              {additionalDays > 0 && (
                <div className="flex justify-between gap-4">
                  <span>
                    {additionalDays}{" "}
                    {additionalDays === 1 ? "lisapäev" : "lisapäeva"}
                    {" × "}
                    {additionalDayPrice.toFixed(2)} €
                  </span>
                  <span>{additionalDaysTotal.toFixed(2)} €</span>
                </div>
              )}

              <div className="flex justify-between border-t border-primary/20 pt-4 text-2xl font-bold text-primary">
                <span>Koguhind</span>
                <span>{totalPrice.toFixed(2)} €</span>
              </div>
            </div>
          </div>
        )}

        {/* Submission error */}
        {submitError && (
          <div role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">
            {submitError}
          </div>
        )}

        {/* Submit button */}
        <button
          type="submit"
          disabled={
            submitting || loading || !validPeriod || !confirmedAvailability
          }
          className="w-full rounded-xl bg-primary px-6 py-4 font-medium text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? "Saadan broneeringut..." : "Saada broneerimistaotlus"}
        </button>
      </fieldset>
    </form>
  );
}
