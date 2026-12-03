import type { RentalItem } from "@/types/rentalItem";
import type {
  Booking,
  CreateBooking,
  AvailabilityResponse,
} from "@/types/booking";
import type { AvailabilityDay } from "@/types/booking";
import type { RentalItemImage } from "@/types/rentalItem";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// Get all rental items
export async function getRentalItems(): Promise<RentalItem[]> {
  const response = await fetch(`${API_URL}/api/RentalItem`);

  if (!response.ok) {
    throw new Error("Renditoodete laadimine ebaõnnestus.");
  }

  return response.json();
}

// Get rental item by ID
export async function getRentalItemById(id: string): Promise<RentalItem> {
  const response = await fetch(`${API_URL}/api/RentalItem/${id}`);

  if (!response.ok) {
    throw new Error("Renditoote laadimine ebaõnnestus.");
  }

  return response.json();
}

// Check availability
export async function checkAvailability(
  rentalItemId: string,
  startDate: string,
  endDate: string,
  quantity: number = 1,
): Promise<AvailabilityResponse> {
  const params = new URLSearchParams({
    rentalItemId,
    startDate,
    endDate,
    quantity: quantity.toString(),
  });

  const response = await fetch(`${API_URL}/api/Booking/availability?${params}`);

  if (!response.ok) {
    throw new Error("Saadavuse kontroll ebaõnnestus.");
  }

  return response.json();
}

// Get CSRF token
export async function getCsrfToken(): Promise<string> {
  const response = await fetch(`${API_URL}/api/Auth/csrf-token`, {
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Turvatokeni laadimine ebaõnnestus.");
  }

  const data = await response.json();

  return data.token;
}

// Create booking
export async function createBooking(booking: CreateBooking): Promise<Booking> {
  const csrfToken = await getCsrfToken();

  const response = await fetch(`${API_URL}/api/Booking`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-CSRF-TOKEN": csrfToken,
    },
    body: JSON.stringify(booking),
  });

  if (response.status === 409) {
    throw new Error("Telk ei ole valitud perioodil saadaval.");
  }

  if (!response.ok) {
    throw new Error("Broneeringu saatmine ebaõnnestus.");
  }

  return response.json();
}

// Get calendar availability
export async function getCalendarAvailability(
  rentalItemId: string,
  startDate: string,
  endDate: string,
): Promise<AvailabilityDay[]> {
  const params = new URLSearchParams({
    rentalItemId,
    startDate,
    endDate,
  });

  const response = await fetch(
    `${API_URL}/api/Booking/calendar?${params.toString()}`,
    {
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error("Kalendri saadavuse laadimine ebaõnnestus.");
  }

  return response.json();
}
// Get public rental item images
export async function getPublicRentalItemImages(
  rentalItemId: string,
): Promise<RentalItemImage[]> {
  const response = await fetch(
    `${API_URL}/api/RentalItem/${rentalItemId}/images`,
    {
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error("Renditoote piltide laadimine ebaõnnestus.");
  }

  return response.json();
}
