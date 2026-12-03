import type { RentalItem } from "@/types/rentalItem";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function getRentalItems(): Promise<RentalItem[]> {
  const response = await fetch(`${API_URL}/api/RentalItem`, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Renditoodete laadimine ebaõnnestus.");
  }

  return response.json();
}

export async function getRentalItemById(id: string): Promise<RentalItem> {
  const response = await fetch(`${API_URL}/api/RentalItem/${id}`, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Renditoote laadimine ebaõnnestus.");
  }

  return response.json();
}
