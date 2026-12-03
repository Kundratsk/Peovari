"use client";

import Link from "next/link";
import { useState } from "react";

const navigation = [
  { name: "Avaleht", href: "/" },
  { name: "Telgirent", href: "/#rent" },
  { name: "Hinnakiri", href: "/#pricing" },
  { name: "Galerii", href: "/#gallery" },
  { name: "Kontakt", href: "/#contact" },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        {/* Logo */}
        <Link
          href="/"
          className="text-2xl font-bold tracking-tight text-primary"
          onClick={() => setIsOpen(false)}
        >
          Peovari.
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-8 lg:flex">
          {navigation.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className="transition hover:text-primary"
            >
              {item.name}
            </Link>
          ))}
        </div>

        {/* Desktop booking button */}
        <Link
          href="/broneeri"
          className="hidden rounded-lg bg-primary px-5 py-3 font-medium text-white transition hover:bg-primary-hover lg:block"
        >
          Broneeri telk
        </Link>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Sulge menüü" : "Ava menüü"}
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
          className="text-3xl text-primary lg:hidden"
        >
          {isOpen ? "✕" : "☰"}
        </button>
      </nav>

      {/* Mobile navigation */}
      {isOpen && (
        <div
          id="mobile-menu"
          className="border-t border-border px-6 pb-6 pt-4 lg:hidden"
        >
          <div className="flex flex-col gap-5">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className="font-medium transition hover:text-primary"
              >
                {item.name}
              </Link>
            ))}

            <Link
              href="/broneeri"
              onClick={() => setIsOpen(false)}
              className="rounded-lg bg-primary px-5 py-3 text-center font-medium text-white"
            >
              Broneeri telk
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
