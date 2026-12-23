"use client";

import { useSyncExternalStore, type ReactNode } from "react";

const noChange = () => () => {};

/**
 * Takes no press, and lets no Enter through, until the page's script is running.
 * Before then the browser would submit the form itself, and a name and a birth
 * date would be sent in the page's address.
 */
export function SubmitButton({ className, children }: { className: string; children: ReactNode }) {
  const ready = useSyncExternalStore(noChange, () => true, () => false);
  return (
    <button type="submit" className={className} disabled={!ready}>
      {children}
    </button>
  );
}
