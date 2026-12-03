import { getCsrfToken } from "@/lib/api";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export interface AdminUser {
  id: string;
  email: string;
  role: string;
}

// Admin login
export async function login(
  email: string,
  password: string
): Promise<void> {
  const csrfToken = await getCsrfToken();

  const response = await fetch(`${API_URL}/api/Auth/login`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-CSRF-TOKEN": csrfToken,
    },
    body: JSON.stringify({ email, password }),
  });

  if (response.status === 401) {
    throw new Error("Vale e-post või parool või konto on lukustatud.");
  }

  if (response.status === 429) {
    throw new Error("Liiga palju katseid. Proovi hiljem uuesti.");
  }

  if (!response.ok) {
    throw new Error("Sisselogimine ebaõnnestus.");
  }
}

// Get logged-in admin
export async function getCurrentAdmin(): Promise<AdminUser | null> {
  const response = await fetch(`${API_URL}/api/Auth/me`, {
    credentials: "include",
    cache: "no-store",
  });

  if (response.status === 401 || response.status === 403) {
    return null;
  }

  if (!response.ok) {
    throw new Error("Kasutaja tuvastamine ebaõnnestus.");
  }

  return response.json();
}

// Admin logout
export async function logout(): Promise<void> {
  const csrfToken = await getCsrfToken();

  const response = await fetch(`${API_URL}/api/Auth/logout`, {
    method: "POST",
    credentials: "include",
    headers: {
      "X-CSRF-TOKEN": csrfToken,
    },
  });

  if (!response.ok) {
    throw new Error("Väljalogimine ebaõnnestus.");
  }
}