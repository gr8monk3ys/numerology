"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import dynamic from "next/dynamic";
import { ArrowRight, RotateCcw } from "lucide-react";
import type { Reading } from "@/lib/numerology";
import {
  castReading,
  typedIn,
  carriedReadingInput,
  clearCarriedReadingInput,
  type ReadingField,
} from "@/lib/reading-input";
import { coreRings, nameClock, readingClock } from "@/lib/clock/state";
import { Stage } from "@/components/clock/Stage";
import { revealResult } from "@/components/ui/scroll";
import { SubmitButton } from "@/components/ui/SubmitButton";

// The results pull in every meaning, tarot and zodiac dataset. They are only
// needed once a reading is cast, so they load then — and start loading as soon
// as the visitor reaches for the form (bundle-dynamic-imports, bundle-preload).
const loadResults = () => import("@/components/reading/ReadingResults");
const ReadingResults = dynamic(() => loadResults().then((m) => m.ReadingResults));

type Field = ReadingField;

/** The placeholder's name, traced until the visitor types their own. */
const EXAMPLE = "Ada Augusta Byron";
/** The ring whose figure is the whole name. */
const EXPRESSION = 1;
const RESULTS = "reading-results";

export function ReadingForm() {
  // A reading set on the home dial arrives here already filled in and cast.
  const [fullName, setFullName] = useState(() => carriedReadingInput()?.fullName ?? "");
  const [birthDate, setBirthDate] = useState(() => carriedReadingInput()?.birthDate ?? "");
  const [yAsVowel, setYAsVowel] = useState(false);
  const [reading, setReading] = useState<Reading | null>(() => {
    const carried = carriedReadingInput();
    const result = carried && castReading(carried.fullName, carried.birthDate);
    return result && result.ok ? result.reading : null;
  });
  // Someone who set the dial on the home page came for the reading, so it is brought to them.
  const [arrivedCast] = useState(reading !== null);
  useEffect(() => {
    clearCarriedReadingInput();
    if (arrivedCast) void loadResults().then(() => revealResult(RESULTS));
  }, [arrivedCast]);
  const [turn, setTurn] = useState(0);
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState<{ field: Field; message: string } | null>(null);
  const fullNameRef = useRef<HTMLInputElement>(null);
  const birthDateRef = useRef<HTMLInputElement>(null);

  // Errors sit beside the field they are about, and focus moves to it.
  function fail(field: Field, message: string) {
    setError({ field, message });
    (field === "fullName" ? fullNameRef : birthDateRef).current?.focus();
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const typed = typedIn(e.currentTarget);
    const [name, date] = [typed("fullName"), typed("birthDate")];
    setFullName(name);
    setBirthDate(date);
    const yCounts = typed("yAsVowel") !== "";
    setYAsVowel(yCounts);
    setError(null);

    const result = castReading(name, date, yCounts);
    if (!result.ok) {
      fail(result.field, result.message);
      return;
    }
    setReading(result.reading);
    setTyping(false);
    setTurn((t) => t + 1);
    revealResult(RESULTS);
  }

  function reset() {
    setReading(null);
    setError(null);
  }

  const errorFor = (field: Field) => (error?.field === field ? error.message : null);

  const clock = useMemo(
    () => (reading && !typing ? readingClock(coreRings(reading), EXPRESSION) : nameClock(/[a-z]/i.test(fullName.normalize("NFD")) ? fullName : EXAMPLE)),
    [reading, typing, fullName],
  );

  return (
    <>
      <Stage
        title="Cast your numerology reading"
        lead="Core numbers, karmic signature, letters, Chaldean vibration, tarot, cycles and correspondences. Every reduction is shown in full."
        clock={clock}
        turn={turn}
      >
        <form
          onSubmit={handleSubmit}
          onFocus={() => void loadResults()}
          onPointerEnter={() => void loadResults()}
          noValidate
          className="grid gap-5"
        >
          <div>
            <label htmlFor="fullName" className="field-label">
              Full birth name
            </label>
            <input
              ref={fullNameRef}
              id="fullName"
              name="fullName"
              type="text"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                setTyping(true);
              }}
              placeholder="Ada Augusta Byron…"
              className="field"
              autoComplete="off"
              autoCapitalize="words"
              spellCheck={false}
              aria-invalid={errorFor("fullName") ? true : undefined}
              aria-describedby={errorFor("fullName") ? "fullName-hint fullName-error" : "fullName-hint"}
            />
            {errorFor("fullName") && (
              <p id="fullName-error" className="field-error">
                {errorFor("fullName")}
              </p>
            )}
            <p id="fullName-hint" className="field-hint mt-1.5">
              Use the full name given at birth for the most accurate reading.
            </p>
          </div>

          <div>
            <label htmlFor="birthDate" className="field-label">
              Date of birth
            </label>
            <input
              ref={birthDateRef}
              id="birthDate"
              name="birthDate"
              type="date"
              value={birthDate}
              min="1900-01-01"
              max="2099-12-31"
              onChange={(e) => setBirthDate(e.target.value)}
              className="field tabular"
              autoComplete="bday"
              aria-invalid={errorFor("birthDate") ? true : undefined}
              aria-describedby={errorFor("birthDate") ? "birthDate-error" : undefined}
            />
            {errorFor("birthDate") && (
              <p id="birthDate-error" className="field-error">
                {errorFor("birthDate")}
              </p>
            )}
          </div>

          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-bone-200">
            <input
              type="checkbox"
              name="yAsVowel"
              checked={yAsVowel}
              onChange={(e) => setYAsVowel(e.target.checked)}
              className="checkbox"
            />
            <span>Treat Y as a vowel, for Soul Urge and Personality</span>
          </label>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <SubmitButton className="btn btn-primary">
              {reading ? "Recalculate" : "Cast reading"}
              <ArrowRight className="h-4 w-4" />
            </SubmitButton>
            {reading && (
              <button type="button" onClick={reset} className="btn btn-quiet">
                <RotateCcw className="h-4 w-4" />
                Clear
              </button>
            )}
          </div>
          <p className="field-hint">Worked out on your device. Your name and birth date are never sent.</p>

          {/* Mounted from the first render so the message is announced when it
              is filled in; the visible copy sits beside its field. */}
          <p role="alert" className="sr-only">
            {error?.message ?? ""}
          </p>
        </form>
      </Stage>

      <div id={RESULTS} className="scroll-mt-4">
        {reading && <ReadingResults reading={reading} />}
      </div>
    </>
  );
}
