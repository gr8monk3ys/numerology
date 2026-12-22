import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HomeWatch } from "@/components/home/HomeWatch";
import { DemoVideo } from "@/components/home/DemoVideo";
import { Figure } from "@/components/clock/Figure";
import { AdSlot } from "@/components/AdSense";
import { AD_SLOTS } from "@/lib/adsense";
import { starFigure } from "@/lib/clock/geometry";
import { buildReading, classifyLetters } from "@/lib/numerology";
import { CORE_NUMBER_KEYS, lifePathMeanings, pick } from "@/lib/content";
import { pageMetadata, siteJsonLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("/");

const BEYOND = [
  { title: "Tarot birth card", desc: "The Major Arcana card that carries the theme of your whole life.", href: "/reading" },
  { title: "Sun and Chinese zodiac", desc: "Your astrological signs, read in harmony with your numbers.", href: "/reading" },
  { title: "Karmic debt and lessons", desc: "The debts 13, 14, 16 and 19, and the numbers missing from your name.", href: "/reading" },
  { title: "Pinnacles and cycles", desc: "The nine-year wheel you are on now, and the four great seasons of a life.", href: "/forecast" },
  { title: "Compatibility", desc: "Two Life Paths laid over each other, and how well they sit.", href: "/compatibility" },
  { title: "Angel numbers", desc: "What 111, 222 and 1234 trace when you keep seeing them.", href: "/angel-numbers" },
];

const SAMPLE = buildReading({
  fullName: "Ada Augusta Byron",
  birth: { year: 1815, month: 12, day: 10 },
  today: { year: 2026, month: 1, day: 1 },
});

const SAMPLE_WORDS = SAMPLE.name.all.map((word) => classifyLetters(word));
const EXPRESSION = SAMPLE.core.expression;

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd()) }} />
      <HomeWatch sample={SAMPLE} />

      {/* One sum, worked in full */}
      <section className="container-page pt-10 lg:pt-16">
        <h2 className="max-w-[16ch]">Ancient arithmetic, shown in full</h2>
        <p className="mt-6 max-w-2xl text-lg text-bone-200 lg:text-xl">
          Every letter has a digit. Here is the Expression number of Ada
          Augusta Byron, exactly as Numen works it: letters to digits, digits
          to a total, the total reduced to a single figure.
        </p>
        <div className="letters mt-12">
          {SAMPLE_WORDS.map((letters, w) => (
            <div key={w} className="flex">
              {letters.map((l, i) => (
                <div key={i} className="letters-one">
                  <span className="font-display">{i ? l.letter.toLowerCase() : l.letter}</span>
                  <span className="font-figures">{l.value}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="mt-10 font-figures text-xl text-bone-200 lg:text-2xl">
          <p className="max-w-none">
            {SAMPLE_WORDS.map((letters) => letters.map((l) => l.value).join(" + ")).join(" + ")} = {EXPRESSION.total}
          </p>
          {EXPRESSION.steps.slice(1).map((next, i) => (
            <p key={next} className="mt-1">
              {String(EXPRESSION.steps[i]).split("").join(" + ")} ={" "}
              <span className={next === EXPRESSION.value ? "text-gold-200" : undefined}>{next}</span>
            </p>
          ))}
        </div>
        <p className="mt-6 text-bone-300">
          Master numbers 11, 22 and 33 are kept and not reduced further.{" "}
          <Link href="/about" className="link">Read the whole method</Link>
        </p>
      </section>

      <div className="container-page">
        <AdSlot slot={AD_SLOTS.content} className="mt-20" />
      </div>

      {/* The twelve numbers, each as the star its multiples draw */}
      <section className="container-page pt-24 lg:pt-36">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
          <h2>Twelve archetypes</h2>
          <p className="max-w-md text-bone-200">
            Multiply a number, reduce each answer, and join the hours it lands
            on. Every number draws its own star.{" "}
            <Link href="/numbers" className="link">All meanings</Link>
          </p>
        </div>
        <ul className="stars mt-12">
          {CORE_NUMBER_KEYS.map((key) => (
            <li key={key}>
              <Link href={`/numbers/${key}`} className="star">
                <Figure threads={[{ points: starFigure(Number(key)), tone: Number(key) > 9 ? "ember" : "leaf" }]} />
                <span className="star-value">{key}</span>
                <span className="star-name">{pick(lifePathMeanings, key)?.title?.replace(/^The /, "") ?? key}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Beyond the six rings */}
      <section className="container-page pt-24 lg:pt-36">
        <h2>Beyond the six rings</h2>
        <ul className="mt-10 grid gap-x-16 sm:grid-cols-2">
          {BEYOND.map(({ title, desc, href }) => (
            <li key={title}>
              <Link href={href} className="group block py-5">
                <span className="text-2xl font-semibold text-bone-50 transition-colors group-hover:text-gold-200 lg:text-3xl">{title}</span>
                <span className="mt-1 block max-w-md text-bone-300">{desc}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <DemoVideo />

      {/* Close */}
      <section className="container-page flex flex-col items-start gap-8 pt-24 lg:flex-row lg:items-end lg:justify-between lg:pt-36">
        <div>
          <h2 className="max-w-[14ch]">Your chart is waiting to be read</h2>
          <p className="mt-6 max-w-xl text-lg text-bone-200 lg:text-xl">
            It takes less than a minute. See the numbers that have been with
            you since the moment you were named.
          </p>
        </div>
        <Link href="/reading" className="btn btn-primary shrink-0">
          Begin your reading
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
    </>
  );
}
