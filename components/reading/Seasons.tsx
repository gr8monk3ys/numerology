import clsx from "clsx";
import type { CyclePeriod } from "@/lib/numerology";
import { Chip } from "@/components/ui/Chip";

/** Where the open last season is drawn to end. */
const LAST_AGE = 81;

/**
 * Pinnacles and challenges on the one lifetime they share: four seasons drawn
 * to scale, each with the peak to climb and the lesson under it. The texts
 * arrive as props so the forecast form need not import every dataset.
 */
export function Seasons({
  pinnacles,
  challenges,
  pinnacleText,
  challengeText,
  age,
}: {
  pinnacles: CyclePeriod[];
  challenges: CyclePeriod[];
  pinnacleText: (value: number) => string | undefined;
  challengeText: (value: number) => string | undefined;
  /** The visitor's age now, where it is known. */
  age?: number;
}) {
  const inSeason = (p: CyclePeriod) => age !== undefined && age >= p.startAge && (p.endAge === null || age <= p.endAge);
  return (
    <div>
      <div className="life" aria-hidden="true">
        {pinnacles.map((p) => (
          <div key={p.index} className="life-season" data-now={inSeason(p)} style={{ flexGrow: (p.endAge ?? LAST_AGE) - p.startAge + 1 }}>
            <span className="life-value">{p.value}</span>
            <span className="life-age">{p.startAge}</span>
          </div>
        ))}
        {age !== undefined && (
          <span className="life-now" style={{ left: `${Math.min(100, ((age + 0.5) / (LAST_AGE + 1)) * 100)}%` }} />
        )}
      </div>
      <ol className="mt-10 grid gap-x-12 gap-y-12 md:grid-cols-2">
        {pinnacles.map((p, i) => {
          const c = challenges[i];
          return (
            <li key={p.index}>
              <h3 className="flex flex-wrap items-baseline gap-x-4 text-2xl">
                Ages {p.label}
                {inSeason(p) && <Chip tone="gold">Now</Chip>}
              </h3>
              <Season kind="Pinnacle" period={p} text={pinnacleText(p.value)} />
              {c && <Season kind="Challenge" period={c} text={challengeText(c.value)} />}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Season({ kind, period, text }: { kind: "Pinnacle" | "Challenge"; period: CyclePeriod; text?: string }) {
  return (
    <div className="mt-5 grid grid-cols-[3.5rem_1fr] gap-4">
      <span className={clsx("numeral text-5xl", period.isMaster && "text-ember-300", kind === "Challenge" && "text-day-400")}>{period.value}</span>
      <div>
        <h4 className="label">
          {kind} {period.index}
          {period.isMaster && ", a master number"}
        </h4>
        {text && <p className="text-bone-200">{text}</p>}
      </div>
    </div>
  );
}
