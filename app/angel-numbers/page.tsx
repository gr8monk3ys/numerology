import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { AngelLookup } from "@/components/angel/AngelLookup";
import { Figure } from "@/components/clock/Figure";
import { SectionRow } from "@/components/ui/SectionHeading";
import { digitsFigure } from "@/lib/clock/geometry";
import { angelNumbers } from "@/lib/content";

export const metadata: Metadata = pageMetadata("/angel-numbers");

export default function AngelNumbersPage() {
  return (
    <>
      <AngelLookup />

      <section className="container-page pt-24 lg:pt-36">
        <SectionRow title="The library" meta={`${angelNumbers.length} sequences`} />
        <ul className="mt-14 grid gap-x-14 gap-y-20 sm:grid-cols-2 lg:grid-cols-3">
          {angelNumbers.map((a) => (
            <li key={a.number}>
              <div className="flex items-end justify-between gap-4">
                <span className="numeral text-7xl">{a.number}</span>
                <Figure threads={[{ points: digitsFigure(a.number.split("").map(Number)), tone: "leaf" }]} className="w-24 shrink-0" />
              </div>
              <h3 className="mt-5 text-2xl">{a.title}</h3>
              <p className="mt-2 text-bone-200">{a.meaning}</p>
              <dl className="mt-4 grid gap-2 text-bone-300">
                <div>
                  <dt className="inline font-semibold text-bone-100">Love: </dt>
                  <dd className="inline">{a.love}</dd>
                </div>
                <div>
                  <dt className="inline font-semibold text-bone-100">Career: </dt>
                  <dd className="inline">{a.career}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
