"use client";

import { Bell } from "lucide-react";
import { useEffect, useRef, useState, type RefObject } from "react";
import { strikeBell } from "@/lib/clock/bells";
import type { Point } from "@/lib/clock/geometry";
import type { ClockHandle } from "./Clock";

/** Traces the figure again and strikes a bell at every point: the sum, heard. Silent until pressed. */
export function HearFigure({
  clock,
  points,
  children,
}: {
  clock: RefObject<ClockHandle | null>;
  points: Point[];
  children: React.ReactNode;
}) {
  const [playing, setPlaying] = useState(false);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const later = (run: () => void, ms: number) => timers.current.push(window.setTimeout(run, ms));
  /** A doubled letter is one point struck twice. */
  function sound(point: Point | undefined) {
    if (!point) return;
    for (let k = 0; k < Math.min(point.strikes, 5); k++) later(() => strikeBell(point.value), k * 140);
  }

  function play() {
    if (playing || !points.length) return;
    setPlaying(true);
    const stop = () => setPlaying(false);
    if (!clock.current?.trace((i) => sound(points[i]), stop)) {
      points.forEach((p, i) => later(() => sound(p), i * 300));
      later(stop, points.length * 300);
    }
  }

  return (
    <button type="button" className="btn btn-quiet" onClick={play} aria-disabled={playing}>
      <Bell className="h-4 w-4" aria-hidden="true" />
      {children}
    </button>
  );
}
