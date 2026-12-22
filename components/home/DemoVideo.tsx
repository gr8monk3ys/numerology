/** A short narrated walk-through of Numen, shown under the home page's hero. */
export function DemoVideo() {
  return (
    <section className="container-page pt-24 lg:pt-36" aria-labelledby="demo-heading">
      <h2 id="demo-heading" className="max-w-[14ch]">See Numen in 35 seconds</h2>
      <p className="mt-6 max-w-2xl text-lg text-bone-200">
        A name and a birth date become six core numbers, and the full reading
        adds tarot birth cards, karmic debts, life cycles and angel numbers.
      </p>
      <div className="mt-10">
        <video
          src="/videos/numen-demo.mp4"
          controls
          playsInline
          preload="metadata"
          aria-label="Numen demo video"
          className="aspect-video w-full bg-night-950"
        />
      </div>
    </section>
  );
}
