import clsx from "clsx";
import { useId } from "react";
import { place, RADII, uprightTurn } from "@/lib/clock/geometry";
import type { ClockState, Thread } from "@/lib/clock/state";

const U = 500;
const at = (angle: number, radius: number) => {
  const { x, y } = place(angle, radius * U);
  return { x: +x.toFixed(1), y: +y.toFixed(1) };
};
/** The wedge of the letter ring that turns blue behind a lit letter. */
function key(angle: number, width: number): string {
  const [a, b] = [angle - width / 2, angle + width / 2];
  const [p, q, r, s] = [at(a, RADII.bandOuter), at(b, RADII.bandOuter), at(b, RADII.bandInner), at(a, RADII.bandInner)];
  return `M${p.x} ${p.y}A${RADII.bandOuter * U} ${RADII.bandOuter * U} 0 0 1 ${q.x} ${q.y}L${r.x} ${r.y}A${RADII.bandInner * U} ${RADII.bandInner * U} 0 0 0 ${s.x} ${s.y}Z`;
}

/** A figure: the wire, a pin at each point, a ring for each time a point is struck again. */
export function FigurePath({ thread, weight = 1 }: { thread: Thread; weight?: number }) {
  const points = thread.points.map((p) => ({ ...at(p.angle, RADII.figure), strikes: p.strikes }));
  return (
    <g className={clsx("figure-path", thread.tone === "ember" && "figure-ember")}>
      <polyline points={points.map((p) => `${p.x},${p.y}`).join(" ")} strokeWidth={5 * weight} />
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r={9 * weight} className="figure-pin" />
          {Array.from({ length: Math.min(p.strikes, 5) - 1 }, (_, k) => (
            <circle key={k} cx={p.x} cy={p.y} r={(18 + k * 9) * weight} strokeWidth={3 * weight} />
          ))}
        </g>
      ))}
    </g>
  );
}

/**
 * The clock, drawn flat. It is what the server sends, what shows until the lit
 * clock is ready, and all there is where WebGL or a graphics chip is missing.
 */
export function ClockFace({ state, className }: { state: ClockState; className?: string }) {
  const plate = useId();
  const gaps = state.band.map((m) => m.angle).sort((a, b) => a - b);
  const keyWidth = Math.min(40, ...gaps.slice(1).map((a, i) => a - gaps[i]!)) * 0.94;

  return (
    <svg viewBox={`${-U} ${-U} ${2 * U} ${2 * U}`} aria-hidden="true" className={clsx("clock-face", className)}>
      <defs>
        <clipPath id={plate}>
          <circle r={RADII.bandInner * U} />
        </clipPath>
      </defs>

      {/* Rim and its nine hours */}
      <circle r="494" className="clock-rim" />
      {state.hours.map((on, i) => {
        const p = at(i * 40, RADII.numeral);
        return (
          <text key={i} transform={`translate(${p.x} ${p.y}) rotate(${uprightTurn(i * 40)})`} dy="0.34em" fontSize="58" className="clock-numeral" data-lit={on}>
            {i + 1}
          </text>
        );
      })}

      {/* Letter ring */}
      <circle r={((RADII.bandOuter + RADII.bandInner) / 2) * U} strokeWidth={(RADII.bandOuter - RADII.bandInner) * U} className="clock-band" />
      {state.band.map((m) => {
        const p = at(m.angle, RADII.letter);
        return (
          <g key={m.label} className="clock-letter" data-lit={m.lit}>
            <path d={key(m.angle, keyWidth)} />
            <text transform={`translate(${p.x} ${p.y}) rotate(${uprightTurn(m.angle)})`} dy="0.34em" fontSize={state.band.length > 9 ? 39 : 35}>
              {m.label}
            </text>
          </g>
        );
      })}
      <circle r={RADII.bandOuter * U} className="clock-line" strokeWidth="6" />

      {/* Sky plate: day, the band of twilight, night */}
      <g clipPath={`url(#${plate})`}>
        <circle r={RADII.bandInner * U} fill="var(--color-day-600)" />
        <circle cy="602" r="498" fill="var(--color-ember-500)" />
        <circle cy="602" r="466" fill="var(--color-night-900)" />
      </g>
      <circle r={RADII.bandInner * U} className="clock-line" strokeWidth="7" />

      {/* Rings and their bodies */}
      {RADII.rings.map((r, ring) => {
        const body = state.bodies.find((b) => b.ring === ring);
        return (
          <g key={ring}>
            <circle r={r * U} className="clock-ring" data-lit={body?.active ?? false} />
            {body && (
              <g className="clock-turn" style={{ "--turn": `${body.angle}deg` } as React.CSSProperties}>
                <circle cy={-r * U} r={body.active ? 20 : 14} className="clock-body" data-flagged={body.flagged} />
              </g>
            )}
          </g>
        );
      })}

      {state.hand !== null && (
        <g className="clock-turn" style={{ "--turn": `${state.hand}deg` } as React.CSSProperties}>
          <path d="M0 -350L-15 -310L-6 -245L-18 -200L-6 -80H6L18 -200L6 -245L15 -310Z" className="clock-hand" />
        </g>
      )}
      {state.threads.map((t, i) => (
        <FigurePath key={i} thread={t} />
      ))}

      {/* Centre */}
      <circle r={RADII.centre * U} className="clock-centre" />
      <text dy="0.33em" fontSize={state.centre.length > 1 ? 82 : 108} className="clock-value">
        {state.centre}
      </text>
    </svg>
  );
}
