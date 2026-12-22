"use client";

import clsx from "clsx";
import Link from "next/link";
import type { CompatibilityResult } from "@/lib/numerology";
import { starFigure } from "@/lib/clock/geometry";
import { Figure } from "@/components/clock/Figure";
import { SectionRow } from "@/components/ui/SectionHeading";
import { compatibilityProfiles, lifePathMeanings, pick } from "@/lib/content";

export interface Outcome {
  result: CompatibilityResult;
  aLabel: string;
  bLabel: string;
}

/**
 * The comparison once computed. Split from the form and loaded on demand: it
 * is the only part that reads the profile and meaning datasets
 * (bundle-dynamic-imports).
 */
export function CompatibilityReport({ outcome }: { outcome: Outcome }) {
  const { result, aLabel, bLabel } = outcome;
  const people = [
    { path: result.a, label: aLabel, tone: "leaf" as const },
    { path: result.b, label: bLabel, tone: "ember" as const },
  ];

  return (
    <div className="container-page grid gap-24 pt-12 lg:gap-36">
      <section>
        <div className="flex flex-wrap items-end gap-x-12 gap-y-8">
          <p className="numeral numeral-huge">
            {result.score}
            <span className="text-[0.3em] text-day-400">%</span>
          </p>
          <div>
            <p className="label">Harmony between {aLabel} and {bLabel}</p>
            <h2>{result.headline}</h2>
          </div>
        </div>
        <div className="meter mt-12" aria-hidden="true">
          <span style={{ transform: `scaleX(${result.score / 100})` }} />
        </div>
        <div className="mt-2 flex justify-between text-bone-300" aria-hidden="true">
          <span>0</span>
          <span>50</span>
          <span>100</span>
        </div>
      </section>

      <section>
        <SectionRow title="Each life path" />
        <div className="mt-12 grid gap-x-16 gap-y-20 md:grid-cols-2">
          {people.map(({ path, label, tone }, i) => {
            const profile = pick(compatibilityProfiles, path);
            return (
              <div key={`${label}-${i}`}>
                <div className="flex items-end gap-6">
                  <Figure threads={[{ points: starFigure(path), tone }]} className="w-32 shrink-0 sm:w-40" />
                  <div className="min-w-0">
                    <span className={clsx("numeral block text-8xl", tone === "ember" && "text-ember-300")}>{path}</span>
                    <p className="label mt-3 truncate">{label}</p>
                  </div>
                </div>
                <h3 className="mt-5 text-2xl lg:text-3xl">{pick(lifePathMeanings, path)?.title}</h3>
                {profile?.summary && <p className="mt-3 text-bone-200">{profile.summary}</p>}
                {profile && (
                  <dl className="mt-6 grid grid-cols-[auto_1fr] items-baseline gap-x-6 gap-y-2">
                    <MatchRow label="Best" items={profile.bestMatches} strong />
                    <MatchRow label="Good" items={profile.goodMatches} />
                    <MatchRow label="Growth" items={profile.challengingMatches} />
                  </dl>
                )}
                {profile?.advice && (
                  <p className="mt-6">
                    <strong className="font-semibold text-gold-200">Advice.</strong> {profile.advice}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function MatchRow({ label, items, strong }: { label: string; items?: string[]; strong?: boolean }) {
  if (!items?.length) return null;
  return (
    <>
      <dt className="text-bone-300">{label}</dt>
      <dd className="flex flex-wrap gap-x-5">
        {items.map((n) => (
          <Link key={n} href={`/numbers/${n}`} className={clsx("numeral py-1 text-3xl hover:text-gold-200", strong && "text-gold-200")}>
            {n}
          </Link>
        ))}
      </dd>
    </>
  );
}
