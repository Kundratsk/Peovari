import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-primary text-white">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid gap-10 md:grid-cols-3">
          {/* Brand */}
          <div>
            <Link href="/" className="text-3xl font-bold">
              Peovari.
            </Link>

            <p className="mt-4 text-white/70">
              Sinu pidu, meie vari. Peotelkide rent meeldejäävateks üritusteks.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="mb-4 text-lg font-semibold">Navigatsioon</h3>

            <div className="flex flex-col gap-3 text-white/70">
              <Link href="/">Avaleht</Link>
              <Link href="/#rent">Telgirent</Link>
              <Link href="/#pricing">Hinnakiri</Link>
              <Link href="/#gallery">Galerii</Link>
              <Link href="/#contact">Kontakt</Link>
            </div>
          </div>

          {/* Booking */}
          <div>
            <h3 className="mb-4 text-lg font-semibold">Planeerid üritust?</h3>

            <Link
              href="/broneeri"
              className="inline-block rounded-lg bg-white px-6 py-3 font-medium text-primary transition hover:bg-secondary"
            >
              Broneeri telk
            </Link>
          </div>
        </div>

        <div className="mt-12 border-t border-white/20 pt-6 text-sm text-white/60">
          © 2026 Peovari. Kõik õigused kaitstud.
        </div>
      </div>
    </footer>
  );
}
