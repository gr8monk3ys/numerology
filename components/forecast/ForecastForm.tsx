"use client";

import { useMemo, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import dynamic from "next/dynamic";
import { ArrowRight } from "lucide-react";
import { personalCycles, pinnacles, challenges } from "@/lib/numerology";
import { yearClock } from "@/lib/clock/state";
import { ageOn, calendarDate, MAX_BIRTH_YEAR, MIN_BIRTH_YEAR, readBirthDate, typedIn } from "@/lib/reading-input";
import { Stage } from "@/components/clock/Stage";
import { revealResult } from "@/components/ui/scroll";
import { SubmitButton } from "@/components/ui/SubmitButton";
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

export function ForecastForm({ builtYear }: { builtYear: number }) {
  const [birthDate, setBirthDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [state, setState] = useState<ForecastState | null>(null);
  const [turn, setTurn] = useState(0);
  const dateRef = useRef<HTMLInputElement>(null);
  // The page is built ahead of time: it is served with that year, then takes the visitor's.
  const year = useSyncExternalStore(noChange, () => new Date().getFullYear(), () => builtYear);

  const clock = useMemo(
    () => yearClock(state?.personal ?? personalCycles({ year: 2000, ...EXAMPLE }, { year, month: 1, day: 1 }), state?.year ?? year),
    [state, year],
  );

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const typed = typedIn(e.currentTarget)("birthDate");
    setBirthDate(typed);
    setError(null);
    const date = readBirthDate(typed);
    if (!date.ok) {
      setError(date.message);
      dateRef.current?.focus();
      return;
    }
    const { birth } = date;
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
                min={`${MIN_BIRTH_YEAR}-01-01`}
                max={`${MAX_BIRTH_YEAR}-12-31`}
                onChange={(e) => setBirthDate(e.target.value)}
                className="field tabular"
                autoComplete="bday"
              />
            </div>
            <SubmitButton className="btn btn-primary shrink-0">
              Reveal cycles
              <ArrowRight className="h-4 w-4" />
            </SubmitButton>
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
