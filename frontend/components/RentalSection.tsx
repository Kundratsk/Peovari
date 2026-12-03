import Link from "next/link";

export default function RentalSection() {
  return (
    <section id="rent" className="scroll-mt-24 py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-12 text-center">
          <p className="font-medium uppercase tracking-widest text-primary">
            Meie rendivarustus
          </p>

          <h2 className="mt-3 text-4xl font-bold">
            Kõik algab heast peokohast
          </h2>

          <p className="mt-4 text-muted">
            Muuda oma väliüritus mugavaks ja meeldejäävaks.
          </p>
        </div>

        <div className="grid items-center gap-12 lg:grid-cols-2">
          {/* Tent image */}
          <div className="flex min-h-[400px] items-center justify-center rounded-3xl bg-secondary">
            <p className="text-muted">Telgi pilt</p>
          </div>

          {/* Tent information */}
          <div>
            <h3 className="text-3xl font-bold">Peotelk</h3>

            <p className="mt-4 text-lg leading-relaxed text-muted">
              Sobib sünnipäevadeks, pulmadeks, aiapidudeks ja teisteks
              väliüritusteks.
            </p>

            <div className="mt-8 grid grid-cols-2 gap-4">
              <div className="rounded-xl border border-border bg-surface p-5">
                <h4 className="font-semibold">Peotelk</h4>
                <p className="mt-1 text-muted">Väliüritusteks</p>
              </div>

              <div className="rounded-xl border border-border bg-surface p-5">
                <h4 className="font-semibold">Lisavarustus</h4>
                <p className="mt-1 text-muted">Lauad 32 inimesele</p>
              </div>
            </div>

            <Link
              href="/broneeri"
              className="mt-8 inline-block rounded-lg bg-primary px-6 py-4 font-medium text-white transition hover:bg-primary-hover"
            >
              Kontrolli saadavust
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
