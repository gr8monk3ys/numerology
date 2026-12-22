"use client";

import { useMemo, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import dynamic from "next/dynamic";
import { ArrowRight } from "lucide-react";
import { personalCycles, pinnacles, challenges, type BirthDate } from "@/lib/numerology";
import { yearClock } from "@/lib/clock/state";
import { ageOn, calendarDate } from "@/lib/reading-input";
import { Stage } from "@/components/clock/Stage";
import { revealResult } from "@/components/ui/scroll";
import type { ForecastState } from "@/components/forecast/ForecastResults";

// Results (and the meaning datasets they need) load on demand, starting as
// soon as the visitor reaches for the form (bundle-dynamic-imports,
// bundle-preload).
const loadResults = () => import("@/components/forecast/ForecastResults");
const ForecastResults = dynamic(() => loadResults().then((m) => m.ForecastResults));

const RESULTS = "forecast-results";
/** Whose wheel the clock shows before a date is entered. A Personal Year needs only a month and a day. */
const EXAMPLE = { month: 12, day: 10 };
const noChange = () => () => {};

export function ForecastForm() {
  const [birthDate, setBirthDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [state, setState] = useState<ForecastState | null>(null);
  const [turn, setTurn] = useState(0);
  const dateRef = useRef<HTMLInputElement>(null);
  // The page is built ahead of time, so the year on the wheel is the visitor's, not the build's.
  const year = useSyncExternalStore(noChange, () => new Date().getFullYear(), () => 2027);

  const clock = useMemo(
    () => yearClock(state?.personal ?? personalCycles({ year: 2000, ...EXAMPLE }, { year, month: 1, day: 1 }), state?.year ?? year),
    [state, year],
  );

  // The error names the field and focus moves to it.
  function fail(message: string) {
    setError(message);
    dateRef.current?.focus();
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!birthDate) {
      fail("Please enter your date of birth.");
      return;
    }
    const [y, m, d] = birthDate.split("-").map(Number);
    if (!y || !m || !d) {
      fail("That date doesn’t look right. Use the date picker, or type it as YYYY-MM-DD.");
      return;
    }
    const birth: BirthDate = { year: y, month: m, day: d };
    const today = calendarDate();
    setState({
      birth,
      personal: personalCycles(birth, today),
      pinnacles: pinnacles(birth),
      challenges: challenges(birth),
      age: ageOn(birth, today),
      year: today.year,
    });
    setTurn((t) => t + 1);
    // The results load on demand: wait for them, so there is something to bring into view.
    void loadResults().then(() => revealResult(RESULTS));
  }

  return (
    <>
      <Stage
        title="Where you are in your cycle"
        lead="Numerology moves in rhythms. See the energy of your current Personal Year, and map the Pinnacles and Challenges across your lifetime."
        clock={clock}
        turn={turn}
        under={
          <p className="text-bone-200">
            {state
              ? "Your nine years around the clock. The hand is on this one."
              : `An example: the nine years around ${year} for a birthday on 10 December.`}
          </p>
        }
      >
        <form onSubmit={handleSubmit} onFocus={() => void loadResults()} onPointerEnter={() => void loadResults()} noValidate>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="min-w-0 flex-1">
              <label htmlFor="fc-date" className="field-label">Your date of birth</label>
              <input
                ref={dateRef}
                id="fc-date"
                name="birthDate"
                type="date"
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? "fc-date-error" : undefined}
                value={birthDate}
                min="1900-01-01"
                max="2099-12-31"
                onChange={(e) => setBirthDate(e.target.value)}
                className="field tabular"
                autoComplete="bday"
              />
            </div>
            <button type="submit" className="btn btn-primary shrink-0">
              Reveal cycles
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          {/* Mounted empty so the message is announced when it appears. */}
          <div role="alert">
            {error && (
              <p id="fc-date-error" className="field-error">
                {error}
              </p>
            )}
          </div>
          <p className="field-hint mt-4">Worked out on your device. Your birth date is never sent.</p>
        </form>
      </Stage>

      <div id={RESULTS} className="scroll-mt-4">
        {state && <ForecastResults state={state} />}
      </div>
    </>
  );
}
