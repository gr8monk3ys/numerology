import type { PlanesResult, Plane } from "@/lib/numerology";
import type { PlanesContent } from "@/lib/content";
import { Chip } from "@/components/ui/Chip";

/**
 * Planes of Expression distribution — a single-series magnitude chart.
 * Fixed category order, one hue (identity carried by the row label, not
 * colour), direct value labels, recessive track.
 */

const ORDER: Plane[] = ["physical", "mental", "emotional", "intuitive"];

export function PlanesChart({
  result,
  content,
}: {
  result: PlanesResult;
  content: PlanesContent;
}) {
  const max = Math.max(1, ...ORDER.map((p) => result[p]));

  return (
    <div>
      <p className="text-lg text-bone-200">{content._intro}</p>
      <div className="mt-10 space-y-6">
        {ORDER.map((plane) => {
          const count = result[plane];
          const pct = result.percentages[plane];
          const width = (count / max) * 100;
          const isDominant = plane === result.dominant && count > 0;
          return (
            <div key={plane}>
              <div className="mb-1.5 flex items-baseline justify-between gap-4">
                <span className="flex items-baseline gap-4 text-xl font-semibold text-bone-50">
                  {content[plane].title}
                  {isDominant && <Chip tone="gold">Dominant</Chip>}
                </span>
                <span className="tabular text-bone-200">
                  {count} {count === 1 ? "letter" : "letters"}, {pct}%
                </span>
              </div>
              <div className="meter">
                <span
                  style={{
                    transform: `scaleX(${Math.max(width, count > 0 ? 3 : 0) / 100})`,
                    backgroundColor: isDominant ? "var(--color-gold-300)" : "var(--color-day-500)",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-8">
        <strong className="font-semibold text-gold-200">{content[result.dominant].title} plane.</strong>{" "}
        {content[result.dominant].meaning}
      </p>
    </div>
  );
}
