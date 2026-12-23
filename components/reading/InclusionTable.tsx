import type { ValueCounts } from "@/lib/numerology";

const VALUES = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

/**
 * The Inclusion table: how many letters of the full name carry each value
 * 1-9. It is the tally Karmic Lessons (the zeros) and Hidden Passion (the
 * highest count) are read from, shown so the reduction stays visible.
 */
export function InclusionTable({
  counts,
  passion,
}: {
  counts: ValueCounts;
  passion: number[];
}) {
  return (
    <div>
      <h3 className="text-xl">Inclusion table</h3>
      <p className="mt-1 text-bone-300">How many letters of your name stand at each number.</p>
      <dl className="tally mt-6">
        {VALUES.map((v) => {
          const count = counts[v] ?? 0;
          const isPassion = passion.includes(v);
          return (
            <div key={v} data-value={v} data-count={count} data-passion={isPassion}>
              <dt className="tally-stack-label">{v}s</dt>
              <dd className="tally-stack">
                {Array.from({ length: count }, (_, i) => (
                  <i key={i} />
                ))}
              </dd>
              <dd className={isPassion ? "numeral text-gold-200" : "numeral"}>{count}</dd>
              {count === 0 && <dd className="tally-note">lesson</dd>}
              {isPassion && <dd className="tally-note text-gold-200">passion</dd>}
            </div>
          );
        })}
      </dl>
    </div>
  );
}
