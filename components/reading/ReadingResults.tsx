"use client";

import { useMemo, useState } from "react";
import type { Reading } from "@/lib/numerology";
import { ageOn, calendarDate } from "@/lib/reading-input";
import { alphabetClock, coreRings, nameClock, readingClock, yearClock, type ClockState } from "@/lib/clock/state";
import { digitsFigure } from "@/lib/clock/geometry";
import { ClockFollow } from "@/components/clock/ClockFollow";
import { NumberOrb } from "@/components/ui/NumberOrb";
import { AdSlot } from "@/components/AdSense";
import { AD_SLOTS } from "@/lib/adsense";
import { Chip, Words } from "@/components/ui/Chip";
import { Facts } from "@/components/ui/Facts";
import { SectionRow } from "@/components/ui/SectionHeading";
import { NumberCard } from "@/components/reading/NumberCard";
import { CosmicProfile } from "@/components/reading/CosmicProfile";
import { PersonalNow } from "@/components/forecast/PersonalNow";
import { Seasons } from "@/components/reading/Seasons";
import { InclusionTable } from "@/components/reading/InclusionTable";
import {
  lifePathMeanings,
  expressionMeanings,
  soulUrgeMeanings,
  personalityMeanings,
  birthdayMeanings,
  personalYearMeanings,
  correspondences,
  karmicDebtMeanings,
  pinnacleMeanings,
  challengeMeanings,
  pick,
} from "@/lib/content";

// Intl, not a hand-kept month table. UTC on both sides so the calendar date
// the visitor typed is the one printed, whatever their time zone.
const BIRTH_DATE = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

const SECTIONS = [
  ["core", "Core numbers"],
  ["karmic", "Karmic signature"],
  ["letters", "Letters"],
  ["chaldean", "Chaldean"],
  ["correspondences", "Correspondences"],
  ["tarot", "Tarot"],
  ["stars", "Zodiac"],
  ["planes", "Planes"],
  ["cycles", "Life cycles"],
  ["bridges", "Bridges"],
  ["fortunate", "Fortunate signs"],
  ["forecast", "Forecast"],
] as const;

function Index({ current }: { current: string | null }) {
  return (
    <nav aria-label="Parts of your reading" className="index">
      {SECTIONS.map(([id, label]) => (
        <a key={id} href={`#${id}`} aria-current={current === id ? "true" : undefined}>
          {label}
        </a>
      ))}
    </nav>
  );
}

export function ReadingResults({ reading }: { reading: Reading }) {
  const { core, advanced, forecast, chaldean, name, birth } = reading;
  const lifePathMeaning = pick(lifePathMeanings, core.lifePath.value);
  const corr = pick(correspondences, core.lifePath.value);
  const py = pick(personalYearMeanings, forecast.personal.year.value);
  const bday = pick(birthdayMeanings, birth.day);
  const [today] = useState(() => calendarDate());
  const age = ageOn(birth, today);
  const rings = useMemo(() => coreRings(reading), [reading]);
  const states = useMemo(() => {
    const whole = name.all.join(" ");
    const all: Record<string, ClockState> = {
      name: nameClock(whole),
      chaldean: alphabetClock("chaldean", whole),
      forecast: yearClock(forecast.personal, today.year),
    };
    rings.forEach((_, i) => (all[`ring-${i}`] = readingClock(rings, i)));
    return all;
  }, [rings, name, forecast, today]);

  const meanings = [
    lifePathMeaning,
    pick(expressionMeanings, core.expression.value),
    pick(soulUrgeMeanings, core.soulUrge.value),
    pick(personalityMeanings, core.personality.value),
    undefined,
    pick(lifePathMeanings, core.maturity.value),
  ];

  return (
    <div id="reading" className="result container-page">
      <div className="result-body">
        <header data-clock="ring-0">
          <p className="text-lg text-bone-200">
            {name.all.map((w) => w.charAt(0) + w.slice(1).toLowerCase()).join(" ")},{" "}
            {BIRTH_DATE.format(Date.UTC(birth.year, birth.month - 1, birth.day))}
          </p>
          <div className="mt-8 flex flex-wrap items-end gap-x-10 gap-y-6">
            <span aria-hidden="true" className={`numeral numeral-huge ${core.lifePath.isMaster || core.lifePath.karmicDebt ? "text-ember-300" : ""}`}>
              {core.lifePath.value}
            </span>
            <div>
              <p className="label">Life Path {core.lifePath.value}</p>
              {/* h2: the page's h1 is "Cast your numerology reading" above. */}
              <h2>{lifePathMeaning?.title ?? `Life Path ${core.lifePath.value}`}</h2>
            </div>
          </div>
          {lifePathMeaning?.summary && <p className="mt-10 max-w-2xl text-xl text-bone-50 lg:text-2xl">{lifePathMeaning.summary}</p>}
          {lifePathMeaning && <Words items={lifePathMeaning.keywords} className="mt-6" />}
          <div className="mt-10 lg:hidden">
            <Index current={null} />
          </div>
        </header>

        <section id="core">
          <SectionRow title="Core numbers" meta="Pythagorean" />
          <div className="mt-12 grid gap-16 lg:gap-24">
            {rings.map((r, i) => (
              <NumberCard
                key={r.label}
                label={i === 1 ? "Expression / Destiny" : r.label}
                insight={r.insight}
                source={r.source}
                working={r.working}
                figure={r.figure}
                meaning={i === 0 && lifePathMeaning ? { ...lifePathMeaning, summary: "" } : meanings[i]}
                title={bday?.title}
                open={i === 0}
                clock={`ring-${i}`}
              >
                {i === 4 && bday && (
                  <>
                    <p className="mt-5 text-lg text-bone-50">{bday.summary}</p>
                    <p className="label mt-4">Born on the {birth.day}{ordinal(birth.day)}</p>
                    <Words items={bday.traits} />
                  </>
                )}
              </NumberCard>
            ))}
            <NumberCard
              label="Balance"
              insight={core.balance}
              source="How you steady yourself, summed from your initials."
              working={[core.balance.steps.join(" → ")]}
              figure={digitsFigure([core.balance.value])}
              title="How you steady yourself"
              clock="name"
            />
          </div>
        </section>

        <AdSlot slot={AD_SLOTS.reading} />

        <section id="karmic" data-clock="name">
          <SectionRow title="Karmic signature" meta={`${advanced.karmicDebts.length} debt${advanced.karmicDebts.length === 1 ? "" : "s"}`} />
          {advanced.karmicDebts.length > 0 ? (
            <div className="mt-12 grid gap-12">
              {advanced.karmicDebts.map((hit) => {
                const km = pick(karmicDebtMeanings, hit.debt);
                return (
                  <div key={hit.source + hit.debt} className="grid gap-x-8 gap-y-4 sm:grid-cols-[8rem_1fr]">
                    <span className="numeral text-8xl text-ember-300">{hit.debt}</span>
                    <div>
                      <p className="label">
                        {hit.source}, karmic debt {hit.debt}
                      </p>
                      <h3 className="text-2xl lg:text-3xl">{km?.title ?? `Karmic Debt ${hit.debt}`}</h3>
                      {km?.summary && <p className="mt-3 text-bone-200">{km.summary}</p>}
                      {km?.lesson && (
                        <p className="mt-3">
                          <strong className="font-semibold text-gold-200">The lesson.</strong> {km.lesson}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="mt-8 text-lg text-bone-200">
              No karmic debt numbers (13, 14, 16, 19) appear in your core chart. A
              lighter ledger to work with in this lifetime.
            </p>
          )}

          <div className="mt-16">
            <InclusionTable counts={advanced.letterCounts} passion={advanced.hiddenPassion} />
          </div>
          <div className="mt-12 grid gap-x-10 gap-y-9 sm:grid-cols-3">
            <div>
              <h3 className="text-xl">Karmic lessons</h3>
              <p className="mt-1 text-bone-300">Numbers absent from your name. Energies to consciously develop.</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {advanced.karmicLessons.length ? (
                  advanced.karmicLessons.map((n) => <NumberOrb key={n} value={n} size="sm" />)
                ) : (
                  <span className="text-sage-400">None. All nine are present.</span>
                )}
              </div>
            </div>
            <div>
              <h3 className="text-xl">Hidden passion</h3>
              <p className="mt-1 text-bone-300">The number appearing most in your name. Your instinctive talent.</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {advanced.hiddenPassion.map((n) => <NumberOrb key={n} value={n} size="sm" />)}
              </div>
            </div>
            <div>
              <h3 className="text-xl">Subconscious self</h3>
              <p className="mt-1 text-bone-300">Your capacity to respond well under pressure.</p>
              <div className="mt-4">
                <NumberOrb value={advanced.subconsciousSelf} size="sm" />
              </div>
            </div>
          </div>
        </section>

        <section id="letters" data-clock="name">
          <SectionRow title="The letters of your name" />
          <div className="mt-10 grid grid-cols-2 gap-x-8 gap-y-10 lg:grid-cols-4">
            <LetterStat label="Cornerstone" mark={advanced.cornerstone?.letter} note="How you approach life" />
            <LetterStat label="Capstone" mark={advanced.capstone?.letter} note="How you finish things" />
            <LetterStat label="First vowel" mark={advanced.firstVowel?.letter} note="Your inner self" />
            <LetterStat label="Rational thought" mark={advanced.rationalThought.value} note="How you naturally think and solve" flagged={advanced.rationalThought.isMaster} />
          </div>
        </section>

        <section id="chaldean" data-clock="chaldean">
          <SectionRow title="Chaldean name vibration" meta="Chaldean" />
          <div className="mt-10 grid items-end gap-x-12 gap-y-8 sm:grid-cols-[auto_1fr]">
            <p className="flex items-end gap-5">
              <span className="numeral text-8xl text-day-400">{chaldean.compound}</span>
              <span aria-hidden="true" className="pb-1 text-2xl text-bone-400">→</span>
              <span className={`numeral text-8xl ${chaldean.isMaster ? "text-ember-300" : ""}`}>{chaldean.root}</span>
            </p>
            <div>
              <p className="text-lg">
                In the Chaldean system, the vibration of{" "}
                <span className="text-gold-200">{name.all.join(" ")}</span> sums to
                compound {chaldean.compound}, rooting into {chaldean.root}.
              </p>
              <p className="mt-3 text-bone-300">
                Chaldean numerology (values 1–8, the sacred 9 unassigned) reads the
                name as it is spoken and lived, complementing the Pythagorean chart above.
              </p>
            </div>
          </div>
        </section>

        <section id="correspondences" data-clock="ring-0">
          <SectionRow title="Esoteric correspondences" meta={`Life Path ${core.lifePath.value}`} />
          <Facts
            className="mt-10"
            items={[
              ["Tarot", corr?.tarot],
              ["Ruling planet", corr?.rulingPlanet],
              ["Zodiac", corr?.zodiac],
              ["Element", corr?.element],
              ["Chakra", corr?.chakra],
              ["Day", corr?.dayOfWeek],
              ["Colors", corr?.colors?.join(", ")],
              ["Gemstones", corr?.gemstones?.join(", ")],
              ["Metal", corr?.metal],
            ]}
          />
        </section>

        {/* Tarot, astrology, planes, cycles, bridges, lucky */}
        <CosmicProfile reading={reading} />

        <section id="forecast" data-clock="forecast">
          <SectionRow title="Your forecast" meta="Today" />
          <PersonalNow personal={forecast.personal} />
          {py && (
            <div className="mt-10">
              <h3 className="text-2xl lg:text-3xl">A year of {py.theme.toLowerCase()}</h3>
              <p className="mt-3 text-lg">{py.summary}</p>
              <p className="mt-3 text-bone-200">
                <strong className="font-semibold text-gold-200">Guidance.</strong> {py.advice}
              </p>
              <Words items={py.focus} className="mt-4" />
            </div>
          )}
          <h3 className="mt-16 mb-8 text-2xl lg:text-3xl">Pinnacles and challenges</h3>
          <Seasons
            pinnacles={forecast.pinnacles}
            challenges={forecast.challenges}
            age={age >= 0 ? age : undefined}
            pinnacleText={(v) => pick(pinnacleMeanings, v)?.summary}
            challengeText={(v) => pick(challengeMeanings, v)?.summary}
          />
        </section>

        <p className="text-bone-300">Offered for reflection and inspiration. May these numbers illuminate, never confine.</p>
      </div>

      <aside className="result-aside">
        <ClockFollow within="reading" states={states} start="ring-0">
          {(section) => (
            <div className="mt-7">
              <Index current={section} />
            </div>
          )}
        </ClockFollow>
      </aside>
    </div>
  );
}

function ordinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return s[(v - 20) % 10] || s[v] || "th";
}

function LetterStat({ label, mark, note, flagged }: { label: string; mark?: string | number; note: string; flagged?: boolean }) {
  return (
    <div>
      <span className={`numeral block text-8xl ${flagged ? "text-ember-300" : ""}`}>{mark ?? "—"}</span>
      <h3 className="mt-4 text-xl">{label}</h3>
      <p className="text-bone-300">{note}</p>
      {flagged && <Chip tone="ember">Master number</Chip>}
    </div>
  );
}
