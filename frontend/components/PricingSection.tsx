import Link from "next/link";

export default function PricingSection() {
  return (
    <section id="pricing" className="scroll-mt-24 bg-secondary py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-12 text-center">
          <p className="font-medium uppercase tracking-widest text-primary">
            Hinnakiri
          </p>

          <h2 className="mt-3 text-4xl font-bold">Leia sobiv rendilahendus</h2>

          <p className="mt-4 text-muted">Planeeri oma üritus juba täna.</p>
        </div>

        <div className="mx-auto max-w-lg rounded-3xl border border-border bg-surface p-8 shadow-sm">
          <h3 className="text-2xl font-bold">Peotelgi rent</h3>

          <p className="mt-4 text-4xl font-bold text-primary">Küsi pakkumist</p>

          <p className="mt-2 text-muted">Hind sõltub rendiperioodist.</p>

          <ul className="my-8 space-y-4">
            <li>✓ Peotelk väliüritusteks</li>
            <li>✓ Paindlik rendiperiood</li>
            <li>✓ Lisavarustuse võimalus</li>
          </ul>

          <Link
            href="/broneeri"
            className="block rounded-lg bg-primary px-6 py-4 text-center font-medium text-white transition hover:bg-primary-hover"
          >
            Broneeri telk
          </Link>
        </div>
      </div>
    </section>
  );
}
