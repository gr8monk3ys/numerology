"use client";

import type { BirthDate, PersonalCycles, CyclePeriod } from "@/lib/numerology";
import { Words } from "@/components/ui/Chip";
import { SectionRow } from "@/components/ui/SectionHeading";
import { Seasons } from "@/components/reading/Seasons";
import { PersonalNow } from "@/components/forecast/PersonalNow";
import {
  personalYearMeanings,
  pinnacleMeanings,
  challengeMeanings,
  pick,
} from "@/lib/content";

export interface ForecastState {
  birth: BirthDate;
  personal: PersonalCycles;
  pinnacles: CyclePeriod[];
  challenges: CyclePeriod[];
  age: number;
  /** The calendar year the forecast was made in. */
  year: number;
}

/**
 * The forecast once computed. Split from the form and loaded on demand, since
 * it is the only part that needs the meaning datasets (bundle-dynamic-imports).
 */
export function ForecastResults({ state }: { state: ForecastState }) {
  const py = pick(personalYearMeanings, state.personal.year.value);

  return (
    <div className="container-page grid gap-24 pt-12 lg:gap-36">
      <section>
        <SectionRow title="Personal cycles" meta={`Age ${state.age}`} />
        <div className="grid gap-x-16 gap-y-12 lg:grid-cols-2">
          <PersonalNow personal={state.personal} />
          {py && (
            <div className="lg:mt-10">
              <h3 className="text-2xl lg:text-3xl">A year of {py.theme.toLowerCase()}</h3>
              <p className="mt-3 text-lg">{py.summary}</p>
              <p className="mt-3 text-bone-200">
                <strong className="font-semibold text-gold-200">Guidance.</strong> {py.advice}
              </p>
              <Words items={py.keywords} className="mt-4" />
            </div>
          )}
        </div>
      </section>

      <section>
        <SectionRow title="Pinnacles and challenges" meta="Lifetime" />
        <div className="mt-12">
          <Seasons
            pinnacles={state.pinnacles}
            challenges={state.challenges}
            age={state.age}
            pinnacleText={(v) => pick(pinnacleMeanings, v)?.summary}
            challengeText={(v) => pick(challengeMeanings, v)?.summary}
          />
        </div>
      </section>
    </div>
  );
}
