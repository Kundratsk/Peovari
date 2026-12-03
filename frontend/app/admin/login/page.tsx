"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { login } from "@/lib/auth";

export default function AdminLoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");

    try {
      await login(email.trim(), password);

      router.replace("/admin");
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Sisselogimine ebaõnnestus.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex flex-1 items-center justify-center px-6 py-24">
      <div className="w-full max-w-md rounded-3xl border border-border bg-surface p-8 shadow-sm">
        <div className="mb-8 text-center">
          <p className="text-sm font-medium uppercase tracking-widest text-primary">
            Peovari Admin
          </p>

          <h1 className="mt-3 text-3xl font-bold">Logi sisse</h1>

          <p className="mt-3 text-muted">
            Halda oma rendivarustust ja broneeringuid.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="email" className="mb-2 block font-medium">
              E-post
            </label>

            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Sinu e-posti aadress"
              autoComplete="username"
              required
              disabled={loading}
              className="w-full rounded-xl border border-border bg-background p-4"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-2 block font-medium">
              Parool
            </label>

            <input
              id="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Sinu parool"
              autoComplete="current-password"
              required
              disabled={loading}
              className="w-full rounded-xl border border-border bg-background p-4"
            />

            <label className="mt-3 flex items-center gap-2 text-sm text-muted">
              <input
                type="checkbox"
                checked={showPassword}
                onChange={(e) => setShowPassword(e.target.checked)}
              />
              Näita parooli
            </label>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl bg-red-50 p-4 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-primary px-6 py-4 font-medium text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Login sisse..." : "Logi sisse"}
          </button>
        </form>
      </div>
    </main>
  );
}
