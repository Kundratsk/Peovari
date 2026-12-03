export default function ContactSection() {
  return (
    <section id="contact" className="scroll-mt-24 bg-secondary py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-12 text-center">
          <p className="font-medium uppercase tracking-widest text-primary">
            Kontakt
          </p>

          <h2 className="mt-3 text-4xl font-bold">Võta meiega ühendust</h2>

          <p className="mt-4 text-muted">
            Aitame leida sinu üritusele sobiva lahenduse.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl bg-surface p-8 text-center">
            <h3 className="text-xl font-semibold">Telefon</h3>
            <p className="mt-3 text-muted">+372 5336 6256</p>
          </div>

          <div className="rounded-2xl bg-surface p-8 text-center">
            <h3 className="text-xl font-semibold">E-post</h3>
            <p className="mt-3 text-muted">kundratsk@gmail.com</p>
          </div>

          <div className="rounded-2xl bg-surface p-8 text-center">
            <h3 className="text-xl font-semibold">Teeninduspiirkond</h3>
            <p className="mt-3 text-muted">Harjumaa</p>
          </div>
        </div>
      </div>
    </section>
  );
}
