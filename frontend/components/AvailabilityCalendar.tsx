"use client";

import { useEffect, useState } from "react";
import { getCalendarAvailability } from "@/lib/api";
import type { AvailabilityDay } from "@/types/booking";

interface AvailabilityCalendarProps {
  rentalItemId: string;
  today: string;
  startDate: string;
  endDate: string;
  onChange: (startDate: string, endDate: string) => void;
}

const weekDays = ["E", "T", "K", "N", "R", "L", "P"];

function dateKey(year: number, month: number, day: number) {
  return new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);
}

function addDays(date: string, days: number) {
  const value = new Date(`${date}T00:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

function formatDate(date: string) {
  return date.split("-").reverse().join(".");
}

export default function AvailabilityCalendar({
  rentalItemId,
  today,
  startDate,
  endDate,
  onChange,
}: AvailabilityCalendarProps) {
  const [monthOverride, setMonthOverride] = useState("");
  const [availability, setAvailability] = useState<AvailabilityDay[]>([]);
  const [loadedKey, setLoadedKey] = useState("");
  const [failedKey, setFailedKey] = useState("");
  const [selectionError, setSelectionError] = useState("");

  const currentMonth =
    monthOverride || (today ? today.slice(0, 7) + "-01" : "");

  const requestKey = `${rentalItemId}|${currentMonth}|${today}`;

  const loading = loadedKey !== requestKey && failedKey !== requestKey;

  const error =
    failedKey === requestKey ? "Kalendri laadimine ebaõnnestus." : "";

  // Load calendar availability
  useEffect(() => {
    if (!rentalItemId || !currentMonth || !today) return;

    let ignore = false;

    async function loadAvailability() {
      try {
        const [year, month] = currentMonth.split("-").map(Number);

        const firstDate = dateKey(year, month - 1, 1);
        const lastDate = dateKey(year, month, 0);

        // Include surrounding dates for cross-month bookings
        const data = await getCalendarAvailability(
          rentalItemId,
          addDays(firstDate, -29),
          addDays(lastDate, 29),
        );

        if (!ignore) {
          setAvailability(data);
          setLoadedKey(requestKey);
          setFailedKey("");
        }
      } catch {
        if (!ignore) {
          setFailedKey(requestKey);
          setLoadedKey("");
        }
      }
    }

    loadAvailability();

    return () => {
      ignore = true;
    };
  }, [rentalItemId, currentMonth, today, requestKey]);

  // Change displayed month
  function changeMonth(offset: number) {
    const [year, month] = currentMonth.split("-").map(Number);

    setMonthOverride(dateKey(year, month - 1 + offset, 1));

    setSelectionError("");
  }

  // Check whether a date is available
  function isDateAvailable(date: string) {
    return (
      loadedKey === requestKey &&
      availability.some((day) => day.date === date && day.isAvailable)
    );
  }

  // Select booking dates
  function handleDateClick(date: string) {
    if (loading || error || date < today) return;
    if (!isDateAvailable(date)) return;

    setSelectionError("");

    // Start a new selection
    if (!startDate || endDate || date < startDate) {
      onChange(date, "");
      return;
    }

    // Calculate rental duration
    const rentalDays =
      Math.round((Date.parse(date) - Date.parse(startDate)) / 86400000) + 1;

    if (rentalDays > 30) {
      setSelectionError("Rendiperiood ei tohi ületada 30 päeva.");
      return;
    }

    // Check every day inside the selected period
    for (let i = 0; i < rentalDays; i++) {
      const currentDate = addDays(startDate, i);

      if (!isDateAvailable(currentDate)) {
        setSelectionError("Valitud perioodi sees on hõivatud kuupäevi.");
        return;
      }
    }

    onChange(startDate, date);
  }

  // Reset selected dates
  function clearSelection() {
    onChange("", "");
    setSelectionError("");
  }

  if (!rentalItemId || !currentMonth || !today) {
    return null;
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

  const isCurrentMonth = currentMonth <= today.slice(0, 7) + "-01";

  return (
    <section className="rounded-2xl border border-border bg-surface p-4 sm:p-6">
      {/* Month navigation */}
      <div className="mb-6 flex items-center justify-between gap-3">
        <button
          type="button"
          disabled={isCurrentMonth}
          onClick={() => changeMonth(-1)}
          aria-label="Eelmine kuu"
          className="rounded-lg border border-border px-4 py-2 hover:bg-background disabled:opacity-30"
        >
          ←
        </button>

        <h3 className="text-xl font-bold capitalize">{monthTitle}</h3>

        <button
          type="button"
          onClick={() => changeMonth(1)}
          aria-label="Järgmine kuu"
          className="rounded-lg border border-border px-4 py-2 hover:bg-background"
        >
          →
        </button>
      </div>

      {/* Selection instructions */}
      <p className="mb-6 text-sm text-muted">
        {!startDate || endDate
          ? "Vali rendiperioodi alguskuupäev."
          : "Vali lõppkuupäev. Üheks päevaks broneerides vajuta samale kuupäevale uuesti."}
      </p>

      {loading && (
        <p role="status" className="mb-4 text-sm text-muted">
          Laadin saadavust...
        </p>
      )}

      {error && (
        <p role="alert" className="mb-4 text-red-600">
          {error}
        </p>
      )}

      {/* Weekday names */}
      <div className="mb-2 grid grid-cols-7 gap-1">
        {weekDays.map((day) => (
          <div
            key={day}
            className="py-2 text-center text-sm font-medium text-muted"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar dates */}
      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        {calendarDays.map((day, index) => {
          if (day === null) {
            return <div key={`empty-${index}`} />;
          }

          const date = dateKey(year, month - 1, day);

          const isPast = date < today;
          const available = isDateAvailable(date);
          const isUnknown = loading || !!error;

          const isSelected =
            date === startDate ||
            date === endDate ||
            (!!startDate && !!endDate && date >= startDate && date <= endDate);

          let color = "border-green-200 bg-green-50 text-green-800";

          let status = "Vaba";

          if (isUnknown) {
            color = "border-gray-200 bg-gray-50 text-gray-400";
            status = "Teadmata";
          } else if (!available) {
            color = "border-red-200 bg-red-50 text-red-700";
            status = "Hõivatud";
          }

          if (isPast) {
            color = "border-gray-200 bg-gray-100 text-gray-400";
            status = "Möödunud";
          }

          if (isSelected && available && !isPast && !isUnknown) {
            color = "border-primary bg-primary text-white";
            status = "Valitud";
          }

          return (
            <button
              key={date}
              type="button"
              disabled={isPast || !available || isUnknown}
              onClick={() => handleDateClick(date)}
              aria-label={`${formatDate(date)} – ${status}`}
              aria-pressed={isSelected}
              className={`flex min-h-[48px] flex-col items-center justify-center rounded-lg border p-1 transition hover:brightness-95 disabled:cursor-not-allowed sm:min-h-[65px] ${color}`}
            >
              <span className="font-semibold">{day}</span>

              {date === today && <span className="text-[10px]">Täna</span>}
            </button>
          );
        })}
      </div>

      {/* Calendar legend */}
      <div className="mt-6 flex flex-wrap gap-4 text-xs sm:text-sm">
        <div className="flex items-center gap-2">
          <span className="h-4 w-4 rounded bg-green-200" />
          Vaba
        </div>

        <div className="flex items-center gap-2">
          <span className="h-4 w-4 rounded bg-red-200" />
          Hõivatud
        </div>

        <div className="flex items-center gap-2">
          <span className="h-4 w-4 rounded bg-primary" />
          Valitud
        </div>

        <div className="flex items-center gap-2">
          <span className="h-4 w-4 rounded bg-gray-200" />
          Möödunud
        </div>
      </div>

      {/* Selected rental period */}
      <div className="mt-6 grid grid-cols-2 gap-4 rounded-xl bg-background p-4">
        <div>
          <p className="text-sm text-muted">Alguskuupäev</p>

          <p className="mt-2 font-semibold">
            {startDate ? formatDate(startDate) : "Valimata"}
          </p>
        </div>

        <div>
          <p className="text-sm text-muted">Lõppkuupäev</p>

          <p className="mt-2 font-semibold">
            {endDate ? formatDate(endDate) : "Valimata"}
          </p>
        </div>
      </div>

      {/* Selection error */}
      {selectionError && (
        <p
          role="alert"
          className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700"
        >
          {selectionError}
        </p>
      )}

      {startDate && (
        <button
          type="button"
          onClick={clearSelection}
          className="mt-4 rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-background"
        >
          Tühjenda valik
        </button>
      )}
    </section>
  );
}
