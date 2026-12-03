"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import Navbar from "@/components/NavBar";
import Footer from "@/components/Footer";

const adminNavigation = [
  { name: "Ülevaade", href: "/admin" },
  { name: "Broneeringud", href: "/admin/broneeringud" },
  { name: "Renditooted", href: "/admin/renditooted" },
  { name: "Kalender", href: "/admin/kalender" },
];

export default function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  const isAdminPage = pathname === "/admin" || pathname.startsWith("/admin/");

  const isLoginPage = pathname === "/admin/login";

  if (!isAdminPage) {
    return (
      <>
        <Navbar />
        {children}
        <Footer />
      </>
    );
  }

  return (
    <>
      <header className="sticky top-0 z-50 bg-primary text-white">
        <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5">
          <Link
            href={isLoginPage ? "/" : "/admin"}
            className="text-2xl font-bold"
          >
            Peovari.
            <span className="ml-2 text-sm font-normal text-white/60">
              Admin
            </span>
          </Link>

          {!isLoginPage && (
            <div className="flex flex-wrap items-center gap-2">
              {adminNavigation.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={pathname === item.href ? "page" : undefined}
                  className={`rounded-lg px-4 py-2 transition ${
                    pathname === item.href
                      ? "bg-white text-primary"
                      : "text-white/80 hover:bg-white/10"
                  }`}
                >
                  {item.name}
                </Link>
              ))}
            </div>
          )}

          <Link
            href="/"
            className="rounded-lg border border-white/30 px-4 py-2 text-sm transition hover:bg-white/10"
          >
            Vaata veebilehte
          </Link>
        </nav>
      </header>

      {children}
    </>
  );
}
