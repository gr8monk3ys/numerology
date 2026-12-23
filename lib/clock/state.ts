/**
 * What the clock is showing, as plain data. Each page describes its result as
 * a ClockState; the drawn and the lit face both render the same one.
 */
import {
  classifyLetters,
  coreWorkings,
  type AngelAnalysis,
  type NumberInsight,
  type NumerologySystem,
  type PersonalCycles,
  type Reading,
} from "@/lib/numerology";
import {
  digitsFigure,
  hourAngle,
  hourOf,
  letterMarks,
  lettersFigure,
  starFigure,
  type Point,
} from "./geometry";

export interface Mark {
  label: string;
  angle: number;
  lit: boolean;
}

export interface Body {
  /** Index into RADII.rings. */
  ring: number;
  angle: number;
  /** A master number or a karmic debt: drawn in vermilion. */
  flagged: boolean;
  active: boolean;
}

export interface Thread {
  points: Point[];
  tone: "leaf" | "ember";
}

export interface ClockState {
  /** What the clock says, for someone who can't see it. */
  label: string;
  /** Hours 1 to 9, lit or not. */
  hours: boolean[];
  band: Mark[];
  bodies: Body[];
  hand: number | null;
  threads: Thread[];
  centre: string;
}

const NINE = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const lit = (values: number[]) => {
  const on = new Set(values.filter((v) => v > 0).map(hourOf));
  return NINE.map((n) => on.has(n));
};

function letterBand(text: string, system: NumerologySystem = "pythagorean"): Mark[] {
  const used = new Set(text.toUpperCase());
  return letterMarks(system).map(({ letter, angle }) => ({ label: letter, angle, lit: used.has(letter) }));
}

export interface CoreRing {
  label: string;
  insight: NumberInsight;
  source: string;
  /** The worked sum, one line per step. */
  working: string[];
  /** The letters or digits this number is summed from. */
  letters: string;
  figure: Point[];
  /** What the figure is struck from, as the bell button says it. */
  struckFrom: string;
}

/** The six rings of a reading, outermost first. The order never changes across the site. */
export function coreRings(reading: Reading): CoreRing[] {
  const c = reading.core;
  const w = coreWorkings(reading);
  const { month, day, year } = reading.birth;
  const digits = (n: number) => String(n).split("").map(Number);
  const letters = reading.name.all.flatMap((token) => classifyLetters(token, "pythagorean", reading.yAsVowel));
  const pickLetters = (keep: (isVowel: boolean) => boolean) =>
    letters.filter((l) => keep(l.isVowel)).map((l) => l.letter).join("");
  const all = pickLetters(() => true);
  const vowels = pickLetters((v) => v);
  const consonants = pickLetters((v) => !v);
  const row = (
    label: string,
    insight: NumberInsight,
    working: string,
    source: string,
    figure: Point[],
    struckFrom: string,
    from = "",
  ): CoreRing => ({ label, insight, working: working.split("; "), source, figure, struckFrom, letters: from });
  return [
    row("Life Path", c.lifePath, w.lifePath, "The direction of your life, summed from your birth date.", digitsFigure([...digits(month), ...digits(day), ...digits(year)]), "this date"),
    row("Expression", c.expression, w.expression, "Your natural talents, summed from every letter of your name.", lettersFigure(all), "this name", all),
    row("Soul Urge", c.soulUrge, w.soulUrge, "Your heart’s desire, summed from the vowels.", lettersFigure(vowels), "these vowels", vowels),
    row("Personality", c.personality, w.personality, "The self you show the world, summed from the consonants.", lettersFigure(consonants), "these consonants", consonants),
    row("Birthday", c.birthday, w.birthday, "The gift of the day you were born.", digitsFigure(digits(day)), "this day"),
    row("Maturity", c.maturity, w.maturity, "Who you become: Life Path and Expression together.", digitsFigure([c.lifePath.value, c.expression.value]), "these two numbers"),
  ];
}

/** A reading, with one of its six numbers being read. */
export function readingClock(rings: CoreRing[], active: number): ClockState {
  const current = rings[active];
  return {
    label: `Dial set to ${rings.map((r) => `${r.label} ${r.insight.value}`).join(", ")}.${current ? ` The hand points at ${current.label}.` : ""}`,
    hours: lit(rings.map((r) => r.insight.value)),
    band: letterBand(current?.letters ?? ""),
    bodies: rings.map((r, ring) => ({
      ring,
      angle: hourAngle(r.insight.value),
      flagged: r.insight.isMaster || r.insight.karmicDebt !== null,
      active: ring === active,
    })),
    hand: current ? hourAngle(current.insight.value) : null,
    threads: current ? [{ points: current.figure, tone: "leaf" }] : [],
    centre: current ? String(current.insight.value) : "",
  };
}

/** A name while it is still being typed: its letters and its figure, no numbers yet. */
export function nameClock(name: string): ClockState {
  const figure = lettersFigure(name);
  const total = figure.reduce((sum, p) => sum + p.value * p.strikes, 0);
  return {
    label: `Dial tracing a name. Its letters sum to ${total} so far.`,
    hours: lit(figure.map((p) => p.value)),
    band: letterBand(name),
    bodies: [],
    hand: null,
    threads: [{ points: figure, tone: "leaf" }],
    centre: String(total),
  };
}

/** Two Life Paths laid over each other, each drawing its own star. Either may still be unknown. */
export function pairClock(a: number | null, b: number | null, score: number | null = null): ClockState {
  const pair = [a, b].flatMap((value, ring) => (value === null ? [] : [{ value, ring }]));
  const named = pair.map(({ value }) => `Life Path ${value}`).join(" and ");
  return {
    label: `Dial set to ${named || "no one yet"}${score === null ? "." : `: harmony ${score} out of 100.`}`,
    hours: lit(pair.map(({ value }) => value)),
    band: letterBand(""),
    bodies: pair.map(({ value, ring }) => ({ ring, angle: hourAngle(value), flagged: ring === 1, active: true })),
    hand: null,
    threads: pair.map(({ value, ring }) => ({ points: starFigure(value), tone: ring ? "ember" : "leaf" })),
    centre: score === null ? "" : String(score),
  };
}

/** The nine-year wheel: each hour carries the calendar year in which it is the Personal Year. */
export function yearClock(personal: PersonalCycles, year: number): ClockState {
  const now = personal.year.value;
  return {
    label: `Dial set to Personal Year ${now}, Personal Month ${personal.month.value} and Personal Day ${personal.day.value}. The hand points at ${year}.`,
    hours: lit([now]),
    band: NINE.map((n) => ({ label: String(year - now + n), angle: hourAngle(n), lit: n === now })),
    bodies: [personal.year, personal.month, personal.day].map((insight, ring) => ({
      ring: ring * 2,
      angle: hourAngle(insight.value),
      flagged: false,
      active: ring === 0,
    })),
    hand: hourAngle(now),
    threads: [],
    centre: String(now),
  };
}

/** A sequence such as 1234, struck on the hours one digit after another. */
export function sequenceClock(analysis: AngelAnalysis): ClockState {
  return {
    label: `Dial tracing ${analysis.input}. Its root is ${analysis.root}.`,
    hours: lit(analysis.digits),
    band: letterBand(""),
    bodies: analysis.root ? [{ ring: 0, angle: hourAngle(analysis.root), flagged: false, active: true }] : [],
    hand: analysis.root ? hourAngle(analysis.root) : null,
    threads: [{ points: digitsFigure(analysis.digits), tone: "leaf" }],
    centre: String(analysis.root),
  };
}

/** One number and the star its multiples draw. */
export function numberClock(value: number): ClockState {
  const star = starFigure(value);
  return {
    label: `Dial set to ${value}. Its multiples, reduced, pass ${star.map((p) => p.value).join(", ")}.`,
    hours: lit(star.map((p) => p.value)),
    band: letterMarks().map((m) => ({ label: m.letter, angle: m.angle, lit: m.value === hourOf(value) })),
    bodies: [{ ring: 0, angle: hourAngle(value), flagged: value > 9, active: true }],
    hand: hourAngle(value),
    threads: [{ points: star, tone: value > 9 ? "ember" : "leaf" }],
    centre: String(value),
  };
}

/** The alphabet of one system around the hours, with a word traced through it. */
export function alphabetClock(system: NumerologySystem, word: string): ClockState {
  const figure = lettersFigure(word, system);
  const total = figure.reduce((sum, p) => sum + p.value * p.strikes, 0);
  return {
    label: `Dial carrying the ${system === "chaldean" ? "Chaldean" : "Pythagorean"} alphabet. ${word} sums to ${total}.`,
    hours: lit(figure.map((p) => p.value)),
    band: letterBand(word, system),
    bodies: [],
    hand: null,
    threads: [{ points: figure, tone: "leaf" }],
    centre: String(total),
  };
}

/** The clock before anything has been asked of it. */
export function restingClock(label = "The dial, not yet set."): ClockState {
  return { label, hours: lit([]), band: letterBand(""), bodies: [], hand: null, threads: [], centre: "" };
}
