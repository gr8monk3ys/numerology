"use client";

import Link from "next/link";
import { starFigure } from "@/lib/clock/geometry";
import { Figure } from "@/components/clock/Figure";
import { Words } from "@/components/ui/Chip";
import { useQueryParam } from "@/lib/hooks/use-query-param";

type Filter = "all" | "single" | "master";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "single", label: "1 – 9" },
  { key: "master", label: "Master" },
];

/**
 * One card's worth of display data. The page builds these on the server and
 * passes only these fields, so the client bundle no longer imports the
 * `@/lib/content` barrel and every meaning dataset behind it
 * (server-serialization, bundle-barrel-imports).
 */
export interface NumberCardData {
  key: string;
  isMaster: boolean;
  title: string;
  summary?: string;
  tarot?: string;
  element?: string;
}

function toFilter(value: string | null): Filter {
  return value === "single" || value === "master" ? value : "all";
}

export function NumbersGrid({ numbers }: { numbers: NumberCardData[] }) {
  // The filter is in the URL (?filter=master) so it survives a reload and can
  // be linked to; "all" keeps the URL clean.
  const [filterParam, setFilterParam] = useQueryParam("filter");
  const filter = toFilter(filterParam);
  const visible = numbers.filter((n) =>
    filter === "all" ? true : filter === "master" ? n.isMaster : !n.isMaster,
  );

  return (
    <section className="container-page pt-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="segmented" role="group" aria-label="Filter numbers">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              aria-pressed={filter === f.key}
              onClick={() => setFilterParam(f.key === "all" ? null : f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <span className="label">{visible.length} entries</span>
      </div>

      <ul className="mt-12 grid gap-x-14 gap-y-12 sm:grid-cols-2 sm:gap-y-20 lg:grid-cols-3">
        {visible.map((n) => (
          <li key={n.key} className="entry">
            <Link href={`/numbers/${n.key}`} className="star">
              <Figure threads={[{ points: starFigure(Number(n.key)), tone: n.isMaster ? "ember" : "leaf" }]} />
              <span className="star-value">{n.key}</span>
              <h2 className="star-name font-sans text-2xl font-semibold leading-tight">{n.title}</h2>
            </Link>
            {n.isMaster && <p className="mt-2 text-ember-300">Master number</p>}
            {n.summary && <p className="mt-2 text-bone-200">{n.summary}</p>}
            <Words className="mt-2" items={[n.tarot, n.element].filter((w) => w !== undefined)} />
          </li>
        ))}
      </ul>
    </section>
  );
}
