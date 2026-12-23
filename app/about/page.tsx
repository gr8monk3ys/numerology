import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AlphabetStage } from "@/components/about/AlphabetStage";
import { SectionRow } from "@/components/ui/SectionHeading";
import { PYTHAGOREAN, CHALDEAN } from "@/lib/numerology";

export const metadata: Metadata = pageMetadata("/about");

function LetterTable({ table }: { table: Record<string, number> }) {
  const byNumber: Record<number, string[]> = {};
  for (const [letter, value] of Object.entries(table)) {
    (byNumber[value] ??= []).push(letter);
  }
  return (
    <dl className="mt-6 grid grid-cols-[3rem_1fr] items-baseline gap-y-1">
      {Object.entries(byNumber)
        .sort((a, b) => Number(a[0]) - Number(b[0]))
        .map(([num, letters]) => (
          <div key={num} className="contents">
            <dt className="numeral text-4xl">{num}</dt>
            <dd className="text-xl tracking-[0.35em] text-bone-200">{letters.join("")}</dd>
          </div>
        ))}
    </dl>
  );
}

const CORE = [
  { k: "Life Path", v: "From your birth date; the overarching journey and purpose of your life." },
  { k: "Expression / Destiny", v: "From every letter of your full birth name; your natural talents." },
  { k: "Soul Urge", v: "From the vowels; the secret longing of your heart." },
  { k: "Personality", v: "From the consonants; the face you show the world." },
  { k: "Birthday", v: "The particular gift conferred by the day you were born." },
];

const DEBTS = [
  ["13/4", "asks for disciplined work"],
  ["14/5", "asks for moderation"],
  ["16/7", "asks for humility in love"],
  ["19/1", "asks for balanced independence"],
] as const;

export default function AboutPage() {
  return (
    <>
      <AlphabetStage />

      <div className="container-page grid gap-24 pt-12 lg:gap-36">
        <nav aria-label="On this page" className="index -mb-10 lg:-mb-20">
          {([
            ["#reduction", "Reduction"],
            ["#master-numbers", "Master numbers"],
            ["#karmic", "Karmic debt"],
            ["#systems", "Two systems"],
          ] as const).map(([href, label]) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </nav>

        <section id="reduction" className="grid gap-x-16 gap-y-8 lg:grid-cols-2">
          <div>
            <SectionRow title="Reduction" />
            <p className="mt-6 text-lg text-bone-200">
              Almost every number in numerology is reduced: its digits
              are added together repeatedly until a single digit (1–9) remains.
              The single exception is the{" "}
              <Link href="#master-numbers" className="link">master numbers</Link>.
            </p>
          </div>
          <ol className="grid content-center gap-1 text-2xl lg:text-4xl">
            <li className="font-figures">58</li>
            <li className="font-figures">
              5 + 8 = <span className="text-ember-300">13</span>
              <span className="ml-4 text-lg text-bone-300">karmic 13 seen</span>
            </li>
            <li className="font-figures">1 + 3 = 4</li>
            <li className="flex items-end gap-4">
              <span className="numeral mt-3 text-8xl">4</span>
              <span className="text-lg text-bone-300">written 13/4</span>
            </li>
          </ol>
        </section>

        <section id="master-numbers">
          <SectionRow title="Master numbers" />
          <div className="mt-10 grid items-end gap-x-16 gap-y-8 lg:grid-cols-2">
            <p className="flex gap-8" aria-label="11, 22 and 33">
              {["11", "22", "33"].map((n) => (
                <Link key={n} href={`/numbers/${n}`} className="numeral text-[clamp(5rem,12vw,10rem)] text-ember-300 transition-colors hover:text-bone-50">
                  {n}
                </Link>
              ))}
            </p>
            <p className="text-lg text-bone-200">
              When 11, 22 or 33 appear, they are left un-reduced. These are
              numbers of heightened potential and heightened challenge: the 11
              the intuitive Illuminator, the 22 the Master Builder, the 33 the
              Master Teacher. They carry the promise of their reduced roots
              (2, 4, 6) raised to a higher octave.
            </p>
          </div>
        </section>

        <section id="karmic" className="grid gap-x-16 gap-y-8 lg:grid-cols-2">
          <div>
            <SectionRow title="Karmic debt" />
            <p className="mt-6 text-lg text-bone-200">
              If a core number’s running total lands on 13, 14, 16 or 19 before
              its final reduction, it carries a karmic debt, an
              inherited lesson from past cycles.
            </p>
          </div>
          <dl className="grid content-center gap-y-4">
            {DEBTS.map(([debt, lesson]) => (
              <div key={debt} className="grid grid-cols-[6.5rem_1fr] items-baseline gap-4">
                <dt className="numeral text-4xl text-ember-300">{debt}</dt>
                <dd className="text-lg">{lesson}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="systems">
          <SectionRow title="Two systems, two alphabets" />
          <div className="mt-12 grid gap-x-16 gap-y-14 md:grid-cols-2">
            <div>
              <h3 className="text-3xl">Pythagorean</h3>
              <p className="mt-3 text-bone-200">
                The modern Western system. Letters A–Z map to 1–9 in order,
                cycling three times. It is the default for the core chart.
              </p>
              <LetterTable table={PYTHAGOREAN} />
            </div>
            <div>
              <h3 className="text-3xl">Chaldean</h3>
              <p className="mt-3 text-bone-200">
                The older Babylonian system. Letters map to 1–8 by sound;
                the number 9 is held sacred and never assigned. Its
                compound numbers carry their own layered meanings.
              </p>
              <LetterTable table={CHALDEAN} />
            </div>
          </div>
        </section>

        <section>
          <SectionRow title="The core numbers" />
          <dl className="mt-10 grid gap-y-6">
            {CORE.map((c) => (
              <div key={c.k} className="grid gap-x-10 sm:grid-cols-[16rem_1fr]">
                <dt className="text-xl font-semibold text-bone-50">{c.k}</dt>
                <dd className="text-lg text-bone-200">{c.v}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="flex flex-col items-start gap-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2>Ready to see yours?</h2>
            <p className="mt-5 text-lg text-bone-200">A complete chart, every reduction shown, computed locally.</p>
            <p className="mt-2 text-bone-300">Offered for reflection, inspiration and entertainment.</p>
          </div>
          <Link href="/reading" className="btn btn-primary shrink-0">
            Cast my reading
            <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      </div>
    </>
  );
}
