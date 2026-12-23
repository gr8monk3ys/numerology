/**
 * Where things stand on the clock. Nine hours, 40 degrees apart, 1 at the top,
 * clockwise. Every letter stands at the hour of its value, so a name is a path
 * across the face and the path is the sum. Angles are degrees clockwise from
 * the top; radii are fractions of the clock's own radius.
 */
import {
  at,
  CHALDEAN,
  normalizeName,
  PYTHAGOREAN,
  reduceNumber,
  type NumerologySystem,
} from "@/lib/numerology";

export const HOUR = 40;

/** The clock's radii, shared by the drawn (SVG) face and the lit (WebGL) one. */
export const RADII = {
  numeral: 0.932,
  bandOuter: 0.864,
  letter: 0.804,
  bandInner: 0.744,
  /** Where a figure's points stand: just inside the letters. */
  figure: 0.71,
  /** One ring per core number, outermost first. */
  rings: [0.63, 0.555, 0.48, 0.405, 0.33, 0.255] as const,
  centre: 0.172,
} as const;

export interface Point {
  angle: number;
  /** How many times in a row the path lands here before moving on. */
  strikes: number;
  /** The digit this step adds to the sum. */
  value: number;
}

/** The single digit a value rests on: masters stand at their root (11 → 2, 22 → 4, 33 → 6). */
export function hourOf(value: number): number {
  return reduceNumber(value, false);
}

export function hourAngle(value: number): number {
  return (hourOf(value) - 1) * HOUR;
}

const TABLES: Record<NumerologySystem, Record<string, number>> = {
  pythagorean: PYTHAGOREAN,
  chaldean: CHALDEAN,
};

export interface LetterMark {
  letter: string;
  value: number;
  angle: number;
}

/** All 26 letters of a system at their hours, spread evenly inside each hour. */
export function letterMarks(system: NumerologySystem = "pythagorean"): LetterMark[] {
  const table = TABLES[system];
  const letters = Object.keys(table).sort();
  const crowd = Math.max(...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((v) => letters.filter((l) => table[l] === v).length));
  const step = Math.min(12.5, 36 / crowd);
  return letters.map((letter) => {
    const value = table[letter] ?? 0;
    const peers = letters.filter((l) => table[l] === value);
    const offset = peers.indexOf(letter) - (peers.length - 1) / 2;
    return { letter, value, angle: (value - 1) * HOUR + offset * step };
  });
}

/** Fold a run of the same point into one point struck several times. */
function fold(steps: { angle: number; value: number }[]): Point[] {
  const path: Point[] = [];
  for (const step of steps) {
    const last = path.at(-1);
    if (last && last.angle === step.angle) last.strikes += 1;
    else path.push({ ...step, strikes: 1 });
  }
  return path;
}

/** The figure a run of letters draws. Anything that is not A to Z is skipped. */
export function lettersFigure(text: string, system: NumerologySystem = "pythagorean"): Point[] {
  const marks = new Map(letterMarks(system).map((m) => [m.letter, m]));
  return fold(
    normalizeName(text)
      .split("")
      .flatMap((letter) => {
        const mark = marks.get(letter);
        return mark ? [{ angle: mark.angle, value: mark.value }] : [];
      }),
  );
}

/** The figure a run of digits draws. Zero adds nothing and has no hour, so the path passes it by. */
export function digitsFigure(digits: number[]): Point[] {
  return fold(digits.filter((d) => d > 0).map((d) => ({ angle: hourAngle(d), value: hourOf(d) })));
}

/**
 * The star of a number: its multiples, each reduced, traced until they come
 * home. 1 and 8 walk the rim, 2 and 7 share a star, 4 and 5 share the sharp
 * one, 3 and 6 make the triangle, and 9 never leaves its hour.
 */
export function multiplesOf(value: number): number[] {
  const n = hourOf(value);
  const seen: number[] = [];
  for (let k = 1; ; k++) {
    const next = reduceNumber(n * k, false);
    if (next === seen[0]) break;
    seen.push(next);
  }
  return seen;
}

export function starFigure(value: number): Point[] {
  const seen = multiplesOf(value);
  return digitsFigure(seen.length > 1 ? [...seen, at(seen, 0)] : seen);
}

/** Cartesian position (y down, as SVG draws) of an angle and radius. */
export function place(angle: number, radius: number): { x: number; y: number } {
  const a = ((angle - 90) * Math.PI) / 180;
  return { x: Math.cos(a) * radius, y: Math.sin(a) * radius };
}

/** The turn that keeps a mark at `angle` facing outward without ever hanging upside down. */
export function uprightTurn(angle: number): number {
  const a = ((angle % 360) + 360) % 360;
  return a > 95 && a < 265 ? a + 180 : a;
}
