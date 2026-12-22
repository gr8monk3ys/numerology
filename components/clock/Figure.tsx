import clsx from "clsx";
import { place, RADII } from "@/lib/clock/geometry";
import type { Thread } from "@/lib/clock/state";
import { FigurePath } from "./ClockFace";

/** A figure away from its clock: the nine hours as dots, and the path the number or name draws across them. */
export function Figure({ threads, className }: { threads: Thread[]; className?: string }) {
  return (
    <svg viewBox="-400 -400 800 800" aria-hidden="true" className={clsx("figure", className)}>
      <circle r={RADII.figure * 500} className="figure-hours" strokeWidth="3" />
      {Array.from({ length: 9 }, (_, i) => {
        const { x, y } = place(i * 40, RADII.figure * 500);
        return <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r="8" className="figure-hour" />;
      })}
      {threads.map((t, i) => (
        <FigurePath key={i} thread={t} weight={1.7} />
      ))}
    </svg>
  );
}
