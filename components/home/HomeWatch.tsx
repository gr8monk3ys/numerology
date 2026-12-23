"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import clsx from "clsx";
import type { Reading } from "@/lib/numerology";
import { coreRings, nameClock, readingClock } from "@/lib/clock/state";
import { castReading, carryReadingInput, MAX_BIRTH_YEAR, MIN_BIRTH_YEAR, typedIn, type ReadingField } from "@/lib/reading-input";
import { Clock, type ClockHandle } from "@/components/clock/Clock";
import { HearFigure } from "@/components/clock/HearFigure";
import { Chip } from "@/components/ui/Chip";
import { revealResult } from "@/components/ui/scroll";
import { SubmitButton } from "@/components/ui/SubmitButton";

/** The ring whose figure is the whole name. */
const EXPRESSION = 1;

/**
 * The home page's calculator. The clock follows a name as it is typed, is set
 * by the form, and stays in view while the six numbers and their sums pass it.
 */
export function HomeWatch({ sample }: { sample: Reading }) {
  const [fullName, setFullName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [typing, setTyping] = useState(false);
  // The visitor's own reading, with the inputs it was cast from.
  const [own, setOwn] = useState<{ reading: Reading; fullName: string; birthDate: string } | null>(null);
  const [active, setActive] = useState(EXPRESSION);
  const [turn, setTurn] = useState(0);
  const [error, setError] = useState<{ field: ReadingField; message: string } | null>(null);
  const fullNameRef = useRef<HTMLInputElement>(null);
  const birthDateRef = useRef<HTMLInputElement>(null);
  const clock = useRef<ClockHandle>(null);
  const sums = useRef<HTMLOListElement>(null);

  const reading = own?.reading ?? sample;
  const rings = useMemo(() => coreRings(reading), [reading]);
  const state = useMemo(
    () => (typing && /[a-z]/i.test(fullName.normalize("NFD")) ? nameClock(fullName) : readingClock(rings, active)),
    [typing, fullName, rings, active],
  );
  const whose = reading.name.all.map((w) => w.charAt(0) + w.slice(1).toLowerCase()).join(" ");

  // The number nearest the middle of the screen is the one the clock reads.
  useEffect(() => {
    const list = sums.current;
    if (!list) return;
    const watcher = new IntersectionObserver(
      (entries) => {
        const here = entries.find((e) => e.isIntersecting);
        if (!here) return;
        setTyping(false);
        setActive([...list.children].indexOf(here.target));
      },
      { rootMargin: "-55% 0px -44% 0px" },
    );
    for (const row of list.children) watcher.observe(row);
    return () => watcher.disconnect();
  }, []);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const typed = typedIn(e.currentTarget);
    const [name, date] = [typed("fullName"), typed("birthDate")];
    setFullName(name);
    setBirthDate(date);
    const result = castReading(name, date);
    if (!result.ok) {
      setError({ field: result.field, message: result.message });
      (result.field === "fullName" ? fullNameRef : birthDateRef).current?.focus();
      return;
    }
    setError(null);
    setTyping(false);
    setOwn({ reading: result.reading, fullName: name, birthDate: date });
    setActive(EXPRESSION);
    setTurn((t) => t + 1);
    revealResult("six-numbers", "nearest");
  }

  const errorFor = (field: ReadingField) => (error?.field === field ? error.message : null);

  return (
    <section className="ground-day overflow-x-clip pt-16 lg:pt-20">
      <div className="watch container-page">
        <div className="watch-clock">
          <Clock state={state} turn={turn} handle={clock} />
        </div>

        <div className="min-w-0">
          <div className="flex flex-col justify-center lg:min-h-[calc(100svh-5rem)] lg:pb-10">
            <h1 className="mt-3 lg:mt-0">The hours written in your name</h1>
            <p className="mt-4 max-w-md text-lg text-bone-200 max-lg:order-1 lg:mt-7 lg:text-xl">
              Every letter stands at an hour. Type your name and it draws a
              figure across the clock. The figure is the sum.
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-5 grid max-w-xl gap-4 sm:grid-cols-[1fr_auto] lg:mt-9">
              <div className="sm:col-span-2">
                <label htmlFor="dial-name" className="field-label">Full name at birth</label>
                <input
                  ref={fullNameRef}
                  id="dial-name"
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
                  aria-describedby={errorFor("fullName") ? "dial-name-error" : undefined}
                />
                {errorFor("fullName") && <p id="dial-name-error" className="field-error">{errorFor("fullName")}</p>}
              </div>
              <div className="flex items-end gap-3 sm:col-span-2">
                <div className="min-w-0 flex-1">
                  <label htmlFor="dial-birth" className="field-label">Date of birth</label>
                  <input
                    ref={birthDateRef}
                    id="dial-birth"
                    name="birthDate"
                    type="date"
                    value={birthDate}
                    min={`${MIN_BIRTH_YEAR}-01-01`}
                    max={`${MAX_BIRTH_YEAR}-12-31`}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className="field tabular"
                    autoComplete="bday"
                    aria-invalid={errorFor("birthDate") ? true : undefined}
                    aria-describedby={errorFor("birthDate") ? "dial-birth-error" : undefined}
                  />
                </div>
                <SubmitButton className="btn btn-primary">Set the dial</SubmitButton>
              </div>
              {errorFor("birthDate") && <p id="dial-birth-error" className="field-error mt-0 sm:col-span-2">{errorFor("birthDate")}</p>}
              <p className="field-hint sm:col-span-2">Worked out on your device. Your name and birth date are never sent.</p>
              <p role="alert" className="sr-only">{error?.message ?? ""}</p>
            </form>

            <div id="six-numbers" className="mt-7 max-w-xl scroll-m-6">
              <p className="field-hint" aria-live="polite">
                {own ? `The dial is set to ${whose}.` : `Set to ${whose}, born 10 December 1815.`}
              </p>
              <div className="mt-2 grid grid-cols-6 gap-1" role="group" aria-label="Turn the clock to a number">
                {rings.map((r, i) => (
                  <button
                    key={r.label}
                    type="button"
                    className="six"
                    aria-pressed={!typing && i === active}
                    onClick={() => {
                      setTyping(false);
                      setActive(i);
                    }}
                  >
                    <span className={clsx("six-value", (r.insight.isMaster || r.insight.karmicDebt) && "text-ember-300")}>{r.insight.value}</span>
                    <span className="six-name">{r.label}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-3">
              <HearFigure clock={clock} points={state.threads[0]?.points ?? []}>
                Hear {typing ? "this name" : rings[active]?.struckFrom}
              </HearFigure>
            </div>
          </div>

          {/* The six numbers, one at a time, each with its whole sum. */}
          <h2 className="mt-16 lg:mt-0">Six numbers, six rings</h2>
          <ol ref={sums} className="sums">
            {rings.map((r, i) => (
              <li key={r.label} data-active={!typing && i === active}>
                <span className={clsx("sums-value", (r.insight.isMaster || r.insight.karmicDebt) && "text-ember-300")} aria-hidden="true">{r.insight.value}</span>
                <div className="min-w-0">
                  <h3 className="text-2xl lg:text-3xl">
                    {r.label} <span className="sr-only">{r.insight.value}</span>
                  </h3>
                  <p className="mt-1 text-bone-200">{r.source}</p>
                  <p className="mt-3 font-figures text-xl text-gold-200 [overflow-wrap:anywhere] lg:text-2xl">
                    {r.working.map((line) => (
                      <span key={line} className="block">{line}</span>
                    ))}
                  </p>
                  {r.insight.isMaster && <Chip tone="ember">Master number, kept whole</Chip>}
                  {r.insight.karmicDebt && <Chip tone="ember">Karmic debt {r.insight.karmicDebt}</Chip>}
                </div>
              </li>
            ))}
          </ol>
          <div className="pb-6 lg:pb-[18svh]">
            <Link
              href="/reading"
              className="btn btn-primary"
              onClick={() => own && carryReadingInput({ fullName: own.fullName, birthDate: own.birthDate })}
            >
              {own ? "Open your full reading" : "Cast a full reading"}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
      <div className="horizon" aria-hidden="true" />
    </section>
  );
}
