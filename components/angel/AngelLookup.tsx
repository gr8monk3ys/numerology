"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { analyzeAngelNumber, findAngelEntry } from "@/lib/numerology";
import { sequenceClock } from "@/lib/clock/state";
import { Stage } from "@/components/clock/Stage";
import { revealResult } from "@/components/ui/scroll";
import { angelNumbers } from "@/lib/content/angel-numbers";
import { useQueryParam } from "@/lib/hooks/use-query-param";

const PATTERN_LABELS: Record<string, string> = {
  triple: "Triple: amplified, urgent message",
  quadruple: "Quadruple: a powerful, unmistakable sign",
  "repeating-pair": "Repeating pair: a doubled, balanced message",
  mirror: "Mirror hour: alignment and reflection",
  ascending: "Ascending: forward momentum and growth",
  descending: "Descending: release and letting go",
  sequence: "Patterned sequence carrying guidance",
};

const RESULT = "angel-result";
const EXAMPLE = analyzeAngelNumber("1234");
const QUICK = ["111", "222", "333", "444", "1111", "1234"];

export function AngelLookup() {
  // The decoded sequence lives in the URL (?n=1111), so a lookup survives a
  // reload and can be shared. The analysis and the library entry are derived
  // from it during render; they used to be three pieces of state set side by
  // side (rerender-derived-state).
  const [query, setQuery] = useQueryParam("n");
  const inputRef = useRef<HTMLInputElement>(null);
  const analysis = useMemo(() => {
    if (query === null) return null;
    const a = analyzeAngelNumber(query);
    return a.digits.length ? a : null;
  }, [query]);
  const entry = analysis ? (findAngelEntry(analysis.input, angelNumbers) ?? null) : null;
  const searched = query !== null;
  const clock = useMemo(() => sequenceClock(analysis ?? EXAMPLE), [analysis]);
  const [turn, setTurn] = useState(0);

  // A deep link fills the field it came from. The field is uncontrolled, so
  // this writes the DOM value rather than holding a copy in state.
  useEffect(() => {
    if (query !== null && inputRef.current && inputRef.current.value === "") {
      inputRef.current.value = query;
    }
  }, [query]);

  function decode(input: string) {
    setQuery(input);
    if (!analyzeAngelNumber(input).digits.length) return;
    setTurn((t) => t + 1);
    revealResult(RESULT, "nearest");
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    decode(inputRef.current?.value ?? "");
  }

  return (
    <>
      <Stage
        title="Angel numbers"
        lead="Keep seeing the same number everywhere? Repeating sequences are read as nudges from the universe. Decode yours, or browse the library."
        clock={clock}
        turn={turn}
        under={
          <p className="text-bone-200">
            {analysis ? `${analysis.input}, struck on the hours it names.` : "An example: 1234, one hour after another."}
          </p>
        }
      >
        <form onSubmit={handleSubmit}>
          <label htmlFor="angel-number" className="field-label">Number sequence</label>
          <div className="flex gap-3">
            <input
              ref={inputRef}
              id="angel-number"
              type="text"
              name="n"
              inputMode="numeric"
              autoComplete="off"
              spellCheck={false}
              placeholder="1111, 444, 12:12…"
              className="field tabular min-w-0"
            />
            <button type="submit" className="btn btn-primary shrink-0">
              Decode
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          {/* Mounted empty and filled on a failed decode, so the message is
              announced (a live region that appears with its text says nothing). */}
          <p role="alert" className="field-error">
            {searched && !analysis ? "Enter a number sequence to decode, like 111 or 12:12." : null}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-5">
            <span className="text-bone-200">Try</span>
            {QUICK.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => {
                  if (inputRef.current) inputRef.current.value = q;
                  decode(q);
                }}
                className="btn btn-quiet font-figures min-w-8 text-lg"
              >
                {q}
              </button>
            ))}
          </div>
        </form>
      </Stage>

      <div id={RESULT} className="scroll-m-6">
        {analysis && (
          <section className="container-page pt-12">
            <div className="flex flex-wrap items-end gap-x-12 gap-y-8">
              <p className={`numeral ${analysis.input.length > 4 ? "text-[clamp(4rem,12vw,10rem)]" : "text-[clamp(6rem,17vw,15rem)]"} max-w-full [overflow-wrap:anywhere]`}>{analysis.input}</p>
              <div className="min-w-0">
                <h2>{entry?.title ?? `The message of ${analysis.input}`}</h2>
                <p className="mt-3 text-lg text-bone-200">
                  Root vibration{" "}
                  <Link href={`/numbers/${analysis.root}`} className="link">
                    {analysis.root}
                  </Link>
                </p>
              </div>
            </div>

            {analysis.patterns.length > 0 && (
              <ul className="mt-10 text-lg text-gold-200">
                {analysis.patterns.map((p) => (
                  <li key={p}>{PATTERN_LABELS[p] ?? p}</li>
                ))}
              </ul>
            )}

            {entry ? (
              <>
                <p className="mt-6 max-w-2xl text-xl text-bone-50">{entry.meaning}</p>
                <dl className="mt-12 grid gap-x-12 gap-y-8 md:grid-cols-3">
                  <Sense label="In love" value={entry.love} />
                  <Sense label="In career" value={entry.career} />
                  <Sense label="Spiritual" value={entry.spiritual} />
                </dl>
              </>
            ) : (
              <p className="mt-6 text-lg text-bone-200">
                This exact sequence isn’t in the library yet, but its energy flows
                from the root number{" "}
                <Link href={`/numbers/${analysis.root}`} className="link">
                  {analysis.root}
                </Link>
                . Explore that number’s meaning for guidance.
              </p>
            )}
          </section>
        )}
      </div>
    </>
  );
}

function Sense({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xl font-semibold text-bone-50">{label}</dt>
      <dd className="mt-1 text-bone-200">{value}</dd>
    </div>
  );
}
