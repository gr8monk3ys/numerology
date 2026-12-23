"use client";

import type { Reading } from "@/lib/numerology";
import { starFigure } from "@/lib/clock/geometry";
import { buildCosmicProfile } from "@/lib/content/cosmic";
import { Figure } from "@/components/clock/Figure";
import { NumberOrb } from "@/components/ui/NumberOrb";
import { Words } from "@/components/ui/Chip";
import { Facts } from "@/components/ui/Facts";
import { SectionRow } from "@/components/ui/SectionHeading";
import { PlanesChart } from "@/components/reading/PlanesChart";

const ROMAN: Record<number, string> = {
  0: "0", 1: "I", 2: "II", 3: "III", 4: "IV", 5: "V", 6: "VI", 7: "VII",
  8: "VIII", 9: "IX", 10: "X", 11: "XI", 12: "XII", 13: "XIII", 14: "XIV",
  15: "XV", 16: "XVI", 17: "XVII", 18: "XVIII", 19: "XIX", 20: "XX", 21: "XXI",
};

/** A birth card, illustrated with the star its own number draws. */
function TarotCard({ index, name, keywords, role }: { index: number; name: string; keywords: string[]; role: string }) {
  return (
    <figure className="arcanum">
      <div className="arcanum-face">
        <span className="numeral text-3xl text-gold-200">{ROMAN[index]}</span>
        <Figure threads={index ? [{ points: starFigure(index), tone: "leaf" }] : []} />
        <span className="arcanum-name">{name}</span>
      </div>
      <figcaption className="mt-3">
        <span className="label">{role}</span>
        <Words items={keywords.slice(0, 3)} />
      </figcaption>
    </figure>
  );
}

export function CosmicProfile({ reading }: { reading: Reading }) {
  const p = buildCosmicProfile(reading);

  return (
    <>
      <section id="tarot" data-clock="ring-0">
        <SectionRow title="Tarot birth card" meta="Major arcana" />
        <div className="mt-10 grid gap-10 md:grid-cols-[auto_1fr] md:gap-14">
          <div className="flex gap-6">
            {p.tarot.personality && (
              <TarotCard
                index={p.tarot.card.personality}
                name={p.tarot.personality.name}
                keywords={p.tarot.personality.keywords}
                role={p.tarot.card.same ? "Birth card" : "Personality"}
              />
            )}
            {!p.tarot.card.same && p.tarot.soul && (
              <TarotCard index={p.tarot.card.soul} name={p.tarot.soul.name} keywords={p.tarot.soul.keywords} role="Soul" />
            )}
          </div>
          <div className="space-y-4">
            <p className="text-lg">{p.tarot.personality?.birthCard}</p>
            {!p.tarot.card.same && p.tarot.soul && (
              <p className="text-bone-200">
                <strong className="font-semibold text-gold-200">{p.tarot.soul.name}, your soul card.</strong> {p.tarot.soul.numerology}
              </p>
            )}
          </div>
        </div>
      </section>

      <section id="stars" data-clock="ring-4">
        <SectionRow title="Written in the stars" />
        <div className="mt-10 grid gap-x-12 gap-y-12 md:grid-cols-2">
          {p.sun && (
            <div>
              <p className="label">Sun sign</p>
              <h3 className="text-3xl">{p.sun.sign}</h3>
              <Words className="mt-2" items={[p.sun.element, p.sun.modality, `Ruled by ${p.sun.rulingPlanet}`]} />
              <p className="mt-4 text-bone-200">{p.sun.numerologyNote}</p>
            </div>
          )}
          <div>
            <p className="label">Chinese zodiac</p>
            <h3 className="text-3xl">{p.chinese.animal}</h3>
            <Words className="mt-2" items={p.chinese.traits.slice(0, 4)} />
            <p className="mt-4 text-bone-200">{p.chinese.summary}</p>
          </div>
        </div>
      </section>

      <section id="planes" data-clock="name">
        <SectionRow title="Planes of expression" meta={`${p.planes.result.dominant} dominant`} />
        <div className="mt-8">
          <PlanesChart result={p.planes.result} content={p.planes.content} />
        </div>
      </section>

      <section id="cycles" data-clock="ring-0">
        <SectionRow title="Three life cycles" />
        <ol className="mt-10 grid gap-12">
          {p.cycles.map((c) => (
            <li key={c.index} className="grid grid-cols-[5rem_1fr] gap-x-6 sm:grid-cols-[8rem_1fr] sm:gap-x-8">
              <span className={`numeral text-7xl sm:text-8xl ${c.isMaster ? "text-ember-300" : ""}`}>{c.value}</span>
              <div>
                <h3 className="text-2xl">{c.title}</h3>
                <p className="text-bone-300">
                  Ages {c.label}, ruled by your birth {c.ruler}
                </p>
                {c.meaning && <p className="mt-3 text-bone-200">{c.meaning}</p>}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section id="bridges" data-clock="ring-1">
        <SectionRow title="Bridge numbers" />
        <div className="mt-10 grid gap-12">
          {p.bridges.map((b) => (
            <div key={b.key} className="grid grid-cols-[5rem_1fr] gap-x-6 sm:grid-cols-[8rem_1fr] sm:gap-x-8">
              <span className="numeral text-7xl sm:text-8xl">{b.value}</span>
              <div>
                <p className="label">{b.label.replace(" ✦ ", " to ")}</p>
                <h3 className="text-2xl">{b.meaning?.title ?? `Bridge ${b.value}`}</h3>
                <p className="mt-3 text-bone-200">
                  Bridging {b.between}. {b.meaning?.summary}
                </p>
                {b.meaning?.advice && (
                  <p className="mt-3">
                    <strong className="font-semibold text-gold-200">Tip.</strong> {b.meaning.advice}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="fortunate" data-clock="ring-0">
        <SectionRow title="Fortunate signatures" />
        <Facts
          className="mt-10"
          items={[
            [
              "Lucky numbers",
              <span key="numbers" className="mt-2 flex flex-wrap gap-2">
                {p.lucky.numbers.map((num) => (
                  <NumberOrb key={num} value={num} size="sm" />
                ))}
              </span>,
            ],
            ["Lucky day", p.lucky.day],
            ["Lucky colors", p.lucky.colors?.join(", ")],
            ["Talisman stone", p.lucky.gem],
          ]}
        />
      </section>
    </>
  );
}
