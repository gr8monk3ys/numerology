"use client";

import { useMemo, useRef, useState, type FormEvent } from "react";
import dynamic from "next/dynamic";
import { ArrowRight } from "lucide-react";
import { lifePathNumber, computeCompatibility } from "@/lib/numerology";
import { compatibilityProfiles } from "@/lib/content/compatibility-profiles";
import { hourOf } from "@/lib/clock/geometry";
import { pairClock } from "@/lib/clock/state";
import { Stage } from "@/components/clock/Stage";
import { revealResult } from "@/components/ui/scroll";
import type { Outcome } from "@/components/compatibility/CompatibilityReport";

// The report (and the meaning datasets it reads) loads on demand, starting as
// soon as the visitor reaches for the form (bundle-dynamic-imports,
// bundle-preload).
const loadReport = () => import("@/components/compatibility/CompatibilityReport");
const CompatibilityReport = dynamic(() => loadReport().then((m) => m.CompatibilityReport));

interface Person {
  name: string;
  date: string;
}

const emptyPerson: Person = { name: "", date: "" };
const REPORT = "compatibility-report";

function lifePathOf(p: Person): number | null {
  if (!p.date) return null;
  const [y, m, d] = p.date.split("-").map(Number);
  // A year half typed (0019) is not a date yet.
  if (!y || !m || !d || y < 1900) return null;
  return lifePathNumber({ year: y, month: m, day: d }).value;
}

export function CompatibilityForm() {
  const [a, setA] = useState<Person>(emptyPerson);
  const [b, setB] = useState<Person>(emptyPerson);
  const [error, setError] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const dateRefs = { a: useRef<HTMLInputElement>(null), b: useRef<HTMLInputElement>(null) };

  const [turn, setTurn] = useState(0);
  const [aPath, bPath] = [lifePathOf(a), lifePathOf(b)];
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
      setError("Please enter both birth dates.");
      // Focus the first date that is missing, so the error lands on its field.
      (aPath === null ? dateRefs.a : dateRefs.b).current?.focus();
      return;
    }
    setOutcome({
      result: computeCompatibility(aPath, bPath, compatibilityProfiles),
      aLabel: a.name.trim() || "Person A",
      bLabel: b.name.trim() || "Person B",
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
                <span className="text-gold-100">{a.name.trim() || "First person"}</span> in gold,{" "}
                <span className="text-ember-300">{b.name.trim() || "second person"}</span> in ember{oneStar ? ", on one and the same star" : ""}.
              </>
            )}
          </p>
        }
      >
        <form onSubmit={handleSubmit} onFocus={() => void loadReport()} onPointerEnter={() => void loadReport()} noValidate>
          <div className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
            {[
              { p: a, set: setA, title: "First person", id: "a" },
              { p: b, set: setB, title: "Second person", id: "b" },
            ].map(({ p, set, title, id }) => (
              <fieldset key={id} className="grid min-w-0 content-start gap-3">
                <legend className="mb-2 text-xl font-semibold text-bone-50">{title}</legend>
                <div>
                  <label htmlFor={`${id}-date`} className="field-label">Date of birth</label>
                  <input
                    ref={dateRefs[id as "a" | "b"]}
                    id={`${id}-date`}
                    name={`${id}-date`}
                    type="date"
                    value={p.date}
                    aria-invalid={error && !p.date ? true : undefined}
                    aria-describedby={error && !p.date ? "compat-error" : undefined}
                    min="1900-01-01"
                    max="2099-12-31"
                    onChange={(e) => {
                      const { value } = e.target;
                      set((prev) => ({ ...prev, date: value }));
                    }}
                    className="field tabular"
                    autoComplete="off"
                  />
                </div>
                <div>
                  <label htmlFor={`${id}-name`} className="field-label">Name (optional)</label>
                  <input
                    id={`${id}-name`}
                    name={`${id}-name`}
                    type="text"
                    value={p.name}
                    onChange={(e) => {
                      const { value } = e.target;
                      set((prev) => ({ ...prev, name: value }));
                    }}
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
                {error}
              </p>
            )}
          </div>
          <button type="submit" className="btn btn-primary mt-6">
            Reveal compatibility
            <ArrowRight className="h-4 w-4" />
          </button>
          <p className="field-hint mt-4">Worked out on your device. Names and birth dates are never sent.</p>
        </form>
      </Stage>

      <div id={REPORT} className="scroll-mt-4">
        {outcome && <CompatibilityReport outcome={outcome} />}
      </div>
    </>
  );
}
