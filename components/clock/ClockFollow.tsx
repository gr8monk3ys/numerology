"use client";

import { useEffect, useState } from "react";
import type { ClockState } from "@/lib/clock/state";
import { Clock } from "./Clock";

/**
 * A clock that stands beside a long page and shows whatever section is being
 * read: any element inside `within` marked data-clock names its state.
 */
export function ClockFollow({
  within,
  states,
  start,
  children,
}: {
  within: string;
  states: Record<string, ClockState>;
  start: string;
  /** Given the id of the section in view, for the index under the clock. */
  children?: (section: string | null) => React.ReactNode;
}) {
  const [here, setHere] = useState<{ clock: string; section: string | null }>({ clock: start, section: null });

  useEffect(() => {
    const root = document.getElementById(within);
    if (!root) return;
    const watcher = new IntersectionObserver(
      (entries) => {
        const seen = entries.find((e) => e.isIntersecting)?.target;
        if (!(seen instanceof HTMLElement)) return;
        setHere({ clock: seen.dataset.clock ?? start, section: seen.closest("section")?.id ?? null });
      },
      { rootMargin: "-45% 0px -54% 0px" },
    );
    for (const el of root.querySelectorAll("[data-clock]")) watcher.observe(el);
    return () => watcher.disconnect();
  }, [within, start]);

  const state = states[here.clock] ?? states[start];
  return (
    <>
      {state && <Clock state={state} />}
      {children?.(here.section)}
    </>
  );
}
