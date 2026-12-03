export default function GallerySection() {
  return (
    <section id="gallery" className="scroll-mt-24 py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-12 text-center">
          <p className="font-medium uppercase tracking-widest text-primary">
            Galerii
          </p>

          <h2 className="mt-3 text-4xl font-bold">Hetked meie telgi all</h2>

          <p className="mt-4 text-muted">
            Inspiratsiooni sinu järgmiseks ürituseks.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((image) => (
            <div
              key={image}
              className="flex aspect-[4/3] items-center justify-center rounded-2xl bg-secondary"
            >
              <p className="text-muted">Pilt {image}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
