import { describe, expect, it } from "vitest";
import { analyzeAngelNumber, buildReading, personalCycles, personalYear } from "@/lib/numerology";
import { digitsFigure, hourAngle, letterMarks, lettersFigure, multiplesOf, starFigure } from "./geometry";
import { alphabetClock, coreRings, nameClock, numberClock, pairClock, readingClock, sequenceClock, yearClock } from "./state";

// methods_core TC: Thomas John Hancock, 1990-05-15.
const reading = buildReading({ fullName: "Thomas John Hancock", birth: { year: 1990, month: 5, day: 15 }, today: { year: 2026, month: 1, day: 1 } });
const sum = (points: { value: number; strikes: number }[]) => points.reduce((s, p) => s + p.value * p.strikes, 0);

describe("the letters on the clock", () => {
  it.each(["pythagorean", "chaldean"] as const)("stands all 26 %s letters nearest the hour of their value", (system) => {
    const marks = letterMarks(system);
    expect(marks).toHaveLength(26);
    for (const m of marks) expect(Math.round(m.angle / 40) + 1).toBe(m.value);
    expect(new Set(marks.map((m) => m.angle)).size).toBe(26);
  });
});

describe("figures", () => {
  it("adds up to the number each ring is summed from", () => {
    const [lifePath, expression, soulUrge, personality, birthday] = coreRings(reading);
    expect(sum(expression!.figure)).toBe(70);
    expect(sum(soulUrge!.figure)).toBe(20);
    expect(sum(personality!.figure)).toBe(50);
    expect(sum(birthday!.figure)).toBe(6);
    expect(sum(lifePath!.figure)).toBe(5 + 1 + 5 + 1 + 9 + 9);
  });
  it("strikes a doubled letter twice in one place", () => {
    expect(lettersFigure("Anna").map((p) => p.strikes)).toEqual([1, 2, 1]);
  });
  it("skips accents, spaces and zeros", () => {
    expect(lettersFigure("Zoë B")).toEqual(lettersFigure("ZOEB"));
    expect(digitsFigure([1, 0, 1]).map((p) => p.strikes)).toEqual([2]);
  });
  it("draws the star of a number's multiples", () => {
    expect(multiplesOf(3)).toEqual([3, 6, 9]);
    expect(multiplesOf(7)).toEqual([7, 5, 3, 1, 8, 6, 4, 2, 9]);
    expect(multiplesOf(9)).toEqual([9]);
    expect(starFigure(3).map((p) => p.value)).toEqual([3, 6, 9, 3]);
  });
});

describe("clock states", () => {
  it("points the hand at the number being read and rests masters on their root", () => {
    const state = readingClock(coreRings(reading), 1);
    expect(state.centre).toBe("7");
    expect(state.hand).toBe(hourAngle(7));
    expect(hourAngle(22)).toBe(hourAngle(4));
    expect(state.label).toContain("Dial set to Life Path 3");
  });
  it("carries the engine's own Personal Year for every year on the wheel", () => {
    const today = { year: 2026, month: 12, day: 22 };
    const state = yearClock(personalCycles({ year: 1990, month: 5, day: 15 }, today), today.year);
    for (const mark of state.band) expect(hourAngle(personalYear(5, 15, Number(mark.label)).value)).toBe(mark.angle);
  });
  it("keeps a running total while a name is typed", () => {
    expect(nameClock("Thomas John Hancock").centre).toBe("70");
    expect(nameClock("").centre).toBe("0");
  });
  it("describes the other pages", () => {
    expect(pairClock(3, 7, 78).centre).toBe("78");
    expect(sequenceClock(analyzeAngelNumber("1234")).threads[0]?.points).toHaveLength(4);
    expect(numberClock(22).bodies[0]?.flagged).toBe(true);
    expect(alphabetClock("chaldean", "Ada").centre).toBe("6");
  });
});
