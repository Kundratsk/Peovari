import Link from "next/link";

export default function Hero() {
  return (
    <section className="bg-secondary">
      <div className="mx-auto grid min-h-[600px] max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-2">
        <div>
          <p className="mb-4 font-medium uppercase tracking-widest text-primary">
            Peotelkide rent
          </p>

          <h1 className="text-5xl font-bold leading-tight md:text-7xl">
            Sinu pidu,
            <span className="block text-primary">meie vari.</span>
          </h1>

          <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted">
            Loo oma ürituseks mõnus ja hubane keskkond. Peotelk sünnipäevadeks,
            pulmadeks ja teisteks meeldejäävateks sündmusteks.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/broneeri"
              className="rounded-lg bg-primary px-6 py-4 font-medium text-white transition hover:bg-primary-hover"
            >
              Broneeri telk
            </Link>

            <Link
              href="/#rent"
              className="rounded-lg border border-primary px-6 py-4 font-medium text-primary transition hover:bg-white"
            >
              Vaata lähemalt
            </Link>
          </div>
        </div>

        <div className="aspect-[3/2] overflow-hidden rounded-3xl">
          <img
            src="/hero.jpg"
            alt="Peovari peotelk"
            className="h-full w-full object-cover"
            fetchPriority="high"
          />
        </div>
      </div>
    </section>
  );
}
