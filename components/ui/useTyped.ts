"use client";

import { useLayoutEffect, useRef, useState } from "react";

const text = (input: HTMLInputElement) => input.value;
const ticked = (input: HTMLInputElement) => input.checked;

/**
 * State for a form field, starting from what the field already holds. A slow
 * phone shows the form before the page's script arrives, and a field whose
 * state started empty would lose what was typed there at the next render.
 */
function useField<T>(initial: T, read: (input: HTMLInputElement) => T) {
  const ref = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(initial);
  useLayoutEffect(() => {
    if (ref.current) setValue(read(ref.current));
  }, [read]);
  return [value, setValue, ref] as const;
}

export const useTyped = (initial = "") => useField(initial, text);
export const useTicked = () => useField(false, ticked);
