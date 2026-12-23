"use client";

import clsx from "clsx";
import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import type { LitClock } from "@/lib/clock/gl";
import type { ClockState } from "@/lib/clock/state";
import { ClockFace } from "./ClockFace";

export interface ClockHandle {
  /** Trace the figure again, point by point. False when only the drawn face is up. */
  trace(onPoint: (index: number) => void, onEnd: () => void): boolean;
}

/**
 * The clock on a page. The drawn face is always there and always right; once
 * the page is idle the lit one takes its place, showing the same state. A new
 * `turn` lifts the rings and lets them settle again.
 */
export function Clock({
  state,
  turn = 0,
  className,
  handle,
}: {
  state: ClockState;
  turn?: number;
  className?: string;
  handle?: Ref<ClockHandle>;
}) {
  const host = useRef<HTMLDivElement>(null);
  const lit = useRef<LitClock | null>(null);
  const latest = useRef(state);
  const [ready, setReady] = useState(false);

  useImperativeHandle(handle, () => ({
    trace(onPoint, onEnd) {
      if (!lit.current) return false;
      lit.current.trace(onPoint, onEnd);
      return true;
    },
  }));

  useEffect(() => {
    latest.current = state;
    lit.current?.set(state);
  }, [state]);

  useEffect(() => {
    if (turn > 0) lit.current?.cast();
  }, [turn]);

  useEffect(() => {
    const box = host.current;
    if (!box) return;
    let gone = false;
    let canvas: HTMLCanvasElement | null = null;
    const down = () => {
      lit.current?.destroy();
      lit.current = null;
      canvas?.remove();
      canvas = null;
      setReady(false);
    };

    async function light() {
      const { createLitClock } = await import("@/lib/clock/gl");
      const style = getComputedStyle(document.documentElement);
      const display = `${style.getPropertyValue("--font-fraktur")}, serif`;
      const text = `${style.getPropertyValue("--font-texturina")}, serif`;
      await Promise.all([document.fonts.load(`700 60px ${display}`, "0123456789"), document.fonts.load(`650 40px ${text}`, "ABC")]).catch(() => {});
      if (gone || !box) return;
      canvas = document.createElement("canvas");
      canvas.className = "clock-canvas";
      canvas.setAttribute("aria-hidden", "true");
      box.append(canvas);
      lit.current = createLitClock(canvas, {
        display,
        text,
        still: matchMedia("(prefers-reduced-motion: reduce)").matches,
        onFirstFrame: () => setReady(true),
        onLost: down,
      });
      if (!lit.current) return down();
      lit.current.set(latest.current);
      lit.current.cast();
    }

    // Wait until the clock is on screen, then for a quiet moment: the words and the form come first.
    const quiet = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 300));
    const cancelQuiet = window.cancelIdleCallback ?? window.clearTimeout;
    let pending = 0;
    const near = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      near.disconnect();
      pending = quiet(() => void light());
    });
    near.observe(box);

    const follow = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      lit.current?.look((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", follow, { passive: true });
    return () => {
      gone = true;
      near.disconnect();
      cancelQuiet(pending);
      window.removeEventListener("pointermove", follow);
      down();
    };
  }, []);

  return (
    <div ref={host} role="img" aria-label={state.label} className={clsx("clock", className)} data-lit={ready}>
      <ClockFace state={state} />
    </div>
  );
}
