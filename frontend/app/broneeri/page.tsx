import BookingForm from "@/components/BookingForm";

export default function BookingPage() {
  return (
    <main className="min-h-screen py-16">
      <div className="mx-auto max-w-5xl px-6">
        <div className="mb-12 text-center">
          <p className="font-medium uppercase tracking-widest text-primary">
            Broneerimine
          </p>

          <h1 className="mt-3 text-5xl font-bold">Broneeri oma peotelk</h1>

          <p className="mt-4 text-muted">
            Vali sobiv rendiperiood ja saada broneerimistaotlus.
          </p>
        </div>

        <div className="rounded-3xl border border-border bg-surface p-8">
          <BookingForm />
        </div>
      </div>
    </main>
  );
}
