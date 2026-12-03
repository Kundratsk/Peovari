import { getCsrfToken } from "@/lib/api";
import type { Booking, BookingStatus } from "@/types/booking";
import type { RentalItem } from "@/types/rentalItem";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export interface RentalItemInput {
  name: string;
  description: string;
  pricePerDay: number;
  additionalDayPrice: number;
  quantity: number;
  isActive: boolean;
}

// Get all bookings
export async function getAdminBookings(): Promise<Booking[]> {
  const response = await fetch(`${API_URL}/api/Booking`, {
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Broneeringute laadimine ebaõnnestus.");
  }

  return response.json();
}

// Get all rental items
export async function getAdminRentalItems(): Promise<RentalItem[]> {
  const response = await fetch(`${API_URL}/api/RentalItem`, {
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Renditoodete laadimine ebaõnnestus.");
  }

  return response.json();
}

// Update booking status
export async function updateBookingStatus(
  id: string,
  status: BookingStatus,
): Promise<Booking> {
  const csrfToken = await getCsrfToken();

  const response = await fetch(
    `${API_URL}/api/Booking/${id}/status?status=${status}`,
    {
      method: "PATCH",
      credentials: "include",
      headers: {
        "X-CSRF-TOKEN": csrfToken,
      },
    },
  );

  if (!response.ok) {
    throw new Error("Broneeringu staatuse muutmine ebaõnnestus.");
  }

  return response.json();
}

// Create rental item
export async function createRentalItem(
  item: RentalItemInput,
): Promise<RentalItem> {
  const csrfToken = await getCsrfToken();

  const response = await fetch(`${API_URL}/api/RentalItem`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-CSRF-TOKEN": csrfToken,
    },
    body: JSON.stringify(item),
  });

  if (!response.ok) {
    throw new Error("Renditoote loomine ebaõnnestus.");
  }

  return response.json();
}

// Update rental item
export async function updateRentalItem(
  id: string,
  item: RentalItemInput,
): Promise<RentalItem> {
  const csrfToken = await getCsrfToken();

  const response = await fetch(`${API_URL}/api/RentalItem/${id}`, {
    method: "PUT",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-CSRF-TOKEN": csrfToken,
    },
    body: JSON.stringify(item),
  });

  if (!response.ok) {
    throw new Error("Renditoote muutmine ebaõnnestus.");
  }

  return response.json();
}

// Deactivate rental item
export async function deleteRentalItem(id: string): Promise<void> {
  const csrfToken = await getCsrfToken();

  const response = await fetch(`${API_URL}/api/RentalItem/${id}`, {
    method: "DELETE",
    credentials: "include",
    headers: {
      "X-CSRF-TOKEN": csrfToken,
    },
  });

  if (!response.ok) {
    throw new Error("Renditoote deaktiveerimine ebaõnnestus.");
  }
}
