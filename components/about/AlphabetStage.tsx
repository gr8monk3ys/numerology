"use client";

import { useMemo, useState } from "react";
import { classifyLetters, normalizeName, toInsight, type NumerologySystem } from "@/lib/numerology";
import { alphabetClock } from "@/lib/clock/state";
import { Stage } from "@/components/clock/Stage";
import { useTyped } from "@/components/ui/useTyped";

const SYSTEMS: { key: NumerologySystem; label: string }[] = [
  { key: "pythagorean", label: "Pythagorean" },
  { key: "chaldean", label: "Chaldean" },
];
/** 5 + 3 + 4 + 5 + 5: the site's own name is a master number. */
const EXAMPLE = "Numen";

/** The method on one dial: any word, in either alphabet, with its sum written out. */
export function AlphabetStage() {
  const [system, setSystem] = useState<NumerologySystem>("pythagorean");
  const [typed, setTyped, typedRef] = useTyped();
  const word = normalizeName(typed) ? typed : EXAMPLE;
  const clock = useMemo(() => alphabetClock(system, word), [system, word]);
  const letters = classifyLetters(normalizeName(word), system);
  const total = toInsight(letters.reduce((sum, l) => sum + l.value, 0));

  return (
    <Stage
      title="The mathematics of meaning"
      lead="Numerology is the practice of finding significance in numbers. Names and dates are reduced to their essential vibrations, each carrying an archetypal meaning."
      clock={clock}
    >
      <label htmlFor="any-word" className="field-label">Try any word</label>
      <input
        ref={typedRef}
        id="any-word"
        type="text"
        value={typed}
        maxLength={40}
        onChange={(e) => setTyped(e.target.value)}
        placeholder={`${EXAMPLE}…`}
        className="field"
        autoComplete="off"
        spellCheck={false}
      />
      <div className="segmented mt-4" role="group" aria-label="Alphabet">
        {SYSTEMS.map((s) => (
          <button key={s.key} type="button" aria-pressed={system === s.key} onClick={() => setSystem(s.key)}>
            {s.label}
          </button>
        ))}
      </div>
      <p className="working mt-4" aria-live="polite">
        <span>{letters.map((l) => l.letter).join("")}</span>
        <span>
          {letters.map((l) => l.value).join(" + ")} = {total.steps.join(" → ")}
          {total.isMaster && ", a master number"}
        </span>
      </p>
    </Stage>
  );
}
