"use client";

import { useMemo, useState, type FormEvent } from "react";
import dynamic from "next/dynamic";
import { ArrowRight } from "lucide-react";
import { lifePathNumber, computeCompatibility } from "@/lib/numerology";
import { compatibilityProfiles } from "@/lib/content/compatibility-profiles";
import { hourOf } from "@/lib/clock/geometry";
import { pairClock } from "@/lib/clock/state";
import { MAX_BIRTH_YEAR, MIN_BIRTH_YEAR, readBirthDate } from "@/lib/reading-input";
import { Stage } from "@/components/clock/Stage";
import { revealResult } from "@/components/ui/scroll";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useTyped } from "@/components/ui/useTyped";
import type { Outcome } from "@/components/compatibility/CompatibilityReport";

// The report (and the meaning datasets it reads) loads on demand, starting as
// soon as the visitor reaches for the form (bundle-dynamic-imports,
// bundle-preload).
const loadReport = () => import("@/components/compatibility/CompatibilityReport");
const CompatibilityReport = dynamic(() => loadReport().then((m) => m.CompatibilityReport));

const REPORT = "compatibility-report";

function lifePathOf(birthDate: string): number | null {
  // A year half typed (0019) is out of range, so the clock waits for the rest.
  const date = readBirthDate(birthDate);
  return date.ok ? lifePathNumber(date.birth).value : null;
}

export function CompatibilityForm() {
  const [aDate, setADate, aDateRef] = useTyped();
  const [bDate, setBDate, bDateRef] = useTyped();
  const [aName, setAName, aNameRef] = useTyped();
  const [bName, setBName, bNameRef] = useTyped();
  const [error, setError] = useState<{ message: string; fields: string[] } | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);

  const [turn, setTurn] = useState(0);
  const [aPath, bPath] = [lifePathOf(aDate), lifePathOf(bDate)];
  // Hours that add to nine walk the same star in opposite directions, so the two lie exactly on each other.
  const oneStar = aPath !== null && bPath !== null && (hourOf(aPath) === hourOf(bPath) || hourOf(aPath) + hourOf(bPath) === 9);
  const settled = outcome && outcome.result.a === aPath && outcome.result.b === bPath ? outcome.result.score : null;
  // Until someone enters a date the clock shows two paths that differ, as an example.
  const example = aPath === null && bPath === null;
  const clock = useMemo(() => (example ? pairClock(3, 7) : pairClock(aPath, bPath, settled)), [example, aPath, bPath, settled]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (aPath === null || bPath === null) {
      const refused = [
        { id: "a", date: aDate, ref: aDateRef },
        { id: "b", date: bDate, ref: bDateRef },
      ].flatMap((p) => {
        const read = readBirthDate(p.date);
        return read.ok ? [] : [{ ...p, message: read.message }];
      });
      // Ask for a missing date first. With both filled in, say what is wrong with the refused one.
      const missing = refused.filter((p) => !p.date);
      const at = missing.length ? missing : refused;
      setError({ message: missing.length ? "Please enter both birth dates." : (at[0]?.message ?? ""), fields: at.map((p) => p.id) });
      at[0]?.ref.current?.focus();
      return;
    }
    setOutcome({
      result: computeCompatibility(aPath, bPath, compatibilityProfiles),
      aLabel: aName.trim() || "Person A",
      bLabel: bName.trim() || "Person B",
    });
    setTurn((t) => t + 1);
    // The report loads on demand: wait for it, so there is something to bring into view.
    void loadReport().then(() => revealResult(REPORT));
  }

  return (
    <>
      <Stage
        title="Two souls, two numbers"
        lead="Enter two birth dates to compare Life Paths and reveal the harmony, and the growth, written between you."
        clock={clock}
        turn={turn}
        under={
          <p className="text-bone-200">
            {example ? (
              "An example: the stars of Life Paths 3 and 7."
            ) : (
              <>
                <span className="text-gold-100">{aName.trim() || "First person"}</span> in gold,{" "}
                <span className="text-ember-300">{bName.trim() || "second person"}</span> in ember{oneStar ? ", on one and the same star" : ""}.
              </>
            )}
          </p>
        }
      >
        <form onSubmit={handleSubmit} onFocus={() => void loadReport()} onPointerEnter={() => void loadReport()} noValidate>
          <div className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
            {[
              { id: "a", title: "First person", date: aDate, setDate: setADate, dateRef: aDateRef, name: aName, setName: setAName, nameRef: aNameRef },
              { id: "b", title: "Second person", date: bDate, setDate: setBDate, dateRef: bDateRef, name: bName, setName: setBName, nameRef: bNameRef },
            ].map(({ id, title, date, setDate, dateRef, name, setName, nameRef }) => (
              <fieldset key={id} className="grid min-w-0 content-start gap-3">
                <legend className="mb-2 text-xl font-semibold text-bone-50">{title}</legend>
                <div>
                  <label htmlFor={`${id}-date`} className="field-label">Date of birth</label>
                  <input
                    ref={dateRef}
                    id={`${id}-date`}
                    name={`${id}-date`}
                    type="date"
                    value={date}
                    aria-invalid={error?.fields.includes(id) ? true : undefined}
                    aria-describedby={error?.fields.includes(id) ? "compat-error" : undefined}
                    min={`${MIN_BIRTH_YEAR}-01-01`}
                    max={`${MAX_BIRTH_YEAR}-12-31`}
                    onChange={(e) => setDate(e.target.value)}
                    className="field tabular"
                    autoComplete="off"
                  />
                </div>
                <div>
                  <label htmlFor={`${id}-name`} className="field-label">Name (optional)</label>
                  <input
                    ref={nameRef}
                    id={`${id}-name`}
                    name={`${id}-name`}
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Name…"
                    className="field"
                    autoComplete="off"
                  />
                </div>
              </fieldset>
            ))}
          </div>
          {/* Mounted empty so the message is announced when it appears. */}
          <div role="alert">
            {error && (
              <p id="compat-error" className="field-error">
                {error.message}
              </p>
            )}
          </div>
          <SubmitButton className="btn btn-primary mt-6">
            Reveal compatibility
            <ArrowRight className="h-4 w-4" />
          </SubmitButton>
          <p className="field-hint mt-4">Worked out on your device. Names and birth dates are never sent.</p>
        </form>
      </Stage>

      <div id={REPORT} className="scroll-mt-4">
        {outcome && <CompatibilityReport outcome={outcome} />}
      </div>
    </>
  );
}
