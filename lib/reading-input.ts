import { buildReading, type BirthDate, type Reading } from "@/lib/numerology";

export type ReadingField = "fullName" | "birthDate";

/** The same bounds the date fields advertise with min/max. */
export const MIN_BIRTH_YEAR = 1900;
export const MAX_BIRTH_YEAR = 2099;
export type CastResult =
  | { ok: true; reading: Reading }
  | { ok: false; field: ReadingField; message: string };

/** The one check for a birth date typed as YYYY-MM-DD: every calculator accepts and refuses the same dates. */
export function readBirthDate(value: string): { ok: true; birth: BirthDate } | { ok: false; message: string } {
  if (!value) return { ok: false, message: "Please enter your date of birth." };
  const [year, month, day] = value.split("-").map(Number);
  if (year === undefined || month === undefined || day === undefined || !isRealDate(year, month, day)) {
    return { ok: false, message: "That date doesn’t look right. Use the date picker, or type it as YYYY-MM-DD." };
  }
  if (year < MIN_BIRTH_YEAR || year > MAX_BIRTH_YEAR) {
    return { ok: false, message: `Please enter a birth year between ${MIN_BIRTH_YEAR} and ${MAX_BIRTH_YEAR}.` };
  }
  return { ok: true, birth: { year, month, day } };
}

/** Validate the two form fields (birth date as YYYY-MM-DD) and build the reading. */
export function castReading(fullName: string, birthDate: string, yAsVowel = false): CastResult {
  const cleanName = fullName.trim();
  if (cleanName.replace(/[^a-zA-Z]/g, "").length < 2) {
    return { ok: false, field: "fullName", message: "Please enter your full birth name." };
  }
  const date = readBirthDate(birthDate);
  if (!date.ok) return { ok: false, field: "birthDate", message: date.message };
  return {
    ok: true,
    reading: buildReading({
      fullName: cleanName,
      birth: date.birth,
      yAsVowel,
      today: calendarDate(),
    }),
  };
}

/**
 * What a form's fields hold at the moment it is submitted. Something typed
 * before the page's script arrived is in the field but not in React's state.
 */
export function typedIn(form: HTMLFormElement): (field: string) => string {
  const data = new FormData(form);
  return (field) => {
    const value = data.get(field);
    return typeof value === "string" ? value : "";
  };
}

// The home dial hands its inputs to /reading in memory only: a client-side
// navigation keeps the module alive, and nothing is written to the URL or to
// storage, so a name and birth date never leave the page's own JavaScript.
let carried: { fullName: string; birthDate: string } | null = null;

export function carryReadingInput(input: { fullName: string; birthDate: string }): void {
  carried = input;
}

export function carriedReadingInput(): { fullName: string; birthDate: string } | null {
  return carried;
}

/** Called once /reading has taken the hand-off, so it is used exactly once. */
export function clearCarriedReadingInput(): void {
  carried = null;
}

// Round-trip through Date so 31 February is refused, not rolled into March.
function isRealDate(year: number, month: number, day: number): boolean {
  const parsed = new Date(0);
  // Not Date.UTC: it reads the years 0 to 99 as 1900 to 1999, and 0019 would be called a mistyped date.
  parsed.setUTCFullYear(year, month - 1, day);
  return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day;
}

/** Whole years lived by `today`. */
export function ageOn(birth: BirthDate, today: BirthDate): number {
  const hadBirthday = today.month > birth.month || (today.month === birth.month && today.day >= birth.day);
  return today.year - birth.year - (hadBirthday ? 0 : 1);
}

export function calendarDate(date = new Date()): BirthDate {
  return { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() };
}
