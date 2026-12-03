import { getCsrfToken } from "@/lib/api";
import type { Booking, BookingStatus } from "@/types/booking";
import type { RentalItem } from "@/types/rentalItem";
import type { RentalItemImage } from "@/types/rentalItem";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export interface RentalItemInput {
  name: string;
  description: string;
  pricePerDay: number;
  additionalDayPrice: number;
  quantity: number;
  isActive: boolean;
}

// Read error message from API
async function getErrorMessage(
  response: Response,
  fallback: string,
): Promise<string> {
  try {
    const data = await response.json();

    if (typeof data.message === "string") {
      return data.message;
    }

    if (data.errors && typeof data.errors === "object") {
      const messages = Object.values(data.errors)
        .flat()
        .filter((message) => typeof message === "string");

      if (messages.length > 0) {
        return messages.join(" ");
      }
    }

    return fallback;
  } catch {
    return fallback;
  }
}

// Get all bookings
export async function getAdminBookings(): Promise<Booking[]> {
  const response = await fetch(`${API_URL}/api/Booking`, {
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(response, "Broneeringute laadimine ebaõnnestus."),
    );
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
    throw new Error(
      await getErrorMessage(response, "Renditoodete laadimine ebaõnnestus."),
    );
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
    throw new Error(
      await getErrorMessage(
        response,
        "Broneeringu staatuse muutmine ebaõnnestus.",
      ),
    );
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
    throw new Error(
      await getErrorMessage(response, "Renditoote loomine ebaõnnestus."),
    );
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
    throw new Error(
      await getErrorMessage(response, "Renditoote muutmine ebaõnnestus."),
    );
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
    throw new Error(
      await getErrorMessage(
        response,
        "Renditoote deaktiveerimine ebaõnnestus.",
      ),
    );
  }
}
// Get rental item images
export async function getRentalItemImages(
  rentalItemId: string,
): Promise<RentalItemImage[]> {
  const response = await fetch(
    `${API_URL}/api/RentalItem/${rentalItemId}/images`,
    {
      credentials: "include",
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(response, "Piltide laadimine ebaõnnestus."),
    );
  }

  return response.json();
}

// Upload rental item image
export async function uploadRentalItemImage(
  rentalItemId: string,
  file: File,
): Promise<RentalItemImage> {
  const csrfToken = await getCsrfToken();

  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(
    `${API_URL}/api/RentalItem/${rentalItemId}/images`,
    {
      method: "POST",
      credentials: "include",
      headers: {
        "X-CSRF-TOKEN": csrfToken,
      },
      body: formData,
    },
  );

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(response, "Pildi üleslaadimine ebaõnnestus."),
    );
  }

  return response.json();
}

// Set primary rental item image
export async function setPrimaryRentalItemImage(
  rentalItemId: string,
  imageId: string,
): Promise<void> {
  const csrfToken = await getCsrfToken();

  const response = await fetch(
    `${API_URL}/api/RentalItem/${rentalItemId}/images/${imageId}/primary`,
    {
      method: "PUT",
      credentials: "include",
      headers: {
        "X-CSRF-TOKEN": csrfToken,
      },
    },
  );

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(response, "Põhipildi määramine ebaõnnestus."),
    );
  }
}

// Delete rental item image
export async function deleteRentalItemImage(
  rentalItemId: string,
  imageId: string,
): Promise<void> {
  const csrfToken = await getCsrfToken();

  const response = await fetch(
    `${API_URL}/api/RentalItem/${rentalItemId}/images/${imageId}`,
    {
      method: "DELETE",
      credentials: "include",
      headers: {
        "X-CSRF-TOKEN": csrfToken,
      },
    },
  );

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(response, "Pildi kustutamine ebaõnnestus."),
    );
  }
}
