"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { numberClock } from "@/lib/clock/state";
import { Stage } from "@/components/clock/Stage";

/** The twelve numbers around one clock: reaching for one draws its star, choosing it opens its page. */
export function NumbersStage({ numbers }: { numbers: { key: string; title: string }[] }) {
  const [shown, setShown] = useState("7");
  const clock = useMemo(() => numberClock(Number(shown)), [shown]);
  const title = numbers.find((n) => n.key === shown)?.title;

  return (
    <Stage
      title="Meanings of the numbers"
      lead="Every number is an archetype with its own personality, gifts and shadows. Explore the single digits and the master numbers."
      clock={clock}
      under={
        <p className="text-lg text-bone-50">
          {shown}, {title}
        </p>
      }
    >
      <ul className="grid max-w-md grid-cols-4 gap-x-2 gap-y-1 sm:grid-cols-6">
        {numbers.map((n) => (
          <li key={n.key}>
            <Link
              href={`/numbers/${n.key}`}
              className="pickn numeral"
              data-shown={n.key === shown}
              aria-label={`${n.key}, ${n.title}`}
              onPointerEnter={() => setShown(n.key)}
              onFocus={() => setShown(n.key)}
            >
              {n.key}
            </Link>
          </li>
        ))}
      </ul>
    </Stage>
  );
}
