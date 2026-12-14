/** A short narrated walk-through of Numen, shown under the home page's hero. */
export function DemoVideo() {
  return (
    <section className="container-page pt-24" aria-labelledby="demo-heading">
      <h2 id="demo-heading" className="max-w-2xl text-4xl sm:text-5xl">See every feature in 71 seconds</h2>
      <p className="mt-4 max-w-2xl text-lg text-bone-200">
        A real walk through Numen: the dial, a full reading, compatibility,
        angel numbers and the number pages, each one working.
      </p>
      <div className="frame mt-10 py-8">
        <video
          controls
          playsInline
          preload="none"
          poster="/videos/numen-demo-v2-poster.jpg"
          aria-label="Numen demo video"
          className="aspect-[16/10] w-full bg-ink-950"
        >
          <source src="/videos/numen-demo-v2.mp4" type="video/mp4" />
          <track kind="captions" src="/videos/numen-demo-v2.vtt" srcLang="en" label="English" default />
        </video>
      </div>
    </section>
  );
}
