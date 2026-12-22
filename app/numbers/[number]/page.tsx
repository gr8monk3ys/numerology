import type { Metadata } from "next";
import { seo } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { numberClock } from "@/lib/clock/state";
import { multiplesOf } from "@/lib/clock/geometry";
import { Stage } from "@/components/clock/Stage";
import { Words } from "@/components/ui/Chip";
import { Facts } from "@/components/ui/Facts";
import { Traits } from "@/components/ui/Traits";
import { SectionRow } from "@/components/ui/SectionHeading";
import { AdSlot } from "@/components/AdSense";
import { AD_SLOTS } from "@/lib/adsense";
import { MeaningBlock } from "@/components/numbers/MeaningBlock";
import {
  lifePathMeanings,
  expressionMeanings,
  soulUrgeMeanings,
  personalityMeanings,
  correspondences,
  masterMeanings,
  CORE_NUMBER_KEYS,
  pick,
} from "@/lib/content";

export function generateStaticParams() {
  return CORE_NUMBER_KEYS.map((number) => ({ number }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ number: string }>;
}): Promise<Metadata> {
  const { number } = await params;
  const m = pick(lifePathMeanings, number);
  return seo(`/numbers/${number}`, `${m ? `${number} · ${m.title}` : `Number ${number}`} · Numen`, m?.summary);
}

export default async function NumberDetailPage({
  params,
}: {
  params: Promise<{ number: string }>;
}) {
  const { number } = await params;
  if (!(CORE_NUMBER_KEYS as readonly string[]).includes(number)) {
    notFound();
  }

  const isMaster = number === "11" || number === "22" || number === "33";
  const primary = pick(lifePathMeanings, number);
  const corr = pick(correspondences, number);
  const master = isMaster ? pick(masterMeanings, number) : undefined;

  const i = CORE_NUMBER_KEYS.indexOf(number as (typeof CORE_NUMBER_KEYS)[number]);
  const prev = i > 0 ? CORE_NUMBER_KEYS[i - 1] : null;
  const next = i < CORE_NUMBER_KEYS.length - 1 ? CORE_NUMBER_KEYS[i + 1] : null;

  const star = multiplesOf(Number(number));

  return (
    <>
      <Stage
        title={primary?.title ?? `Number ${number}`}
        lead={primary?.summary}
        clock={numberClock(Number(number))}
        under={
          <p className="text-bone-200">
            {star.length > 1
              ? `The star of ${number}: its multiples, reduced, pass ${star.join(", ")}.`
              : `Every multiple of ${number} reduces to 9, so it never leaves its hour.`}
          </p>
        }
      >
        <p className="text-lg">
          Number {number}
          {isMaster && <span className="text-ember-300">, a master number</span>}
        </p>
        {primary && <Words items={primary.keywords} className="mt-1" />}
        <nav aria-label="Other numbers" className="mt-7 flex flex-wrap items-center gap-3">
          {prev && (
            <Link href={`/numbers/${prev}`} className="btn btn-secondary" aria-label={`Number ${prev}`}>
              <ArrowLeft className="h-4 w-4" /> {prev}
            </Link>
          )}
          {next && (
            <Link href={`/numbers/${next}`} className="btn btn-secondary" aria-label={`Number ${next}`}>
              {next} <ArrowRight className="h-4 w-4" />
            </Link>
          )}
          <Link href="/numbers" className="link ml-2 py-2">
            All numbers
          </Link>
        </nav>
      </Stage>

      <div className="container-page grid gap-24 pt-12 lg:gap-36">
        {/* Master deep dive */}
        {master && (
          <section className="grid gap-x-14 gap-y-8 lg:grid-cols-[minmax(14rem,1fr)_2.4fr]">
            <h2 className="text-4xl lg:text-5xl">As a master number</h2>
            <div className="grid gap-8">
              <p className="whitespace-pre-line text-lg">{master.detailed}</p>
              <Traits strengths={master.gifts} challenges={master.challenges} strengthsLabel="Gifts" heading="h3" />
            </div>
          </section>
        )}

        {/* Meanings across contexts */}
        <section>
          <SectionRow title="In each position" meta="4 contexts" />
          <div className="mt-14 grid gap-20">
            <MeaningBlock context="Life Path" meaning={pick(lifePathMeanings, number)} />
            <MeaningBlock context="Expression" meaning={pick(expressionMeanings, number)} />
            <MeaningBlock context="Soul Urge" meaning={pick(soulUrgeMeanings, number)} />
            <MeaningBlock context="Personality" meaning={pick(personalityMeanings, number)} />
          </div>
        </section>

        {/* Correspondences */}
        {corr && (
          <section>
            <SectionRow title="Correspondences" />
            <Facts
              className="mt-12"
              items={[
                ["Tarot", corr.tarot],
                ["Ruling planet", corr.rulingPlanet],
                ["Zodiac", corr.zodiac],
                ["Element", corr.element],
                ["Chakra", corr.chakra],
                ["Day of week", corr.dayOfWeek],
                ["Colors", corr.colors?.join(", ")],
                ["Gemstones", corr.gemstones?.join(", ")],
                ["Metal", corr.metal],
                ["Musical note", corr.musicalNote],
              ]}
            />
          </section>
        )}

        <AdSlot slot={AD_SLOTS.content} />

        <section className="flex flex-col items-start gap-8 sm:flex-row sm:items-end sm:justify-between">
          <h2>Find your own numbers</h2>
          <Link href="/reading" className="btn btn-primary shrink-0">
            Cast my reading
            <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      </div>
    </>
  );
}
